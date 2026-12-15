import Link from "next/link";
import { ContactLinks } from "@/components/ContactLinks";
import { Markdown } from "@/components/Markdown";
import { PageShell } from "@/components/PageShell";
import { ProjectDetails } from "@/components/ProjectDetails";
import { RoomGate } from "@/components/room/RoomGate";
import { TextContent } from "@/components/TextContent";
import { getEggs, getProfile, getProjects } from "@/lib/content";

export default function Home() {
  const profile = getProfile();
  const textVersion = (
    <PageShell>
      <TextContent />
    </PageShell>
  );

  return (
    <>
      {/*
        Only appears when reached with the Tab key, for people who cannot use the 3D objects.
        Outside the room so that it works before, and without, the 3D code.
      */}
      <Link href="/text" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-10 focus:rounded-full focus:border focus:border-line focus:bg-paper focus:px-4 focus:py-2 focus:text-sm">
        Text version
      </Link>
      <noscript>
        <style>{".room-loading { display: none }"}</style>
        {textVersion}
      </noscript>
      <RoomGate
        content={{
          title: profile.name,
          tagline: profile.tagline,
          projects: getProjects().map((project) => ({
            slug: project.slug,
            title: project.title,
            summary: project.summary,
            cover: project.cover,
            details: <ProjectDetails project={project} popup />,
          })),
          about: <Markdown>{profile.about}</Markdown>,
          skills: <Markdown>{profile.skills}</Markdown>,
          contact: <ContactLinks {...profile} />,
          links: { email: profile.email, linkedin: profile.linkedin, github: profile.github },
          resume: profile.resume,
          eggs: getEggs(),
        }}
        fallback={textVersion}
      />
    </>
  );
}
