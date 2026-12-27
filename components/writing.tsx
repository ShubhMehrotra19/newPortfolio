import { ArrowUpRight } from "lucide-react";
import { connection } from "next/server";
import { Skeleton } from "@/components/crescent/skeleton";
import { getPosts, quotes } from "@/lib/posts";
import { site } from "@/lib/site";

const shown = 4;
const day = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** One block per post, newest first. The whole block opens it, and "Read on Medium" says so. */
export async function Posts() {
  // Runs per visit so the page never waits for Medium. The feed itself is kept for an hour.
  await connection();
  const posts = await getPosts();
  return (
    <>
      <ul className="space-y-16">
        {posts.slice(0, shown).map((post) => (
          <li key={post.url}>
            <article className="row measure">
              <h3 className="heading">{post.title}</h3>
              <time dateTime={post.date} className="mt-1 block text-base text-muted">
                {day.format(new Date(post.date))}
              </time>
              {post.summary && <p className="mt-3">{post.summary}</p>}
              {quotes[post.url] && (
                <blockquote className="quote mt-5 text-xl leading-snug font-medium">“{quotes[post.url]}”</blockquote>
              )}
              <p className="mt-5">
                <a href={post.url} target="_blank" rel="noopener" className="link py-1 after:absolute after:-inset-x-4 after:-inset-y-3.5">
                  Read on Medium<span className="sr-only">: {post.title}</span>
                  <ArrowUpRight aria-hidden className="link-arrow ml-1 inline size-5" />
                </a>
              </p>
            </article>
          </li>
        ))}
      </ul>
      {posts.length > shown && (
        <p className="mt-14">
          <a href={site.medium} target="_blank" rel="noopener" className="link py-1">
            See all my posts
          </a>
        </p>
      )}
    </>
  );
}

export function PostsLoading() {
  return (
    <div role="status" className="measure">
      <noscript>
        <a href={site.medium} target="_blank" rel="noopener" className="link mb-6 block py-1">
          Read my posts on Medium
        </a>
      </noscript>
      <span className="sr-only">Loading posts from Medium</span>
      <Skeleton className="h-7 w-4/5" />
      <Skeleton className="mt-2 h-5 w-32" />
      <Skeleton className="mt-4 h-12 w-full" />
      <Skeleton className="mt-6 h-5 w-36" />
    </div>
  );
}
