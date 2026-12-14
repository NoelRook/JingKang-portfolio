"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { CanvasTexture, Color, Object3D, SRGBColorSpace, type InstancedMesh } from "three";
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

/** All the letters as one picture laid over the keys. */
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

/** A mechanical keyboard with every key in place. */
export function Keyboard(props: ThreeElements["group"]) {
  const mesh = useRef<InstancedMesh>(null);
  const highlighted = useHighlight();
  const labels = useMemo(() => drawLabels(), []);
  const keycap = useMemo(() => new RoundedBoxGeometry(UNIT, KEY_HEIGHT, UNIT, 2, 0.0025), []);
  const width = COLUMNS * UNIT;
  const depth = ROWS.length * UNIT;

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const placed = new Object3D();
    KEYS.forEach((key, i) => {
      placed.position.set(key.x * UNIT - width / 2, 0, key.y * UNIT - depth / 2);
      placed.scale.set(key.width - 0.12, 1, 0.88);
      placed.updateMatrix();
      mesh.current!.setMatrixAt(i, placed.matrix);
      mesh.current!.setColorAt(i, new Color(key.colour));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [width, depth]);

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
        <mesh position={[0, 0.016 + KEY_HEIGHT / 2 + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width, depth]} />
          <meshBasicMaterial map={labels} transparent depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
