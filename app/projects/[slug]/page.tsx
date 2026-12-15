import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionLink } from "@/components/ActionLink";
import { PageShell } from "@/components/PageShell";
import { ProjectDetails } from "@/components/ProjectDetails";
import { getProfile, getProjects } from "@/lib/content";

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
  const projects = getProjects();
  const index = projects.findIndex((candidate) => candidate.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  // In listed order, going round to the first after the last.
  const next = projects[(index + 1) % projects.length];
  const { email } = getProfile();

  return (
    <PageShell>
      <ProjectDetails project={project} />

      <nav aria-label="What next" className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <Link href={`/projects/${next.slug}`} className="group no-underline">
          <span className="block text-sm text-muted">Next project</span>{" "}
          <span className="font-display text-xl font-bold text-wood group-hover:underline">{next.title} →</span>
        </Link>
        <ActionLink href={`mailto:${email}`}>Email me about it</ActionLink>
      </nav>
    </PageShell>
  );
}
