import type { StaticImageData } from "next/image";
import crescent from "@/assets/projects/crescent.webp";
import devlink from "@/assets/projects/devlink.webp";
import docmark from "@/assets/projects/docmark.webp";
import solv from "@/assets/projects/solv.webp";

export const site = {
  url: "https://10xshubh.dev",
  name: "Shubh Mehrotra",
  title: "Shubh Mehrotra, backend and full-stack engineer",
  description:
    "Software engineer at Scaler in Bengaluru. I build backends, and the products on top: Solv, doc-mark, Crescent and Devlink.",
  email: "workwith10xshubh@gmail.com",
  resume: "https://drive.google.com/file/d/1nWktQKr8yVeElYu3OBEO_BOYxpaMvm5F/view",
  github: "https://github.com/ShubhMehrotra19",
  linkedin: "https://www.linkedin.com/in/shubhmehrotra19/",
  x: "https://x.com/ShubhMehro40210",
  medium: "https://medium.com/@hishubh09",
};

export type Project = {
  name: string;
  url: string;
  image: StaticImageData;
  alt: string;
  summary: string;
  detail: string;
  command?: string;
  users?: number;
  /** Set only when the site lets 10xshubh.dev frame it. */
  live?: boolean;
};

export const projects: Project[] = [
  {
    name: "Solv",
    url: "https://www.scaler.com/school-of-technology/resources/jee-pyq",
    image: solv,
    alt: "Solv's home page, with a practice question open beside the headline",
    users: 1000,
    summary: "Free JEE Main practice, built for *Scaler*.",
    detail: "I was the only engineer, from the database schema to production, with *FastAPI*, *React*, *MySQL* and *AWS*.",
  },
  {
    name: "doc-mark",
    url: "https://docmark.10xshubh.dev/",
    image: docmark,
    alt: "doc-mark's home page, with a highlighted page of documentation and a note beside it",
    summary: "A browser extension that remembers what you read in the docs.",
    detail: "Highlight a line, add a note, and return to where you stopped. It *syncs across browsers* if you sign in.",
  },
  {
    name: "Crescent",
    url: "https://crescent.10xshubh.dev/",
    image: crescent,
    alt: "Crescent's home page, with its large sun and moon theme switch",
    summary: "React and Tailwind components that become your own code.",
    detail: "Each one comes with a short note that *teaches AI tools* to use it properly. This site is built with it.",
    command: "npx shadcn@latest add https://crescent.10xshubh.dev/r/button.json",
    live: true,
  },
  {
    name: "Devlink",
    url: "https://devlink.10xshubh.dev/",
    image: devlink,
    alt: "Devlink's home page, with a large business card that says hello",
    live: true,
    summary: "Digital cards for college developers, shared with one link or a QR code.",
    detail: "Anyone can *open your card in the browser* and ask to chat, so meeting at a hackathon doesn’t end there.",
  },
];

/** Newest first. Text between asterisks is highlighted. */
export const experience = [
  {
    title: "Software Engineer (SDE 1)",
    dates: "September 2026 to now",
    points: [
      "Built and launched Solv as its *only engineer*.",
      "Moved an AI doubt-solving chatbot to a cheaper model, *grading its replies first*.",
      "Connected a support provider to our learning platform, with *automatic recovery* when it goes down.",
    ],
  },
  {
    title: "Software Engineer Intern",
    dates: "January to August 2026",
    points: [
      "Made course setup *self-serve*, with guardrails that stop common mistakes.",
      "Added *chat answers* for doubts raised in live classes.",
      "Redesigned how learners buy course pauses and resets.",
    ],
  },
];

export const skills = [
  { name: "Languages", items: "Ruby, Python, TypeScript, JavaScript, Java and SQL" },
  { name: "Backend", items: "Rails, FastAPI, Node.js, Express, Spring Boot, Sidekiq and WebSockets" },
  { name: "Frontend", items: "React, Next.js, Redux, Tailwind CSS and GSAP" },
  { name: "Data", items: "MySQL, PostgreSQL, Redis and MongoDB" },
  { name: "Cloud", items: "AWS, Docker, Jenkins and SigNoz" },
];
