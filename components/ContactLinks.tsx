import { ActionLink } from "@/components/ActionLink";
import type { Profile } from "@/lib/content";

export function ContactLinks({ email, linkedin, github }: Pick<Profile, "email" | "linkedin" | "github">) {
  return (
    <ul className="flex flex-wrap gap-3">
      <li>
        <ActionLink href={`mailto:${email}`}>Email {email}</ActionLink>
      </li>
      <li>
        <ActionLink href={linkedin} variant="secondary">
          LinkedIn
        </ActionLink>
      </li>
      <li>
        <ActionLink href={github} variant="secondary">
          GitHub
        </ActionLink>
      </li>
    </ul>
  );
}
