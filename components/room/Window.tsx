"use client";

import { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { Box } from "./Box";
import { ROOM } from "./dimensions";

/** Centred on the wall and, like the real one, nearly as wide. */
const WIDTH = 2.8;
const BOTTOM = 0.98;
const TOP = 2.2;
const HEIGHT = TOP - BOTTOM;

const SLAT = "#c4b9ab";
const TAPE = "#80766b";
const BAR = "#5e564e";

const SLATS = 19;
const SLAT_GAP = (HEIGHT - 0.06) / SLATS;

/** A repeatable stand-in for random numbers, so the view is the same on every visit. */
function scatter(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

/** An invented skyline by day or night. Deliberately not the real view. */
function drawView(daytime: boolean) {
  const width = 1024;
  const height = 448;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;

  const sky = context.createLinearGradient(0, 0, 0, height);
  if (daytime) {
    sky.addColorStop(0, "#4fa8e8");
    sky.addColorStop(1, "#d3eefc");
  } else {
    sky.addColorStop(0, "#0a1230");
    sky.addColorStop(1, "#2d3766");
  }
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const circle = (x: number, y: number, radius: number) => {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };

  if (daytime) {
    context.fillStyle = "#fff3b8";
    circle(800, 90, 40);
    context.fillStyle = "#ffffff";
    for (const [x, y, size] of [[170, 110, 34], [480, 70, 26], [640, 170, 30], [940, 200, 28]]) {
      circle(x - size, y + size * 0.25, size * 0.7);
      circle(x, y, size);
      circle(x + size, y + size * 0.2, size * 0.75);
    }
  } else {
    context.fillStyle = "#ffffff";
    for (let i = 0; i < 90; i++) circle(scatter(i) * width, scatter(i + 200) * 280, 1 + scatter(i + 400) * 1.8);
    context.fillStyle = "#fdf3d0";
    circle(800, 90, 38);
    // A bite out of the moon makes it a crescent.
    context.fillStyle = "#101a3c";
    circle(783, 80, 33);
  }

  for (let i = 0, x = -10; x < width; i++) {
    const blockWidth = 70 + scatter(i + 11) * 60;
    const top = height - 90 - scatter(i + 31) * 130;
    context.fillStyle = daytime ? ["#9db8c9", "#b4c8d3", "#c9c3b8"][i % 3] : ["#161d3d", "#1b2447", "#121834"][i % 3];
    context.fillRect(x, top, blockWidth, height - top);
    for (let row = top + 14; row < height; row += 20) {
      for (let column = x + 10; column < x + blockWidth - 12; column += 18) {
        const lit = scatter(row * 3.7 + column) > 0.55;
        context.fillStyle = daytime ? "#7f9dae" : lit ? "#ffcf7a" : "#232c52";
        context.fillRect(column, row, 9, 11);
      }
    }
    x += blockWidth + 6;
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The window, with wooden venetian blinds tilted open so the view shows through. */
export function Window({ daytime }: { daytime: boolean }) {
  const view = useMemo(() => drawView(daytime), [daytime]);

  return (
    <group position={[0, (TOP + BOTTOM) / 2, -ROOM.depth / 2]}>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshBasicMaterial map={view} toneMapped={false} />
      </mesh>

      {/* Window frame and bars */}
      {[-WIDTH / 2, -WIDTH / 6, WIDTH / 6, WIDTH / 2].map((x) => (
        <Box key={x} position={[x, 0, 0.012]} size={[0.045, HEIGHT + 0.04, 0.024]} colour={BAR} castShadow={false} />
      ))}
      {[-HEIGHT / 2, HEIGHT * 0.22, HEIGHT / 2].map((y) => (
        <Box key={y} position={[0, y, 0.012]} size={[WIDTH + 0.04, 0.04, 0.024]} colour={BAR} castShadow={false} />
      ))}

      {/* Slats, raised on the room side to look down through */}
      {Array.from({ length: SLATS }, (_, i) => (
        <mesh key={i} position={[0, HEIGHT / 2 - 0.05 - i * SLAT_GAP, 0.052]} rotation={[-0.45, 0, 0]} receiveShadow>
          <boxGeometry args={[WIDTH + 0.04, 0.005, 0.044]} />
          <meshStandardMaterial color={SLAT} roughness={0.8} />
        </mesh>
      ))}
      {/* Fabric tapes */}
      {[-0.46, -0.23, 0, 0.23, 0.46].map((x) => (
        <Box
          key={x}
          position={[x * WIDTH, -0.01, 0.077]}
          size={[0.04, HEIGHT - 0.02, 0.004]}
          colour={TAPE}
          castShadow={false}
        />
      ))}
      {/* Valance above, rail and sill below */}
      <Box position={[0, HEIGHT / 2 + 0.02, 0.05]} size={[WIDTH + 0.1, 0.1, 0.085]} colour={SLAT} />
      <Box position={[0, -HEIGHT / 2 + 0.025, 0.052]} size={[WIDTH + 0.04, 0.03, 0.05]} colour={SLAT} />
      <Box position={[0, -HEIGHT / 2 - 0.035, 0.045]} size={[WIDTH + 0.14, 0.03, 0.09]} colour="#fffaf0" />
      {/* Pull cord */}
      <Box position={[-WIDTH / 2 + 0.06, -0.05, 0.09]} size={[0.006, 0.8, 0.006]} colour="#fffaf0" />
      <Box position={[-WIDTH / 2 + 0.06, -0.47, 0.09]} size={[0.018, 0.05, 0.018]} colour={TAPE} />
    </group>
  );
}
