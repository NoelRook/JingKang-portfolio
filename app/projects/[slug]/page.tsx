import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ProjectDetails } from "@/components/ProjectDetails";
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

  return (
    <PageShell>
      <p className="mb-6">
        <Link href="/text#projects">All projects</Link>
      </p>
      <ProjectDetails project={project} />
    </PageShell>
  );
}
