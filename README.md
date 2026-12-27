# 10xshubh.dev

Shubh Mehrotra's portfolio. Next.js, Tailwind CSS and [Crescent](https://crescent.10xshubh.dev).

    npm install
    npm run dev

"Email me" sends through [Resend](https://resend.com). Copy `.env.example` to `.env.local` and add a key. Until 10xshubh.dev is verified there, Resend only delivers to the address the Resend account was made with, so make it with the one in `lib/site.ts`.

- Words, links, projects and results: `lib/site.ts`
- Colors: `--ivory`, `--black` and `--accent` (highlighted words and links) at the top of `app/globals.css`. Ivory and black are repeated, because CSS can't reach there, in `app/layout.tsx`, `app/icon.svg` and `app/opengraph-image.tsx`.
- Project pictures are 1920-wide captures of the top of each page, in `assets/projects`. Their web address changes when the picture does, so browsers never show an old one.
- Writing comes from Medium, checked at most once an hour. New posts appear by themselves, each with its opening line as the summary. To pull a quote from one, add it to `quotes` in `lib/posts.ts`. If Medium is down, the saved post there shows.
- `components/crescent` is installed from Crescent. Change colors in `globals.css`, not there.
- The previous site is kept as release [v1.0.0](https://github.com/ShubhMehrotra19/newPortfolio/releases/tag/v1.0.0).
