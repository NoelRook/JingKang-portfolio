import Image from "next/image";
import Link from "next/link";
import { ActionLink } from "@/components/ActionLink";
import { ContactLinks } from "@/components/ContactLinks";
import { Markdown } from "@/components/Markdown";
import { getProfile, getProjects } from "@/lib/content";

/** The owner's photo, also shown on the monitor in the room. A square crop, 320 pixels across. */
const PHOTO = "/jk-photo.jpg";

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

/**
 * Everything in the portfolio as ordinary HTML. Used by /text and when the room cannot run,
 * inside a PageShell whose name is the heading.
 */
export function TextContent() {
  const profile = getProfile();
  const projects = getProjects();

  return (
    <>
      {/* The name is the heading in the page's header, from PageShell. */}
      <p className="text-xl leading-snug text-muted">{profile.tagline}</p>

      <Section id="projects">
        {projects.length === 0 ? (
          <p>Projects are on the way.</p>
        ) : (
          <ul className="space-y-4">
            {projects.map((project, index) => (
              <li
                key={project.slug}
                className="flex flex-col gap-4 rounded-lg border border-line bg-paper p-4 sm:flex-row sm:items-start"
              >
                <Image
                  src={project.cover}
                  alt={project.coverAlt}
                  width={1200}
                  height={630}
                  // Only the first two are likely in view at once; the rest wait until scrolled to.
                  loading={index < 2 ? "eager" : "lazy"}
                  sizes="(min-width: 640px) 200px, calc(100vw - 4.5rem)"
                  className="aspect-[1200/630] h-auto w-full shrink-0 rounded-md border border-line object-cover sm:w-[200px]"
                />
                <div className="min-w-0">
                  <h3 className="text-xl font-bold">
                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                  </h3>
                  <p className="mt-1">{project.summary}</p>
                  <p className="mt-1 text-sm text-muted">{project.stack.join(", ")}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="about">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Image
            src={PHOTO}
            alt={`Photo of ${profile.name}`}
            width={320}
            height={320}
            sizes="128px"
            className="size-32 shrink-0 rounded-full border border-line object-cover"
          />
          <Markdown>{profile.about}</Markdown>
        </div>
      </Section>

      <Section id="skills">
        <Markdown>{profile.skills}</Markdown>
      </Section>

      <Section id="resume">
        <ActionLink href={profile.resume} newTab>
          Resume (PDF, opens in a new tab)
        </ActionLink>
      </Section>

      <Section id="contact">
        <ContactLinks {...profile} />
      </Section>
    </>
  );
}
