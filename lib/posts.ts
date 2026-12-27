export type Post = { title: string; url: string; date: string; summary: string };

/** A line worth pulling out of a post, by its address. Optional: posts without one look fine. */
export const quotes: Record<string, string> = {
  "https://medium.com/@hishubh09/converting-jupyter-notebooks-to-pdf-in-pure-ruby-dd6e541c71b6":
    "It was exhausting and entirely avoidable. So I was asked to automate it.",
};

/** Shown when Medium can't be reached, so the section is never empty. */
export const savedPosts: Post[] = [
  {
    title: "Converting Jupyter Notebooks to PDF in Pure Ruby",
    url: "https://medium.com/@hishubh09/converting-jupyter-notebooks-to-pdf-in-pure-ruby-dd6e541c71b6",
    date: "2026-03-13",
    summary: "How you can work with three Ruby gems to convert ipynb files to pdf and never look back.",
  },
];

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };

const decode = (value: string) => value.replace(/&(#?\w+);/g, (whole, name) => entities[name] ?? whole);

/** The post's opening paragraph, as plain text, cut at a word if it runs long. */
function opening(item: string) {
  const first = text(item, "content:encoded").match(/<(p|h[1-6])>([\s\S]*?)<\/\1>/)?.[2] ?? "";
  const plain = decode(first.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
  return plain.length <= 180 ? plain : `${plain.slice(0, 180).replace(/[\s,.;:]+\S*$/, "")}…`;
}

function text(item: string, tag: string) {
  const raw = item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
  const cdata = raw.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return cdata ? cdata[1].trim() : decode(raw.trim());
}

/** Reads the posts out of a Medium feed. Skips any without a title, date or Medium link. */
export function parseFeed(xml: string): Post[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const title = text(item, "title");
    const url = text(item, "link").split("?")[0];
    const time = Date.parse(text(item, "pubDate"));
    if (!title || Number.isNaN(time) || !url.startsWith("https://medium.com/")) return [];
    return [{ title, url, date: new Date(time).toISOString().slice(0, 10), summary: opening(item) }];
  });
}

export async function getPosts(): Promise<Post[]> {
  try {
    const response = await fetch("https://medium.com/feed/@hishubh09", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    const posts = response.ok ? parseFeed(await response.text()) : [];
    return posts.length ? posts : savedPosts;
  } catch {
    return savedPosts;
  }
}
