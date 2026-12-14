import type { ReactNode } from "react";

export interface RoomProject {
  slug: string;
  title: string;
  summary: string;
  cover: string;
}

/** What the room shows. Read from the same files as the text version. */
export interface RoomContent {
  title: string;
  projects: RoomProject[];
  about: ReactNode;
  skills: ReactNode;
  contact: ReactNode;
  resume: string;
}
