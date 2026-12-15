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
  /** The owner's line about what the room says about them, on the monitor and the nameplate. */
  room: string;
  projects: RoomProject[];
  about: ReactNode;
  skills: ReactNode;
  /** For the phone, the only place in the room that offers them. */
  links: { email: string; linkedin: string; github: string };
  /** Opened by the paper on the desk, the only place in the room that offers it. */
  resume: string;
  eggs: Record<EggId, EggText>;
}
