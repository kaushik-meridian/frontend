import type { Metadata } from "next";
import Link from "next/link";
import { MeridianIcon } from "../../_ds/icon-lib";
import { postUrl } from "../_config/site";
import { cx } from "../_lib/dom";
import { Cover, DocShell, formatDate } from "../_site/Doc";
import d from "../_site/doc.module.css";
import l from "../landing.module.css";
import { POSTS } from "./posts";

/*
 * The blog index. The old site renders /blog from a committed seed (scripts/build-blog.mjs and
 * blog-seed.json) because Hashnode's API needs the Pro plan; this page and the posts are rebuilt
 * from that same seed, words included. The index's words are the generator's own.
 */
export const metadata: Metadata = {
  title: "Blog · Meridian",
  description: "Essays on product validation, building in public, and the Meridian engineering stack.",
};

export default function Page() {
  return (
    <DocShell>
      <Cover kicker="The Meridian Blog" title="Building what pays." lead="Notes on product validation, building in public, and the Meridian stack." />
      <div className={cx(l.wrap, d.posts)}>
        {POSTS.length ? (
          POSTS.map((p, i) => (
            <Link key={p.slug} href={postUrl(p.slug)} className={cx(d.post, i === 0 && d.postFeature)}>
              <p className={d.postMeta}>
                <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
                {p.readTimeInMinutes ? ` · ${p.readTimeInMinutes} min` : ""}
              </p>
              <h2 className={d.postTitle}>{p.title}</h2>
              <p className={d.postBrief}>{p.brief || p.subtitle}</p>
              <div className={d.postFoot}>
                <span className={d.tags}>
                  {p.tags.slice(0, i === 0 ? 3 : 2).map((t) => (
                    <span key={t} className={d.tag}>
                      {t}
                    </span>
                  ))}
                </span>
                {/* DRAFT */}
                <span className={d.more}>
                  Read
                  <MeridianIcon name="arrow-right" size={20} />
                </span>
              </div>
            </Link>
          ))
        ) : (
          <p className={d.lead}>No posts yet — check back soon.</p>
        )}
      </div>
    </DocShell>
  );
}
