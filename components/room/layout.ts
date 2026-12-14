import { MathUtils, Vector3 } from "three";
import { DESK_TOP, ROOM } from "./dimensions";

export type Point = [number, number, number];
export interface View {
  position: Point;
  target: Point;
}

/* Camera */

export const FOV = 40;
export const TARGET: Point = [0, 0.9, 0];
/** Closest zoom. Any nearer and the camera could end up inside the furniture. */
export const MIN_DISTANCE = 3;
/** Radius of an imaginary ball around the room that must stay on screen. */
const RADIUS = 2.5;
/** The camera starts this far right of centre, where the shelf, window and TV walls all show. */
const START_X = -0.6;
const START_POLAR = 0.95;

/** How far away the camera stands. Further on narrow screens, so the whole room still fits. */
export function cameraDistance(width: number, height: number) {
  const vertical = MathUtils.degToRad(FOV);
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * (width / height));
  return RADIUS / Math.sin(Math.min(vertical, horizontal) / 2);
}

/** The camera position at the start, or after turning by `turn` radians. */
export function cameraPosition(width: number, height: number, turn = 0) {
  const distance = cameraDistance(width, height);
  const azimuth = Math.asin(MathUtils.clamp(START_X / (distance * Math.sin(START_POLAR)), -1, 1));
  return new Vector3().setFromSphericalCoords(distance, START_POLAR, azimuth + turn).add(new Vector3(...TARGET));
}

/* Objects that open something */

export const DESK_Z = -1.42;

export const PC = { x: 0.25, y: DESK_TOP + 0.37, z: DESK_Z - 0.08 } as const;
export const TV = { x: -ROOM.width / 2 + 0.04, y: 1.15, z: -0.1 } as const;
export const PAPER = { x: -0.75, y: DESK_TOP, z: DESK_Z + 0.08 } as const;
export const PHONE = { x: -0.45, y: DESK_TOP, z: DESK_Z + 0.12 } as const;

/** A lit rectangle in the room that page content is laid over. */
export interface Display {
  centre: Point;
  /** The direction it faces. */
  facing: Point;
  width: number;
  height: number;
}

export const DISPLAYS = {
  pc: { centre: [PC.x, PC.y, PC.z], facing: [0, 0, 1], width: 0.76, height: 0.43 },
  tv: { centre: [TV.x + 0.03, TV.y, TV.z], facing: [1, 0, 0], width: 0.9, height: 0.5 },
} satisfies Record<string, Display>;

/** Objects the camera moves to. */
export type Screen = keyof typeof DISPLAYS | "phone";

/**
 * How far in front of a display to stop. All of it fits on a wide window. On a
 * narrow one that would leave it tiny, so its sides run off the edges instead.
 */
function displayDistance(display: Display, width: number, height: number) {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const whole = Math.max(display.height, display.width / (width / height)) / slope / 0.8;
  const tall = display.height / slope / 0.7;
  return Math.min(whole, tall);
}

export function viewOf(screen: Screen, width: number, height: number): View {
  if (screen === "phone") {
    return { position: [PHONE.x, 1.35, -0.95], target: [PHONE.x, PHONE.y, PHONE.z] };
  }
  const display: Display = DISPLAYS[screen];
  const distance = displayDistance(display, width, height);
  const position = display.centre.map((value, i) => value + display.facing[i] * distance) as Point;
  return { position, target: display.centre };
}

/** The part of the window, in pixels, that a display covers once the camera has arrived. */
export function displayArea(display: Display, width: number, height: number) {
  const slope = 2 * Math.tan(MathUtils.degToRad(FOV) / 2);
  const scale = height / (slope * displayDistance(display, width, height));
  const shownWidth = Math.min(width, display.width * scale);
  const shownHeight = display.height * scale;
  return {
    left: (width - shownWidth) / 2,
    top: (height - shownHeight) / 2,
    width: shownWidth,
    height: shownHeight,
  };
}
/* Project shelf */

export const SHELF = { depth: 0.34, length: 2, height: 2.1, centreZ: -0.05 } as const;
/** Height of the top of each board. */
export const BOARDS = [0.12, 0.6, 1.08, 1.56] as const;
/** Boards in the order they fill up, starting at eye level. */
const FILL_ORDER = [1.08, 1.56, 0.6, 0.12] as const;

const BAY_WIDTH = SHELF.length / 2 - 0.04;
const BAYS = FILL_ORDER.flatMap((y) => [-SHELF.length / 4, SHELF.length / 4].map((z) => ({ y, z })));
const COVER_RATIO = 630 / 1200;

/**
 * Where each project stands, as height and position along the shelf, and which
 * places are left for decoration. Items shrink once there are more than 16.
 */
export function arrangeShelf(count: number) {
  const perBay = Math.max(2, Math.ceil(count / BAYS.length));
  const step = BAY_WIDTH / perBay;
  const width = Math.min(0.42, step * 0.9);

  const places = BAYS.flatMap(({ y, z }) =>
    Array.from({ length: perBay }, (_, i) => ({ y, z: z - BAY_WIDTH / 2 + step * (i + 0.5) })),
  );

  return {
    size: { width, height: width * COVER_RATIO },
    items: places.slice(0, count),
    // Beyond 16 projects the places are too narrow for decoration.
    free: perBay === 2 ? places.slice(count) : [],
  };
}
