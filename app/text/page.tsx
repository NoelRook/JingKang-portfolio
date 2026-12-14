import Link from "next/link";
import { Markdown } from "@/components/Markdown";
import { getProfile, getProjects } from "@/lib/content";

const SECTIONS = [
  { id: "projects", title: "Projects" },
  { id: "about", title: "About" },
  { id: "skills", title: "Skills and experience" },
  { id: "resume", title: "Resume" },
  { id: "contact", title: "Contact" },
] as const;

function Section({ id, children }: { id: (typeof SECTIONS)[number]["id"]; children: React.ReactNode }) {
  const { title } = SECTIONS.find((section) => section.id === id)!;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-10">
      <h2 id={`${id}-heading`} className="mb-4 border-b border-line pb-2 text-2xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function TextVersion() {
  const profile = getProfile();
  const projects = getProjects();

  return (
    <>
      <header>
        <h1 className="text-4xl font-bold">{profile.name}</h1>
        <p className="mt-2 text-muted">{profile.tagline}</p>
        <nav aria-label="On this page" className="mt-4">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {SECTIONS.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Section id="projects">
        {projects.length === 0 ? (
          <p>Projects are on the way.</p>
        ) : (
          <ul className="space-y-4">
            {projects.map((project) => (
              <li key={project.slug} className="rounded-lg border border-line bg-paper p-4">
                <h3 className="text-xl font-bold">
                  <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                </h3>
                <p className="mt-1">{project.summary}</p>
                <p className="mt-1 text-sm text-muted">{project.stack.join(", ")}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="about">
        <Markdown>{profile.about}</Markdown>
      </Section>

      <Section id="skills">
        <Markdown>{profile.skills}</Markdown>
      </Section>

      <Section id="resume">
        <a href={profile.resume} target="_blank" rel="noopener">
          Resume (PDF, opens in a new tab)
        </a>
      </Section>

      <Section id="contact">
        <ul className="space-y-2">
          <li>
            <a href={`mailto:${profile.email}`}>Email: {profile.email}</a>
          </li>
          <li>
            <a href={profile.linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={profile.github}>GitHub</a>
          </li>
        </ul>
      </Section>
    </>
  );
}
