/**
 * The windows on the PC, shared by the working desktop and its picture.
 * Icons are drawn on a 24 by 24 grid, in the same style as the phone's apps.
 * Contact and the resume are not here: the phone and the paper on the desk hold them.
 */
export const WINDOWS = {
  about: {
    title: "About me",
    colour: "#c27a3e",
    icon: "M12 3.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5v.5H4z",
  },
  projects: {
    title: "Projects",
    colour: "#c99a2e",
    icon: "M2.5 6a1.5 1.5 0 0 1 1.5-1.5h5l2 2h9A1.5 1.5 0 0 1 21.5 8v10a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18z",
  },
  skills: {
    title: "Skills and experience",
    colour: "#4f7aa6",
    icon: "M9 3.5h6A1.5 1.5 0 0 1 16.5 5v1.5H20A1.5 1.5 0 0 1 21.5 8v4h-19V8A1.5 1.5 0 0 1 4 6.5h3.5V5A1.5 1.5 0 0 1 9 3.5zm.5 3h5V5.5h-5zM2.5 13.5h7.5V15h4v-1.5h7.5V18a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18z",
  },
} as const;
