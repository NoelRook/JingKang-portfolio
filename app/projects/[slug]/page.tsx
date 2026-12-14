import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/Markdown";
import { PageShell } from "@/components/PageShell";
import { getProjects } from "@/lib/content";

// Only the projects that exist at build time have pages; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

function find(slug: string) {
  return getProjects().find((project) => project.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = find(slug);
  if (!project) return {};

  const { title, summary: description, cover, coverAlt } = project;
  return {
    title,
    description,
    openGraph: {
      type: "article",
      url: `/projects/${slug}`,
      title,
      description,
      images: [{ url: cover, alt: coverAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [cover] },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = find(slug);
  if (!project) notFound();

  const links = [
    { label: "Demo", href: project.demo },
    { label: "Repository", href: project.repo },
  ].filter((link) => link.href);

  return (
    <PageShell>
      <article>
        <p className="mb-6">
          <Link href="/text#projects">All projects</Link>
        </p>
        <h1 className="text-3xl font-bold">{project.title}</h1>
        <p className="mt-2 text-muted">{project.summary}</p>
        <Image
          src={project.cover}
          alt={project.coverAlt}
          width={1200}
          height={630}
          loading="eager"
          sizes="(max-width: 672px) 100vw, 672px"
          className="mt-6 aspect-[1200/630] h-auto w-full rounded-lg border border-line object-cover"
        />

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
          <ul aria-label="Project links" className="mt-4 flex gap-4">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        )}

        {(["problem", "approach", "result"] as const).map((key) => (
          <section key={key} className="mt-8">
            <h2 className="mb-3 text-2xl font-bold capitalize">{key}</h2>
            <Markdown>{project[key]}</Markdown>
          </section>
        ))}
      </article>
    </PageShell>
  );
}
