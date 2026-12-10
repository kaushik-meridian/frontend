/*
 * The showcase strip's drawing, after the client's pin 18 (design/refs/yours/18-config-figma-banner.gif).
 *
 * Measured frame by frame in design/landing/reanimate/ref18/spec.md. The reference is a flat
 * strip of equal pictures sliding right to left under a fixed vertical bend: the pitch of the
 * pictures is the same everywhere on screen, and only their height changes with the screen x,
 * column by column, symmetric about the horizon. Short and flat at the left, twice as tall at
 * the right edge. CSS 3D cannot draw that (a perspective also squeezes the pictures sideways),
 * so it is drawn on a 2D canvas:
 *
 *   1. The tiles are painted once into a flat atlas: a cover crop of each preview image (16:10, or the gif's 4:5 in the fixture) on a
 *      white card with the kit's hairline ring and card shadow, transparent gaps, and the first
 *      tile repeated at the end so a copy never wraps.
 *   2. Each frame copies the atlas into the canvas in vertical slices, each slice stretched
 *      about the horizon by the bend at its x. Slices are as wide as the curve allows (about
 *      60 device pixels where the band is flat, one where it climbs fastest) and start on whole
 *      device pixels, so there are no seams. The shadow bends with its card.
 *
 * Moving the strip is moving the window into the atlas: only the source x changes. A plain 2D
 * canvas draws cross-origin pictures without CORS (it is never read back), and the pictures
 * still load at run time from each showcase's preview_image_url.
 */

/** Numbers measured on the reference (1260x720). Sizes are shares of the strip's width. */
export const REF18 = {
  /** Band height where the strip is flat (268 px). */
  h0: 268 / 1260,
  /** One picture plus its gap (224.4 px, the same at every x and every frame). */
  pitch: 224.4 / 1260,
  /** The gap between two pictures (9 px). */
  gap: 9 / 1260,
  /** The bend: s(u) = 1 / cos(k · u^p), u = x / width. RMS 0.40 px, max 1.15 px against the gif. */
  bendK: 1.0507,
  bendP: 1.7043,
  /** Pictures per turn. */
  turn: 12,
  /** The turn's curve, fitted to the gif's measured positions (RMS 0.79 px over 2693 px). */
  ease: "M0,0 C0.365,0.008 0.12,1 1,1",
  /** At rest a picture's left edge sits on the strip's left edge (0.9 px in the gif). */
  restPhase: 0.004,
} as const;

/** How much taller the band is at u (0 at the left edge, 1 at the right) than where it is flat. */
export const bend = (u: number, k: number = REF18.bendK) =>
  1 / Math.cos(k * Math.pow(Math.min(1, Math.max(0, u)), REF18.bendP));

/** The section's tiles: product screens are landscape, so they are cut 16:10 (the gif's are 4:5). */
export const TILE_ASPECT = 16 / 10;

export type StripTile = { key: string; name: string; src?: string | null };

export type StripOptions = {
  /** Smallest pitch in CSS px, so tiles stay readable on a phone. */
  minPitch: number;
  /** Bend strength: REF18.bendK on a desktop, less on a phone. */
  k: number;
  /** Tile corner radius in CSS px. */
  radius: number;
  /** Draw the kit's card shadow under each tile (not in the measuring fixture). */
  shadow: boolean;
  /** Tile width over height, with the gap in CSS px. Omitted: the gif's 4:5 tiles and gap. */
  aspect?: number;
  gap?: number;
  /** The hovered tile pops: it grows by `scale` and rises `lift` CSS px, over its neighbours. */
  pop?: { scale: number; lift: number };
};

type Geometry = {
  w: number;
  h: number;
  dpr: number;
  horizon: number;
  h0: number;
  pitch: number;
  tileW: number;
  k: number;
  smax: number;
  radius: number;
  /** Room under each tile for its shadow, in flat CSS px. */
  pad: number;
  /** How far the canvas reaches below its box, so the shadow is never cut. */
  below: number;
  /** How far it reaches above, so a popped tile is never cut. */
  above: number;
  popScale: number;
  popLift: number;
  /** Vertical oversampling of the atlas, so the tall right side stays sharp. */
  vres: number;
};

type Slice = { x: number; w: number; s: number };

type Shadow = { y: number; blur: number; spread: number; color: string };

type Palette = { surface: string; ring: string; blank: string; label: string; font: string; shadow: Shadow | null };

export type StripHit = { index: number; slot: number; tile: StripTile; rect: { left: number; top: number; width: number; height: number } };

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** "#rgb", "#rrggbb" or "rgb(r g b)" → [r, g, b]. Canvas colours are mixed here, from the tokens. */
function rgb(c: string): [number, number, number] {
  const t = c.trim();
  if (t.startsWith("#")) {
    const h = t.length === 4 ? [...t.slice(1)].map((x) => x + x).join("") : t.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  }
  const n = t.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  return [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0];
}

const mix = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${a.map((x, i) => Math.round(x * t + b[i] * (1 - t))).join(" ")})`;

/** The soft layer of --shadow-card ("0 40px 70px -40px <ink> at 28%"), read from the token so the two never drift. */
function readShadow(token: string): Shadow | null {
  const layers: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of token) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      layers.push(cur);
      cur = "";
    } else cur += ch;
  }
  layers.push(cur);
  const last = layers[layers.length - 1]?.trim() ?? "";
  const len = last.match(/^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?/);
  const color = last.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i)?.[0];
  if (!len || !color) return null;
  const pct = last.match(/([\d.]+)%/);
  const a = pct ? parseFloat(pct[1]) / 100 : 1;
  return { y: parseFloat(len[2]), blur: parseFloat(len[3]), spread: parseFloat(len[4]), color: `rgb(${rgb(color).join(" ")} / ${a})` };
}

function readPalette(from: Element): Palette {
  const css = getComputedStyle(from);
  const v = (name: string) => css.getPropertyValue(name).trim();
  // Tokens only (DESIGN.md): the ring is the card's 1px ink line at 8%, a blank tile is ink at 5% on surface.
  const ink = rgb(v("--color-ink"));
  const surface = rgb(v("--color-surface"));
  return {
    surface: mix(surface, surface, 1),
    ring: `rgb(${ink.join(" ")} / 0.08)`,
    blank: mix(ink, surface, 0.05),
    label: v("--color-ink-2"),
    font: css.fontFamily,
    shadow: readShadow(v("--shadow-card")),
  };
}

export class StripRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly atlas: HTMLCanvasElement;
  private readonly actx: CanvasRenderingContext2D;
  /** Every tile's shadow, painted once per size; a tile's cell is restored from it before repainting. */
  private readonly shade: HTMLCanvasElement;
  private readonly sctx: CanvasRenderingContext2D;
  private palette: Palette;
  private g: Geometry | null = null;
  private slices: Slice[] = [];
  private tiles: StripTile[] = [];
  private readonly images = new Map<string, HTMLImageElement>();
  /** Per tile: when its picture finished loading (ms), for the fade in. 0 = not loaded, 1 = no fade. */
  private loadedAt: number[] = [];
  private alpha: number[] = [];
  private readonly fadeMs: number;
  private readonly fadeEase: (p: number) => number;
  private lastOffset = 0;
  private sizeKey = "";
  /** Hover pops from 0 to 1, by ring slot (a tile's place on the strip, not its picture). */
  private readonly pops = new Map<number, number>();
  /** Called when something changed that needs a frame (a picture arrived). */
  onDirty: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement, styleFrom: Element, fade: { ms: number; ease: (p: number) => number }) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    this.atlas = document.createElement("canvas");
    this.shade = document.createElement("canvas");
    const actx = this.atlas.getContext("2d");
    const sctx = this.shade.getContext("2d");
    if (!ctx || !actx || !sctx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
    this.actx = actx;
    this.sctx = sctx;
    this.palette = readPalette(styleFrom);
    this.fadeMs = fade.ms;
    this.fadeEase = fade.ease;
  }

  get geometry() {
    return this.g;
  }

  /** One picture plus its gap, in CSS px. */
  get pitch() {
    return this.g ? this.g.pitch : 0;
  }

  /** Distance of one turn (12 pictures) in CSS px. */
  get turnDistance() {
    return this.g ? this.g.pitch * REF18.turn : 0;
  }

  get restOffset() {
    return this.g ? this.g.pitch * REF18.restPhase : 0;
  }

  /** True while a picture is fading in, so the owner keeps drawing frames. */
  get busy() {
    return this.alpha.some((a, i) => this.loadedAt[i] > 1 && a < 1);
  }

  setTiles(tiles: StripTile[], instant: boolean) {
    this.tiles = tiles;
    this.loadedAt = tiles.map(() => 0);
    this.alpha = tiles.map(() => 0);
    tiles.forEach((t, i) => {
      if (!t.src) return;
      let img = this.images.get(t.src);
      if (!img) {
        img = new Image();
        img.decoding = "async";
        img.src = t.src;
        this.images.set(t.src, img);
      }
      if (img.complete && img.naturalWidth > 0) {
        this.loadedAt[i] = 1;
        this.alpha[i] = 1;
        return;
      }
      img.addEventListener(
        "load",
        () => {
          if (this.tiles[i] !== t) return;
          this.loadedAt[i] = instant ? 1 : performance.now();
          this.alpha[i] = instant ? 1 : 0;
          this.paintTile(i);
          this.onDirty?.();
        },
        { once: true },
      );
      img.addEventListener(
        "error",
        () => {
          if (this.tiles[i] !== t) return;
          this.paintTile(i);
          this.onDirty?.();
        },
        { once: true },
      );
    });
    this.buildAtlas();
  }

  /** Fits the strip to its box. Sizes in CSS px. */
  resize(w: number, h: number, dpr: number, opts: StripOptions) {
    if (w <= 0 || h <= 0) return;
    // A resize callback with the same box (the observer's first one) must not repaint every picture.
    const key = `${w}|${h}|${dpr}|${opts.minPitch}|${opts.k}|${opts.radius}|${opts.shadow}`;
    if (key === this.sizeKey) return;
    this.sizeKey = key;
    this.palette = readPalette(this.canvas);
    const smax = bend(1, opts.k);
    let tileW: number;
    let gap: number;
    let h0: number;
    if (opts.aspect) {
      // Wide tiles: the gif's band height, each tile as wide as its aspect makes it.
      gap = opts.gap ?? REF18.gap * w;
      tileW = Math.max(REF18.h0 * w * opts.aspect, opts.minPitch - gap);
      h0 = tileW / opts.aspect;
    } else {
      const pitch = Math.max(REF18.pitch * w, opts.minPitch);
      gap = (pitch * REF18.gap) / REF18.pitch;
      tileW = pitch - gap;
      h0 = (pitch * REF18.h0) / REF18.pitch;
    }
    // The band keeps its proportions; it shrinks only if the box is too short for it.
    const room = h - 2;
    if (h0 * smax > room) {
      const f = room / (h0 * smax);
      h0 *= f;
      tileW *= f;
      if (!opts.aspect) gap *= f;
    }
    // The kit's card shadow is drawn for cards about 360 px tall; smaller tiles get a smaller one.
    const sh = opts.shadow ? this.palette.shadow : null;
    const k = Math.min(1, h0 / 360);
    const pad = sh ? Math.max(0, (sh.y + sh.spread + sh.blur) * k) : 0;
    const popScale = opts.pop?.scale ?? 1;
    const popLift = opts.pop?.lift ?? 0;
    const grow = (h0 * smax * (popScale - 1)) / 2;
    const below = Math.ceil((pad * smax + grow) * popScale);
    const above = Math.ceil(grow + popLift * smax) + 2;
    this.g = {
      w,
      h,
      dpr,
      horizon: h / 2,
      h0,
      pitch: tileW + gap,
      tileW,
      k: opts.k,
      smax,
      radius: opts.radius,
      pad,
      below,
      above,
      popScale,
      popLift,
      vres: Math.min(1.5, smax),
    };
    if (!sh) this.palette.shadow = null;
    else this.palette.shadow = { ...sh, y: sh.y * k, blur: sh.blur * k, spread: sh.spread * k };
    this.canvas.style.top = `${-above}px`;
    this.canvas.style.height = `${h + above + below}px`;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round((h + above + below) * dpr);
    this.slices = this.cut();
    this.buildAtlas();
  }

  /** Slices of the canvas width, each narrow enough that its flat top is within 0.3 device px of the curve. */
  private cut(): Slice[] {
    const g = this.g;
    if (!g) return [];
    const W = Math.round(g.w * g.dpr);
    const top = (xd: number) => (bend(xd / W, g.k) * g.h0 * g.dpr) / 2;
    const out: Slice[] = [];
    let x = 0;
    while (x < W) {
      let w = 1;
      const t0 = top(x);
      while (x + w < W && w < 64 && Math.abs(top(x + w) - t0) < 0.6) w++;
      out.push({ x, w, s: bend((x + w / 2) / W, g.k) });
      x += w;
    }
    return out;
  }

  private buildAtlas() {
    const g = this.g;
    if (!g) return;
    const n = Math.max(1, this.tiles.length);
    const width = Math.ceil((n + 1) * g.pitch * g.dpr);
    const height = Math.ceil((g.h0 + g.pad) * g.dpr * g.vres);
    this.atlas.width = width;
    this.atlas.height = height;
    this.shade.width = width;
    this.shade.height = height;
    this.paintShadows();
    for (let i = 0; i < n; i++) this.paintTile(i);
  }

  /** Each card's soft shadow, periodic over the ring so the wrap copy matches. */
  private paintShadows() {
    const g = this.g;
    const sh = this.palette.shadow;
    const s = this.sctx;
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.clearRect(0, 0, this.shade.width, this.shade.height);
    if (!g || !sh) return;
    const n = Math.max(1, this.tiles.length);
    const d = g.dpr;
    const sy = g.vres;
    // A shape drawn far above the canvas casts its shadow into place, so only the shadow lands.
    const lift = (g.h0 + g.pad) * 4;
    s.save();
    s.shadowColor = sh.color;
    s.shadowBlur = sh.blur * d;
    s.shadowOffsetX = 0;
    s.shadowOffsetY = (lift + sh.y) * d * sy;
    s.fillStyle = sh.color;
    for (let i = -1; i <= n + 1; i++) {
      const x = i * g.pitch - sh.spread;
      const w = g.tileW + 2 * sh.spread;
      const hgt = g.h0 + 2 * sh.spread;
      if (w <= 0 || hgt <= 0) continue;
      s.setTransform(d, 0, 0, d * sy, 0, 0);
      s.beginPath();
      s.roundRect(x, -sh.spread - lift, w, hgt, Math.max(0, g.radius + sh.spread));
      s.fill();
    }
    s.restore();
  }

  /** Paints tile i (and its copy past the end, for tile 0) into the atlas. */
  private paintTile(i: number) {
    const g = this.g;
    if (!g) return;
    const n = Math.max(1, this.tiles.length);
    this.paintAt(i, i * g.pitch);
    if (i === 0) this.paintAt(0, n * g.pitch);
  }

  private paintAt(i: number, x: number) {
    const g = this.g;
    if (!g) return;
    const a = this.actx;
    const d = g.dpr;
    const sy = g.vres;
    const t = this.tiles[i];
    const w = g.tileW;
    const h = g.h0;
    const p = this.palette;
    // The cell, gap included, back to bare shadow.
    const cx = Math.floor((x - 0.5) * d);
    const cw = Math.ceil(g.pitch * d) + 1;
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(cx, 0, cw, this.atlas.height);
    if (p.shadow) a.drawImage(this.shade, cx, 0, cw, this.atlas.height, cx, 0, cw, this.atlas.height);
    a.save();
    a.setTransform(d, 0, 0, d * sy, 0, 0);
    a.beginPath();
    a.roundRect(x, 0, w, h, g.radius);
    a.save();
    a.clip();
    a.fillStyle = p.surface;
    a.fillRect(x, 0, w, h);
    const img = t?.src ? this.images.get(t.src) : undefined;
    const ok = !!img && img.complete && img.naturalWidth > 0;
    if (!ok) {
      a.fillStyle = p.blank;
      a.fillRect(x, 0, w, h);
      // A picture that failed (or a showcase without one) shows its name, quietly.
      if (t?.name && (!t.src || (img && img.complete))) {
        a.fillStyle = p.label;
        a.font = `500 ${Math.round(Math.max(12, w * 0.07))}px ${p.font}`;
        a.textAlign = "center";
        a.textBaseline = "middle";
        a.save();
        a.scale(1, 1 / sy);
        a.fillText(t.name, x + w / 2, (h * sy) / 2, w * 0.82);
        a.restore();
      }
    }
    if (ok && img) {
      // Cover crop to the tile's shape, centred; the image's own pixels, never stretched.
      const ir = img.naturalWidth / img.naturalHeight;
      const tr = w / h;
      let sw = img.naturalWidth;
      let shh = img.naturalHeight;
      if (ir > tr) sw = shh * tr;
      else shh = sw / tr;
      const sx = (img.naturalWidth - sw) / 2;
      const sy = (img.naturalHeight - shh) / 2;
      a.globalAlpha = this.alpha[i] ?? 1;
      a.imageSmoothingEnabled = true;
      a.imageSmoothingQuality = "high";
      a.drawImage(img, sx, sy, sw, shh, x, 0, w, h);
      a.globalAlpha = 1;
    }
    a.restore();
    // The card's hairline ring, drawn in device pixels so it stays a hairline.
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.beginPath();
    a.roundRect((x + 0.25) * d, 0.25 * d * sy, (w - 0.5) * d, (h - 0.5) * d * sy, { x: g.radius * d, y: g.radius * d * sy });
    a.lineWidth = Math.max(1, d * 0.75);
    a.strokeStyle = p.ring;
    a.stroke();
    a.restore();
  }

  /** Pops the tile in a ring slot, from 0 (resting) to 1 (fully popped). */
  setPop(slot: number, p: number) {
    if (p <= 0.001) this.pops.delete(slot);
    else this.pops.set(slot, p);
  }

  /** A popped tile's scale, its centre on screen and its rise, in CSS px. */
  private popOf(slot: number, offset: number) {
    const g = this.g!;
    const p = this.pops.get(slot) ?? 0;
    const cx = slot * g.pitch + g.tileW / 2 - offset;
    const sc = 1 + (g.popScale - 1) * p;
    const lift = g.popLift * p * bend(cx / g.w, g.k);
    return { p, sc, cx, lift };
  }

  /** Draws the strip with its left edge `offset` CSS px into the ring. */
  draw(offset: number) {
    const g = this.g;
    if (!g) return;
    this.lastOffset = offset;
    this.stepFades();
    const c = this.ctx;
    const d = g.dpr;
    const n = Math.max(1, this.tiles.length);
    const period = n * g.pitch * d;
    const srcH = this.atlas.height;
    const horizon = (g.horizon + g.above) * d;
    const base = mod(offset * d, period);
    const full = (g.h0 + g.pad) * d;
    const gap = g.pitch - g.tileW;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "medium";
    // One slice of the atlas, bent by s; scaled by sc about (cx, horizon) and raised by rise (device px).
    const blit = (x: number, w: number, s: number, sc = 1, cx = 0, rise = 0) => {
      if (w <= 0) return;
      let sx = base + x;
      if (sx >= period) sx -= period;
      const y = horizon - (s * g.h0 * d) / 2;
      // A scaled slice's edges are rounded to whole device pixels, so neighbours meet without a seam
      // and never overlap (the shadow is translucent: an overlap would draw it twice, in stripes).
      const x0 = sc === 1 ? x : Math.round(cx + (x - cx) * sc);
      const x1 = sc === 1 ? x + w : Math.round(cx + (x + w - cx) * sc);
      if (x1 <= x0) return;
      c.drawImage(this.atlas, sx, 0, w, srcH, x0, horizon + (y - horizon) * sc - rise, x1 - x0, s * full * sc);
    };
    if (!this.pops.size) {
      for (const sl of this.slices) blit(sl.x, sl.w, sl.s);
      return;
    }
    // With a tile popped, slices are cut at the gaps' middles (transparent, so no seam) and the
    // popped tiles are drawn last, over their neighbours.
    const later = new Map<number, Slice[]>();
    for (const sl of this.slices) {
      const end = sl.x + sl.w;
      let x = sl.x;
      while (x < end) {
        const slot = Math.floor((x / d + offset + gap / 2) / g.pitch);
        const next = Math.round(((slot + 1) * g.pitch - gap / 2 - offset) * d);
        const stop = Math.min(end, Math.max(next, x + 1));
        if (this.pops.has(slot)) {
          let list = later.get(slot);
          if (!list) later.set(slot, (list = []));
          list.push({ x, w: stop - x, s: sl.s });
        } else blit(x, stop - x, sl.s);
        x = stop;
      }
    }
    const order = [...later.keys()].sort((a, b) => (this.pops.get(a) ?? 0) - (this.pops.get(b) ?? 0));
    for (const slot of order) {
      const { sc, cx, lift } = this.popOf(slot, offset);
      for (const sl of later.get(slot)!) blit(sl.x, sl.w, sl.s, sc, cx * d, lift * d);
    }
  }

  redraw() {
    this.draw(this.lastOffset);
  }

  private stepFades() {
    const now = performance.now();
    for (let i = 0; i < this.alpha.length; i++) {
      const at = this.loadedAt[i];
      if (at <= 1 || this.alpha[i] >= 1) continue;
      const p = Math.min(1, (now - at) / this.fadeMs);
      this.alpha[i] = p >= 1 ? 1 : this.fadeEase(p);
      this.paintTile(i);
    }
  }

  /** True if a point (CSS px inside the box) is on the band: over a tile or the gap between two. */
  inBand(x: number, y: number) {
    const g = this.g;
    if (!g || x < 0 || x > g.w) return false;
    return Math.abs(y - g.horizon) <= (bend(x / g.w, g.k) * g.h0) / 2;
  }

  /** The tile under a point (CSS px inside the box), with its rectangle on screen. */
  hit(x: number, y: number, offset = this.lastOffset): StripHit | null {
    const g = this.g;
    if (!g || !this.tiles.length) return null;
    const n = this.tiles.length;
    const found = (slot: number, sc: number, cx: number, lift: number): StripHit => {
      const height = bend(cx / g.w, g.k) * g.h0 * sc;
      const width = g.tileW * sc;
      const index = mod(slot, n);
      return { index, slot, tile: this.tiles[index], rect: { left: cx - width / 2, top: g.horizon - height / 2 - lift, width, height } };
    };
    // A popped tile is bigger than its place and lies over its neighbours: it is hit first.
    const popped = [...this.pops.keys()].sort((a, b) => (this.pops.get(b) ?? 0) - (this.pops.get(a) ?? 0));
    for (const slot of popped) {
      const { sc, cx, lift } = this.popOf(slot, offset);
      if (Math.abs(x - cx) > (g.tileW * sc) / 2) continue;
      const s = bend((cx + (x - cx) / sc) / g.w, g.k);
      if (Math.abs(y + lift - g.horizon) <= (s * g.h0 * sc) / 2) return found(slot, sc, cx, lift);
    }
    const X = x + offset;
    const slot = Math.floor(X / g.pitch);
    const local = X - slot * g.pitch;
    if (local > g.tileW) return null;
    const s = bend(x / g.w, g.k);
    if (Math.abs(y - g.horizon) > (s * g.h0) / 2) return null;
    return found(slot, 1, x - local + g.tileW / 2, 0);
  }

  destroy() {
    this.onDirty = null;
    this.images.clear();
    this.atlas.width = 0;
    this.atlas.height = 0;
    this.shade.width = 0;
    this.shade.height = 0;
  }
}
