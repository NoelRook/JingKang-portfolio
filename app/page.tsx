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
      {/* Outside the room so that it works before, and without, the 3D code. */}
      <Link href="/text" className="fixed top-4 right-4 z-10 rounded-full border border-line bg-paper px-4 py-2 text-sm">
        Text version
      </Link>
      <noscript>
        <style>{".room-loading { display: none }"}</style>
        {textVersion}
      </noscript>
      <RoomGate
        content={{
          title: profile.name,
          projects: getProjects().map((project) => ({
            slug: project.slug,
            title: project.title,
            summary: project.summary,
            cover: project.cover,
            details: <ProjectDetails project={project} popup />,
          })),
          about: <Markdown>{profile.about}</Markdown>,
          aboutText: profile.about,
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
