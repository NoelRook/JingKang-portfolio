import Image from "next/image";
import { ActionLink } from "@/components/ActionLink";
import { Markdown } from "@/components/Markdown";
import type { Project } from "@/lib/content";

/** A project's write-up, on its own page or in the popup in the room. */
export function ProjectDetails({ project, popup = false }: { project: Project; popup?: boolean }) {
  // The popup sits under the room's own title, so its headings start a level lower.
  const Title = popup ? "h2" : "h1";
  const Section = popup ? "h3" : "h2";
  const links = [
    { label: "Demo", href: project.demo },
    { label: "Repository", href: project.repo },
  ].filter((link) => link.href);

  return (
    <article>
      <Title className="text-3xl font-bold">{project.title}</Title>
      <p className="mt-2 text-muted">{project.summary}</p>
      {/* In the room the cover is already in view on the shelf. */}
      {!popup && (
        <Image
          src={project.cover}
          alt={project.coverAlt}
          width={1200}
          height={630}
          loading="eager"
          sizes="(max-width: 672px) 100vw, 672px"
          className="mt-6 aspect-[1200/630] h-auto w-full rounded-lg border border-line object-cover"
        />
      )}

      <dl className="mt-6 space-y-2 rounded-lg border border-line bg-paper p-4">
        <div>
          <dt className="font-bold">Role</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt className="font-bold">Stack</dt>
          <dd>{project.stack.join(", ")}</dd>
        </div>
      </dl>

      {links.length > 0 && (
        <ul aria-label="Project links" className="mt-4 flex flex-wrap gap-3">
          {links.map((link, index) => (
            <li key={link.label}>
              <ActionLink href={link.href} newTab={popup} variant={index === 0 ? "primary" : "secondary"}>
                {link.label}
                {popup && " (new tab)"}
              </ActionLink>
            </li>
          ))}
        </ul>
      )}

      {(["problem", "approach", "result"] as const).map((key) => (
        <section key={key} className="mt-8">
          <Section className="mb-3 text-2xl font-bold capitalize">{key}</Section>
          <Markdown>{project[key]}</Markdown>
        </section>
      ))}
    </article>
  );
}
