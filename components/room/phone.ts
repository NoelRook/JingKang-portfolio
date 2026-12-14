import { CanvasTexture, SRGBColorSpace } from "three";
import { DISPLAYS } from "./layout";

/** The apps on the phone, shared by the working screen and its picture. Icons are drawn on a 24 by 24 grid. */
export const APPS = [
  {
    id: "email",
    label: "Mail",
    colour: "#2f8fe8",
    icon: "M3 5h18a1 1 0 0 1 1 1v.6l-10 6.4L2 6.6V6a1 1 0 0 1 1-1zM2 8.8l10 6.4 10-6.4V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    colour: "#0a66c2",
    icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
  },
  {
    id: "github",
    label: "GitHub",
    colour: "#24292f",
    icon: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
] as const;

export const WALLPAPER = ["#35506b", "#d08a4e"] as const;
/** Corner rounding as a share of the screen's width. */
export const PHONE_CORNER = 0.1;

/** The phone's screen as seen from a distance. Sizes follow PhoneScreen. */
export function drawPhone() {
  const scale = 2;
  const height = 576;
  const width = Math.round((height * DISPLAYS.phone.width) / DISPLAYS.phone.height);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d")!;
  context.scale(scale, scale);
  context.textAlign = "center";
  context.textBaseline = "middle";

  const wallpaper = context.createLinearGradient(0, 0, 0, height);
  wallpaper.addColorStop(0, WALLPAPER[0]);
  wallpaper.addColorStop(1, WALLPAPER[1]);
  context.fillStyle = wallpaper;
  context.beginPath();
  context.roundRect(0, 0, width, height, width * PHONE_CORNER);
  context.fill();

  context.fillStyle = "#fffaf0";
  context.font = 'bold 24px Georgia, "Times New Roman", serif';
  context.fillText("Contact", width / 2, 55);

  const column = (width - 32) / APPS.length;
  APPS.forEach((app, i) => {
    const centre = 16 + column * (i + 0.5);
    context.fillStyle = app.colour;
    context.beginPath();
    context.roundRect(centre - 28, 102, 56, 56, 14);
    context.fill();
    context.fillStyle = "#ffffff";
    context.save();
    context.translate(centre - 16, 114);
    context.scale(32 / 24, 32 / 24);
    context.fill(new Path2D(app.icon));
    context.restore();
    context.font = '12px ui-rounded, "Segoe UI", system-ui, sans-serif';
    context.fillStyle = "#fffaf0";
    context.fillText(app.label, centre, 172);
  });

  context.beginPath();
  context.roundRect(width / 2 - 70, height - 46, 140, 30, 15);
  context.fill();
  context.fillStyle = "#3b2a1e";
  context.font = '14px ui-rounded, "Segoe UI", system-ui, sans-serif';
  context.fillText("Back to the desk", width / 2, height - 31);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
