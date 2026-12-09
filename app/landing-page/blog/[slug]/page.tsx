import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ds from "../../../_ds/ds.module.css";
import { MeridianIcon } from "../../../_ds/icon-lib";
import { ROUTES, START_URL } from "../../_config/site";
import { cx } from "../../_lib/dom";
import { AppLink } from "../../_site/AppLink";
import { DocShell, formatDate, Prose } from "../../_site/Doc";
import d from "../../_site/doc.module.css";
import l from "../../landing.module.css";
import { POSTS } from "../posts";

type Params = Promise<{ slug: string }>;

/** Every post is generated ahead from the seed, so an unknown address may block to render the 404. */
export const instant = false;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

const find = (slug: string) => POSTS.find((p) => p.slug === slug);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = find((await params).slug);
  if (!post) return { title: "Blog · Meridian" };
  // The old generator's title and description (scripts/build-blog.mjs, postPage).
  return { title: `${post.title} · Meridian Blog`, description: post.seo.description || post.brief || post.subtitle };
}

export default async function Page({ params }: { params: Params }) {
  const post = find((await params).slug);
  if (!post) notFound();
  const meta = [formatDate(post.publishedAt), post.readTimeInMinutes ? `${post.readTimeInMinutes} min read` : "", post.author].filter(Boolean);
  const structured = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo.description || post.brief,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Meridian" },
  };
  return (
    <DocShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <article className={d.article}>
        <header className={d.cover}>
          <div className={cx(d.articleCol, d.articleCover)}>
            <Link href={ROUTES.blog} className={cx(d.back, d.fade)}>
              <MeridianIcon name="arrow-left" size={16} />
              All posts
            </Link>
            {post.tags.length > 0 && (
              <p className={cx(d.tags, d.fade)}>
                {post.tags.map((t) => (
                  <span key={t} className={d.tag}>
                    {t}
                  </span>
                ))}
              </p>
            )}
            <h1 className={cx(l.lg, d.articleTitle)}>
              <span className={l.mask}>
                <span className={cx(l.maskIn, d.line)}>{post.title}</span>
              </span>
            </h1>
            {post.subtitle && <p className={cx(d.subtitle, d.fade)}>{post.subtitle}</p>}
            <p className={cx(d.postMeta, d.fade)}>{meta.join(" · ")}</p>
          </div>
        </header>
        <div className={d.articleCol}>
          <Prose html={post.html} className={d.articleBody} />
          <div className={d.articleEnd}>
            <p>Stop building the wrong thing. Validate what pays, then ship within runway.</p>
            <AppLink href={START_URL} className={cx(ds.btn, ds.primary, ds.size56)}>
              Start your Initiative
              <MeridianIcon name="arrow-right" size={20} />
            </AppLink>
          </div>
        </div>
      </article>
    </DocShell>
  );
}
