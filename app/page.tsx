import { Suspense, type CSSProperties } from "react";
import { CopyButton } from "@/components/crescent/copy-button";
import { Dock } from "@/components/dock";
import { EmailMe } from "@/components/email-me";
import { LinkButton } from "@/components/link-button";
import { Preview } from "@/components/preview";
import { Posts, PostsLoading } from "@/components/writing";
import { experience, projects, site, skills } from "@/lib/site";

const headline = "Backends, and the products on top.";

function Highlighted({ text }: { text: string }) {
  return text.split("*").map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part));
}

export default function Home() {
  return (
    <>
      <a href="#projects" className="sr-only rounded-cr bg-ink px-4 py-3 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-30">
        Skip to projects
      </a>

      <main className="page">
        <section className="flex min-h-svh flex-col justify-center pt-12 pb-32">
          <p className="arrive text-lg font-semibold" style={{ "--wait": "0ms" } as CSSProperties}>
            {site.name}
          </p>
          <h1 className="display mt-6">
            {headline.split(" ").map((word, index) => (
              <span key={index}>
                <span className="word" style={{ "--i": index } as CSSProperties}>
                  {word}
                </span>{" "}
              </span>
            ))}
          </h1>
          <p className="arrive measure mt-7 text-xl leading-snug text-muted">
            I’m a software engineer at Scaler, in Bengaluru.
          </p>
          <div className="arrive mt-9 flex gap-3" style={{ "--wait": "400ms" } as CSSProperties}>
            <EmailMe />
            <LinkButton href={site.resume} target="_blank" rel="noopener" variant="secondary">
              Read resume
            </LinkButton>
          </div>
        </section>

        <section id="projects" aria-labelledby="projects-title">
          <h2 id="projects-title" className="title">
            Projects
          </h2>
          <div className="projects mt-10 space-y-24">
            {projects.map((project, index) => (
              <article key={project.name} className="project">
                <Preview project={project} eager={index === 0} />
                <h3 className="heading mt-7">{project.name}</h3>
                <p className="measure mt-1 text-lg font-medium">
                  <Highlighted text={project.summary} />
                </p>
                <p className="measure mt-3 text-muted">
                  <Highlighted text={project.detail} />
                </p>
                {project.command && (
                  <div className="mt-5 flex max-w-full flex-wrap items-center gap-3">
                    <code className="min-w-0 rounded-cr bg-softer px-3.5 py-2.5 text-[0.9375rem] leading-normal wrap-anywhere">
                      {project.command}
                    </code>
                    <CopyButton text={project.command} label="Copy command" size="md" />
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-title" className="mt-36">
          <h2 id="experience-title" className="title">
            Experience at Scaler
          </h2>
          <ol className="timeline measure mt-10 space-y-12">
            {experience.map((role) => (
              <li key={role.title}>
                <h3 className="heading">{role.title}</h3>
                <p className="mt-1 text-base text-muted">{role.dates}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-muted">
                  {role.points.map((point) => (
                    <li key={point}>
                      <Highlighted text={point} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section id="writing" aria-labelledby="writing-title" className="mt-36">
          <h2 id="writing-title" className="title">
            Writing
          </h2>
          <div className="mt-10">
            <Suspense fallback={<PostsLoading />}>
              <Posts />
            </Suspense>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className="mt-36">
          <h2 id="about-title" className="title">
            About
          </h2>
          <div className="measure mt-8 space-y-4">
            <p>
              I like owning a thing end to end: the schema, the service, the screen, and finding out whether it worked.
            </p>
            <p>
              I studied computer science at VIT Bhopal, where I founded the UX Club and co-led the
              technical team of our Google Developer Group. I was runner-up at a Cisco hackathon.
            </p>
          </div>
          <dl className="measure mt-10 space-y-5">
            {skills.map((skill) => (
              <div key={skill.name}>
                <dt className="font-semibold">{skill.name}</dt>
                <dd className="text-muted">{skill.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="mt-36 pb-40">
          <h2 id="contact-title" className="display">
            Say hello.
          </h2>
          <p className="measure mt-6 text-lg leading-snug wrap-anywhere text-muted sm:text-xl">
            Write to <mark className="inline-block">{site.email}</mark>
          </p>
          <div className="mt-8 flex gap-3">
            <EmailMe />
            <CopyButton text={site.email} label="Copy email" size="lg" className="px-4 sm:px-5" />
          </div>
          <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            <a href={site.github} target="_blank" rel="noopener" className="link py-1">GitHub</a>
            <a href={site.linkedin} target="_blank" rel="noopener" className="link py-1">LinkedIn</a>
            <a href={site.x} target="_blank" rel="noopener" className="link py-1">X</a>
            <a href={site.medium} target="_blank" rel="noopener" className="link py-1">Medium</a>
          </p>
        </section>
      </main>

      <div aria-hidden className="edge edge-top"><span /><span /><span /></div>
      <div aria-hidden className="edge edge-bottom"><span /><span /><span /></div>
      <Dock />
    </>
  );
}
