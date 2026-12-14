import type { Profile } from "@/lib/content";

export function ContactLinks({ email, linkedin, github }: Pick<Profile, "email" | "linkedin" | "github">) {
  return (
    <ul className="space-y-2">
      <li>
        <a href={`mailto:${email}`}>Email: {email}</a>
      </li>
      <li>
        <a href={linkedin}>LinkedIn</a>
      </li>
      <li>
        <a href={github}>GitHub</a>
      </li>
    </ul>
  );
}
