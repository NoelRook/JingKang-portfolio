"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CanvasTexture, SRGBColorSpace } from "three";
import type { Display } from "./layout";

/** One painted line of text, in reference pixels from the screen's top left. */
export interface PictureLine {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A screen's picture: a texture for its glass and where every line of text sits on it. */
export interface Picture {
  texture: CanvasTexture;
  lines: PictureLine[];
}

/** The box, in CSS pixels, that a display's content is laid out in. */
export function referenceSize(display: Display) {
  return { width: Math.round((display.reference * display.width) / display.height), height: display.reference };
}

const round = (value: number) => Math.round(value * 10) / 10;

const transparent = (colour: string) => !colour || colour === "transparent" || colour === "rgba(0, 0, 0, 0)";

function radii(style: CSSStyleDeclaration, rect: DOMRect) {
  return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(
    (radius) => (radius.endsWith("%") ? (parseFloat(radius) / 100) * rect.width : parseFloat(radius)) || 0,
  );
}

/** Fills an element's background and borders. */
function paintBox(context: CanvasRenderingContext2D, element: HTMLElement, style: CSSStyleDeclaration, origin: DOMRect) {
  const rect = element.getBoundingClientRect();
  const x = rect.left - origin.left;
  const y = rect.top - origin.top;

  const background = style.backgroundColor;
  if (!transparent(background)) {
    context.fillStyle = background;
    context.beginPath();
    context.roundRect(x, y, rect.width, rect.height, radii(style, rect));
    context.fill();
  }

  // One thin strip per edge, which also covers one-sided borders.
  const edges = [
    [style.borderTopWidth, style.borderTopColor, x, y, rect.width, 0],
    [style.borderBottomWidth, style.borderBottomColor, x, y + rect.height, rect.width, 0],
    [style.borderLeftWidth, style.borderLeftColor, x, y, 0, rect.height],
    [style.borderRightWidth, style.borderRightColor, x + rect.width, y, 0, rect.height],
  ] as const;
  for (const [width, colour, left, top, along, down] of edges) {
    const thickness = parseFloat(width);
    if (!thickness || transparent(colour)) continue;
    context.fillStyle = colour;
    context.fillRect(left - (along ? 0 : thickness / 2), top - (down ? 0 : thickness / 2), along || thickness, down || thickness);
  }
}

/** Draws a loaded image where it sits, clipped to its corners. */
function paintImage(context: CanvasRenderingContext2D, image: HTMLImageElement, style: CSSStyleDeclaration, origin: DOMRect) {
  if (!image.complete || !image.naturalWidth) return;
  const rect = image.getBoundingClientRect();
  const x = rect.left - origin.left;
  const y = rect.top - origin.top;
  context.save();
  context.beginPath();
  context.roundRect(x, y, rect.width, rect.height, radii(style, rect));
  context.clip();
  if (style.objectFit === "cover") {
    const scale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, x + (rect.width - width) / 2, y + (rect.height - height) / 2, width, height);
  } else {
    context.drawImage(image, x, y, rect.width, rect.height);
  }
  context.restore();
}

/** Fills each path of an inline SVG icon where it sits, scaled from its viewBox. */
function paintSvg(context: CanvasRenderingContext2D, svg: SVGSVGElement, origin: DOMRect) {
  const rect = svg.getBoundingClientRect();
  const box = svg.viewBox.baseVal;
  if (!box || !box.width || !box.height) return;
  context.save();
  context.translate(rect.left - origin.left, rect.top - origin.top);
  context.scale(rect.width / box.width, rect.height / box.height);
  context.translate(-box.x, -box.y);
  for (const path of svg.querySelectorAll("path")) {
    const fill = getComputedStyle(path).fill;
    const d = path.getAttribute("d");
    if (!d || !fill || fill === "none") continue;
    context.fillStyle = fill;
    context.fill(new Path2D(d));
  }
  context.restore();
}

const countRects = (range: Range) => [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);

/** Paints a text node line by line and records where each line sits. */
function paintText(context: CanvasRenderingContext2D, node: Text, style: CSSStyleDeclaration, origin: DOMRect, lines: PictureLine[]) {
  const text = node.textContent ?? "";
  if (!text.trim()) return;

  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ("letterSpacing" in context) context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  context.fillStyle = style.color;

  const range = document.createRange();
  let start = 0;
  // Start at the first glyph: a rendered space before it belongs to the line before.
  while (start < text.length && /\s/.test(text[start])) start++;
  while (start < text.length) {
    range.setStart(node, start);
    range.setEnd(node, text.length);
    if (countRects(range).length === 0) break;

    // The longest end that still fits on one line, by binary search.
    let low = start + 1;
    let high = text.length;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      range.setEnd(node, middle);
      if (countRects(range).length > 1) high = middle - 1;
      else low = middle;
    }
    range.setEnd(node, low);

    const rect = countRects(range)[0];
    const line = text.slice(start, low).trimEnd();
    if (rect && line) {
      const metrics = context.measureText(line);
      const leading = Math.max(0, rect.height - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      context.fillText(line, rect.left - origin.left, rect.top - origin.top + leading + metrics.fontBoundingBoxAscent);
      lines.push({
        text: line,
        x: round(rect.left - origin.left),
        y: round(rect.top - origin.top),
        width: round(rect.width),
        height: round(rect.height),
      });
    }

    start = low;
    while (start < text.length && /\s/.test(text[start])) start++;
  }
}

const BULLETS: Record<string, string> = { disc: "• ", circle: "◦ ", square: "▪ " };

/** List markers are not text nodes, so they get a pass of their own. */
function paintMarkers(context: CanvasRenderingContext2D, root: HTMLElement, origin: DOMRect) {
  for (const item of root.querySelectorAll("li")) {
    const style = getComputedStyle(item);
    if (style.display !== "list-item" || style.listStyleType === "none" || style.visibility === "hidden") continue;
    const marker = BULLETS[style.listStyleType] ?? `${[...(item.parentElement?.children ?? [])].indexOf(item) + 1}. `;

    // The first rendered line in the item, which the marker sits beside.
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    let rect: DOMRect | undefined;
    while (!rect && walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (!(node.textContent ?? "").trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      rect = [...range.getClientRects()].find((candidate) => candidate.width > 0 && candidate.height > 0);
    }
    if (!rect) continue;

    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.fillStyle = style.color;
    const metrics = context.measureText(marker);
    const leading = Math.max(0, rect.height - metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
    context.fillText(
      marker,
      rect.left - origin.left - metrics.width,
      rect.top - origin.top + leading + metrics.fontBoundingBoxAscent,
    );
  }
}

/** Draws the rendered content box onto a canvas, in document order. */
function paint(root: HTMLElement, display: Display): Picture {
  const { width, height } = referenceSize(display);
  const origin = root.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d")!;
  context.scale(scale, scale);
  const lines: PictureLine[] = [];

  (function walk(node: Node, style: CSSStyleDeclaration) {
    if (node.nodeType === Node.TEXT_NODE) {
      paintText(context, node as Text, style, origin, lines);
      return;
    }
    if (node instanceof SVGSVGElement) {
      if (getComputedStyle(node).display !== "none") paintSvg(context, node, origin);
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    const own = getComputedStyle(node);
    if (own.display === "none" || own.visibility === "hidden") return;
    paintBox(context, node, own, origin);
    if (node instanceof HTMLImageElement) paintImage(context, node, own, origin);
    for (const child of node.childNodes) walk(child, own);
  })(root, getComputedStyle(root));
  paintMarkers(context, root, origin);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, lines };
}

/**
 * Renders a screen's content out of sight at its reference size, turns it into
 * the screen's picture once fonts are ready, and then removes the render. The
 * live content later lands exactly on the picture, because both come from the
 * same layout.
 */
export function ScreenPicture({
  display,
  className,
  corner = 0,
  onReady,
  children,
}: {
  display: Display;
  className: string;
  /** Corner rounding as a share of the width, as in OnScreen. */
  corner?: number;
  onReady: (picture: Picture) => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (done) return;
    let cancelled = false;
    (async () => {
      // Laying the content out is what starts its fonts downloading; until then "ready" would not wait for them.
      box.current?.getBoundingClientRect();
      await document.fonts.ready;
      if (!box.current) return;
      // Pictures hold their images too, so those must have arrived.
      await Promise.all(
        [...box.current.querySelectorAll("img")].map((image) => (image.complete ? undefined : image.decode().catch(() => {}))),
      );
      if (cancelled || !box.current) return;
      ready.current(paint(box.current, display));
      setDone(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [done, display]);

  if (done) return null;
  const { width, height } = referenceSize(display);
  return createPortal(
    <div
      ref={box}
      aria-hidden
      inert
      style={{ position: "fixed", left: -2 * width, top: 0, width, height, borderRadius: width * corner }}
      className={`overflow-hidden ${className}`}
    >
      <div className="@container h-full">{children}</div>
    </div>,
    document.body,
  );
}
