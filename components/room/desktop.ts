import { CanvasTexture, SRGBColorSpace } from "three";
import { DISPLAYS } from "./layout";

/** The windows on the PC, shared by the working desktop and its picture. */
export const WINDOWS = {
  about: { title: "About me", icon: "🙂" },
  projects: { title: "Projects", icon: "📁" },
  skills: { title: "Skills and experience", icon: "🛠️" },
  contact: { title: "Contact", icon: "✉️" },
} as const;

export const RESUME_ICON = { title: "Resume (new tab)", icon: "📄" } as const;

const SANS = 'ui-rounded, "Segoe UI", system-ui, sans-serif';
const DISPLAY = 'Georgia, "Times New Roman", serif';

/** Splits text into lines that fit. */
function wrap(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && context.measureText(longer).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}

/** Markdown as plain blocks, which is all a picture needs. */
function blocks(markdown: string) {
  return markdown
    .split(/\n(?=\s*(?:[-*]|\d+\.|#+)\s)|\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => ({
      heading: /^#+\s/.test(block),
      bullet: /^([-*]|\d+\.)\s/.test(block),
      text: block
        .replace(/^(#+|[-*]|\d+\.)\s+/, "")
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[*_`]{1,3}(\S(?:.*?\S)?)[*_`]{1,3}/g, "$1"),
    }));
}

/**
 * The desktop as it looks when it opens, for the monitor to show from a
 * distance. Sizes follow MockDesktop, so moving in close changes nothing.
 */
export function drawDesktop(about: string) {
  const scale = 2;
  const height = 576;
  const width = Math.round((height * DISPLAYS.pc.width) / DISPLAYS.pc.height);
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d")!;
  context.scale(scale, scale);
  context.textBaseline = "middle";

  const fill = (colour: string, x: number, y: number, w: number, h: number, radius: number | number[] = 0) => {
    context.fillStyle = colour;
    context.beginPath();
    context.roundRect(x, y, w, h, radius);
    context.fill();
  };

  fill("#4a5f52", 0, 0, width, height);

  // Icons down the left
  let y = 12;
  context.textAlign = "center";
  for (const { title, icon } of [...Object.values(WINDOWS), RESUME_ICON]) {
    context.font = `12px ${SANS}`;
    const lines = wrap(context, title, 80);
    const iconHeight = 52 + lines.length * 16;
    if (title === WINDOWS.about.title) fill("rgba(255, 250, 240, 0.2)", 12, y, 96, iconHeight, 8);
    context.fillStyle = "#fffaf0";
    lines.forEach((line, i) => context.fillText(line, 60, y + 52 + i * 16));
    context.font = `24px ${SANS}`;
    context.fillText(icon, 60, y + 25);
    y += iconHeight + 4;
  }

  // Taskbar
  const taskbar = height - 46;
  fill("#2c3a32", 0, taskbar, width, 46);
  fill("#fffaf0", width - 152, taskbar + 8, 140, 30, 15);
  context.fillStyle = "#3b2a1e";
  context.font = `14px ${SANS}`;
  context.fillText("Back to the desk", width - 82, taskbar + 23);

  // The About window
  const left = 120;
  const right = width - 12;
  const bottom = taskbar - 12;
  fill("#d9c4a3", left, 12, right - left, bottom - 12, 8);
  fill("#f7f0e3", left + 1, 13, right - left - 2, bottom - 14, 7);
  fill("#fffaf0", left + 1, 13, right - left - 2, 42, [7, 7, 0, 0]);
  fill("#d9c4a3", left + 1, 55, right - left - 2, 1);
  context.fillStyle = "#3b2a1e";
  context.font = `16px ${SANS}`;
  context.fillText("✕", right - 31, 34);
  context.textAlign = "left";
  context.font = `bold 16px ${DISPLAY}`;
  context.fillText(WINDOWS.about.title, left + 17, 34);

  context.save();
  context.beginPath();
  context.rect(left, 56, right - left, bottom - 57);
  context.clip();
  let textY = 72;
  for (const { heading, bullet, text } of blocks(about)) {
    const indent = bullet ? 24 : 0;
    context.font = heading ? `bold 18px ${DISPLAY}` : `16px ${SANS}`;
    if (heading && textY > 72) textY += 12;
    if (bullet) context.fillText("•", left + 24, textY + 13);
    for (const line of wrap(context, text, right - left - 34 - indent)) {
      context.fillText(line, left + 17 + indent, textY + 13);
      textY += 26;
    }
    textY += 12;
  }
  context.restore();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
