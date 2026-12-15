import Link from "next/link";
import { ActionLink } from "@/components/ActionLink";
import { getProfile } from "@/lib/content";

/** Sections of the text version that the header leads to. Skills is labelled Experience, which is what recruiters look for. */
const NAV = [
  { href: "/text#projects", label: "Projects" },
  { href: "/text#about", label: "About" },
  { href: "/text#skills", label: "Experience" },
  { href: "/text#contact", label: "Contact" },
] as const;

const NAME = "font-display text-2xl font-bold text-ink no-underline hover:text-wood";

/**
 * Every page except the room: a header saying whose site it is, the centred
 * reading column, and a footer with contact details and credits.
 * Only the text version makes the name its main heading; other pages have their own.
 */
export function PageShell({ children, nameIsHeading = false }: { children: React.ReactNode; nameIsHeading?: boolean }) {
  const { name, email, linkedin, github, resume } = getProfile();
  const home = (
    <Link href="/" className={NAME}>
      {name}
    </Link>
  );

  return (
    <div className="mx-auto max-w-2xl px-5">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line py-5">
        {nameIsHeading ? <h1 className="leading-none">{home}</h1> : <p className="leading-none">{home}</p>}
        <nav aria-label="Site">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {NAV.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="text-ink no-underline hover:text-wood hover:underline">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <ActionLink href={resume} newTab>
                Resume<span className="sr-only">, PDF in a new tab</span>
              </ActionLink>
            </li>
          </ul>
        </nav>
      </header>

      <main className="py-10">{children}</main>

      <footer className="space-y-3 border-t border-line py-6 text-sm text-muted">
        <ul aria-label="Contact" className="flex flex-wrap gap-x-5 gap-y-2">
          <li>
            <a href={`mailto:${email}`}>{email}</a>
          </li>
          <li>
            <a href={linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={github}>GitHub</a>
          </li>
        </ul>
        {/* Every model listed in ASSETS.md as needing credit. */}
        <p>
          Credits: three objects in the 3D room are based on{" "}
          <a href="https://sketchfab.com/3d-models/climbing-shoe-a13e05f2475d4f89ae7fbbbeb1859e85">Climbing Shoe</a> by{" "}
          <a href="https://sketchfab.com/KuvanTarkkaSolutions">Jari-Pekka</a>,{" "}
          <a href="https://sketchfab.com/3d-models/desk-lamp-d86864e31eac4042a986c39bbc59dc87">Desk Lamp</a> by{" "}
          <a href="https://sketchfab.com/stamvrahnos">stamvrahnos</a> and{" "}
          <a href="https://sketchfab.com/3d-models/computer-mouse-4a6e2b1cf5d54ed5b97da093ed1e74a4">Computer mouse.</a> by{" "}
          <a href="https://sketchfab.com/kubassa">kubassa</a>, all licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. All three were simplified, and the shoe
          was mirrored to make a pair.
        </p>
      </footer>
    </div>
  );
}
