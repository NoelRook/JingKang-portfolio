"use client";

import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Object3D,
  SRGBColorSpace,
  type InstancedMesh,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Box } from "./Box";
import { COLOURS } from "./dimensions";
import { useHighlight } from "./Interactive";

/** Width of an ordinary key, in metres. Other keys are multiples of it. */
const UNIT = 0.026;
const COLUMNS = 15;
const KEY_HEIGHT = 0.011;

/** Each row as label and width; a null label is a gap. */
const ROWS: [string | null, number][][] = [
  [["Esc", 1], [null, 1], ...keys("F1 F2 F3 F4"), [null, 0.5], ...keys("F5 F6 F7 F8"), [null, 0.5], ...keys("F9 F10 F11 F12")],
  [...keys("` 1 2 3 4 5 6 7 8 9 0 - ="), ["Back", 2]],
  [["Tab", 1.5], ...keys("Q W E R T Y U I O P [ ]"), ["\\", 1.5]],
  [["Caps", 1.75], ...keys("A S D F G H J K L ; '"), ["Enter", 2.25]],
  [["Shift", 2.25], ...keys("Z X C V B N M , . /"), ["Shift", 2.75]],
  [["Ctrl", 1.25], ["Win", 1.25], ["Alt", 1.25], ["", 6.25], ["Alt", 1.25], ["Fn", 1.25], ["Menu", 1.25], ["Ctrl", 1.25]],
];

function keys(labels: string): [string, number][] {
  return labels.split(" ").map((label) => [label, 1]);
}

/** The physical keys above, row by row, as browsers name them. */
const CODES = `
  Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12
  Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace
  Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash
  CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter
  ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight
  ControlLeft MetaLeft AltLeft Space AltRight MetaRight ContextMenu ControlRight
`
  .trim()
  .split(/\s+/);

/** Brighter than white, so that a pressed key glows whatever the room's lighting. */
const PRESSED = new Color("#ffb02e").multiplyScalar(5);
/** How long a key takes to fade once released, so that quick taps show. */
const FADE_SECONDS = 0.35;
const TRAVEL = 0.004;

const ACCENT = new Set(["Esc", "Enter"]);

const KEYS = ROWS.flatMap((row, rowIndex) => {
  let column = 0;
  return row.flatMap(([label, width]) => {
    const x = column + width / 2;
    column += width;
    if (label === null) return [];
    const colour = ACCENT.has(label) ? "#e08a3c" : width > 1 && label ? "#8d9299" : "#f4efe6";
    return [{ label, width, x, y: rowIndex + 0.5, colour }];
  });
});

/** All the letters in one picture, each where its key is. */
function drawLabels() {
  const scale = 72;
  const canvas = document.createElement("canvas");
  canvas.width = COLUMNS * scale;
  canvas.height = ROWS.length * scale;
  const context = canvas.getContext("2d")!;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#2c2a2e";
  for (const { label, x, y } of KEYS) {
    context.font = `bold ${label.length > 1 ? 20 : 32}px sans-serif`;
    context.fillText(label, x * scale, y * scale);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The top of a key at rest, with a hair's breadth so the letter is not hidden in it. */
const LABEL_Y = KEY_HEIGHT / 2 + 0.0001;

/** One small square per key, each showing its own part of the letters, so it can move with its key. */
function labelGeometry() {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  KEYS.forEach((key, i) => {
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = key.x + (dx * (key.width - 0.2)) / 2;
      const y = key.y + dy * 0.4;
      positions.push((x - COLUMNS / 2) * UNIT, LABEL_Y, (y - ROWS.length / 2) * UNIT);
      uvs.push(x / COLUMNS, 1 - y / ROWS.length);
    }
    const first = i * 4;
    indices.push(first, first + 2, first + 1, first + 1, first + 2, first + 3);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

const placed = new Object3D();
const colour = new Color();

/** Puts one key and its letter in place, pushed down and lit by the given strength. */
function placeKey(mesh: InstancedMesh, letters: BufferGeometry, index: number, strength: number) {
  const key = KEYS[index];
  placed.position.set((key.x - COLUMNS / 2) * UNIT, -strength * TRAVEL, (key.y - ROWS.length / 2) * UNIT);
  placed.scale.set(key.width - 0.12, 1, 0.88);
  placed.updateMatrix();
  mesh.setMatrixAt(index, placed.matrix);
  mesh.setColorAt(index, colour.set(key.colour).lerp(PRESSED, strength));
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const corners = letters.getAttribute("position");
  for (let corner = 0; corner < 4; corner++) corners.setY(index * 4 + corner, LABEL_Y - strength * TRAVEL);
  corners.needsUpdate = true;
}

/** A mechanical keyboard whose keys light up as the visitor types. */
export function Keyboard(props: ThreeElements["group"]) {
  const mesh = useRef<InstancedMesh>(null);
  const highlighted = useHighlight();
  const labels = useMemo(() => drawLabels(), []);
  const letters = useRef<BufferGeometry>(null);
  const lettering = useMemo(() => labelGeometry(), []);
  const keycap = useMemo(() => new RoundedBoxGeometry(UNIT, KEY_HEIGHT, UNIT, 2, 0.0025), []);
  const width = COLUMNS * UNIT;
  const depth = ROWS.length * UNIT;

  /** Keys held down, and how strongly each key is lit from 0 to 1. */
  const held = useRef(new Set<string>());
  const lit = useRef(new Map<number, number>());

  useLayoutEffect(() => {
    if (!mesh.current || !letters.current) return;
    for (let i = 0; i < KEYS.length; i++) placeKey(mesh.current, letters.current, i, 0);
    mesh.current.computeBoundingSphere();
  }, []);

  // Only watches: the keys keep doing whatever they normally do on the page.
  useEffect(() => {
    const keys = held.current;
    const press = (event: KeyboardEvent) => {
      const index = CODES.indexOf(event.code);
      if (index === -1) return;
      keys.add(event.code);
      lit.current.set(index, 1);
    };
    const release = (event: KeyboardEvent) => {
      // macOS never reports the release of keys held together with Command.
      if (event.code.startsWith("Meta")) keys.clear();
      keys.delete(event.code);
    };
    const releaseAll = () => keys.clear();
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", releaseAll);
    };
  }, []);

  useFrame(({ gl }, delta) => {
    if (!mesh.current || !letters.current || lit.current.size === 0) return;
    for (const [index, strength] of lit.current) {
      const next = held.current.has(CODES[index]) ? 1 : Math.max(0, strength - delta / FADE_SECONDS);
      placeKey(mesh.current, letters.current, index, next);
      if (next === 0) lit.current.delete(index);
      else lit.current.set(index, next);
    }
    // Exposed for the browser tests.
    gl.domElement.setAttribute("data-lit-keys", [...lit.current.keys()].map((index) => CODES[index]).join(" "));
  });

  return (
    // Tilted up at the back, like the real thing.
    <group {...props}>
      <group position={[0, 0.016, 0]} rotation={[0.07, 0, 0]}>
        <Box size={[width + 0.024, 0.018, depth + 0.024]} radius={0.006} colour={COLOURS.dark} />
        {/* Light shining up between the keys */}
        <mesh position={[0, 0.0096, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width, depth]} />
          <meshBasicMaterial color="#b8692a" />
        </mesh>
        <instancedMesh ref={mesh} args={[keycap, undefined, KEYS.length]} position={[0, 0.016, 0]} castShadow receiveShadow>
          <meshStandardMaterial roughness={0.6} emissive={highlighted ? COLOURS.highlight : "#000000"} />
        </instancedMesh>
        <mesh position={[0, 0.016, 0]}>
          <primitive ref={letters} object={lettering} attach="geometry" />
          <meshBasicMaterial map={labels} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      </group>
    </group>
  );
}
