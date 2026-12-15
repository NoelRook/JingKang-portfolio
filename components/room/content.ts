import type { ReactNode } from "react";
import type { EggId, EggText } from "@/lib/content";

export interface RoomProject {
  slug: string;
  title: string;
  summary: string;
  cover: string;
  /** The write-up, for the popup. */
  details: ReactNode;
}

/** What the room shows. Read from the same files as the text version. */
export interface RoomContent {
  title: string;
  /** One line on who the owner is, under the name on the monitor. */
  tagline: string;
  projects: RoomProject[];
  about: ReactNode;
  skills: ReactNode;
  contact: ReactNode;
  links: { email: string; linkedin: string; github: string };
  resume: string;
  eggs: Record<EggId, EggText>;
}
