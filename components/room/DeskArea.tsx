"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, MathUtils, Mesh, SRGBColorSpace, type Group, type MeshStandardMaterial, type Texture } from "three";
import { Box } from "./Box";
import { DeskLamp } from "./DeskLamp";
import { COLOURS, DESK_TOP } from "./dimensions";
import { DropIn } from "./DropIn";
import { HitArea, Interactive } from "./Interactive";
import { DESK_Z, DISPLAYS, PAPER, PC, PHONE, type Screen } from "./layout";
import { Keyboard } from "./Keyboard";
import { Model } from "./Model";
import { drawPhone } from "./phone";
import { OfficeChair } from "./OfficeChair";
import { useReducedMotion } from "./useReducedMotion";

/** The monitor, always showing the desktop that opens on it. */
function Monitor({ picture }: { picture: Texture | null }) {
  const { width, height } = DISPLAYS.pc;
  return (
    <group position={[PC.x, 0, PC.z]}>
      <Box position={[0, DESK_TOP + 0.016, -0.03]} size={[0.26, 0.012, 0.17]} colour={COLOURS.dark} />
      <Box position={[0, DESK_TOP + 0.14, -0.06]} size={[0.05, 0.26, 0.025]} colour={COLOURS.dark} />
      <Box position={[0, PC.y, -0.021]} size={[width + 0.03, height + 0.03, 0.04]} radius={0.01} colour={COLOURS.dark} />
      <mesh position={[0, PC.y, 0]}>
        <planeGeometry args={[width, height]} />
        {picture ? (
          <meshBasicMaterial key="picture" map={picture} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="loading" color="#4a5f52" toneMapped={false} />
        )}
      </mesh>
    </group>
  );
}
/** The desk and the things on it that only lead to the chair. */
function DeskItems() {
  return (
    <>
      <Suspense fallback={null}>
        <DropIn name="desk" delay={0.1}>
          <Model name="table_medium_long" position={[0, 0, DESK_Z]} scale={[1.06, DESK_TOP, 0.28]} />
          <Model name="cabinet_medium" position={[-1.05, 0, DESK_Z]} scale={[0.46, 0.62, 0.48]} />
        </DropIn>
        <DropIn name="lamp" delay={0.9}>
          <DeskLamp />
        </DropIn>
      </Suspense>
      <DropIn name="keyboard" delay={0.56}>
        {/* Desk mat */}
        <Box position={[PC.x + 0.06, DESK_TOP + 0.003, DESK_Z + 0.145]} size={[0.68, 0.005, 0.23]} colour="#4a5568" />
        <Keyboard position={[PC.x, DESK_TOP + 0.005, DESK_Z + 0.14]} />
        {/* Arrives on its own, so a slow download never holds back the keyboard. */}
        <Suspense fallback={null}>
          <ComputerMouse />
        </Suspense>
        {/* Easier to hit than the model, and the same size as the mouse it replaced. */}
        <HitArea position={[MOUSE.x, MAT_TOP + 0.015, MOUSE.z]} size={[0.06, 0.03, 0.1]} />
      </DropIn>
      <DropIn name="computer" delay={0.62}>
        <group position={[1.0, DESK_TOP, DESK_Z]}>
          <Box position={[0, 0.23, 0]} size={[0.24, 0.46, 0.42]} colour={COLOURS.dark} />
          {/* Lit fans, facing into the room. */}
          {[0.12, 0.25, 0.38].map((y) => (
            <mesh key={y} position={[0, y, 0.213]}>
              <ringGeometry args={[0.035, 0.055, 24]} />
              <meshBasicMaterial color={COLOURS.blue} />
            </mesh>
          ))}
        </group>
      </DropIn>
    </>
  );
}
const HEADING = { width: 0.17, height: 0.05 } as const;

/** "Resume" in the heading typeface, drawn once its font has arrived so the word matches the rest of the site. */
function useHeadingTexture(word: string) {
  const [texture, setTexture] = useState<CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    let made: CanvasTexture | undefined;
    (async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "serif";
      const font = `800 215px ${family}`;
      await document.fonts.load(font).catch(() => {});
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = Math.round((canvas.width * HEADING.height) / HEADING.width);
      const context = canvas.getContext("2d")!;
      context.font = font;
      // Darker than the bars, so the word stands out at a glance.
      context.fillStyle = "#2a1d14";
      context.textBaseline = "middle";
      context.fillText(word, 0, canvas.height / 2);
      made = new CanvasTexture(canvas);
      made.colorSpace = SRGBColorSpace;
      made.anisotropy = 8;
      setTexture(made);
    })();
    return () => {
      cancelled = true;
      made?.dispose();
    };
  }, [word]);

  return texture;
}

/** A sheet on the desk that opens the resume, headed so that it says what it is. */
function Paper({ onOpen }: { onOpen: () => void }) {
  const heading = useHeadingTexture("Resume");

  return (
    <DropIn name="paper" delay={0.74}>
      <group position={[PAPER.x, PAPER.y, PAPER.z]} rotation={[0, 0.1, 0]}>
        <Interactive id="paper" name="Resume" label={[0, 0.18, 0]} onOpen={onOpen}>
          <Box position={[0, 0.005, 0]} size={[0.22, 0.008, 0.3]} colour={COLOURS.frame} />
          {/* Lying flat with its top away from the chair, so it reads the right way up from there. */}
          {heading && (
            <mesh name="resume-heading" position={[-0.075 + HEADING.width / 2, 0.0095, -0.093]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[HEADING.width, HEADING.height]} />
              <meshBasicMaterial map={heading} transparent toneMapped={false} />
            </mesh>
          )}
          {[-0.04, 0, 0.04, 0.08].map((z) => (
            <Box key={z} position={[0, 0.011, z]} size={[0.15, 0.003, 0.014]} colour={COLOURS.ink} />
          ))}
          <HitArea position={[0, 0.03, 0]} size={[0.26, 0.06, 0.34]} />
        </Interactive>
      </group>
    </DropIn>
  );
}

/** Where the mouse sits on the desk mat, and its size: about 10 centimetres long. */
const MOUSE = { x: PC.x + 0.3, z: DESK_Z + 0.15, length: 0.1 } as const;
/** The file's mouse runs 2 units along x and sits 0.32 below its centre. */
const MOUSE_FILE = { length: 2, bottom: 0.322 } as const;
/** The top of the desk mat, which the mouse rests on. */
const MAT_TOP = DESK_TOP + 0.0055;

/** A computer mouse beside the keyboard, pointing away from the chair. See ASSETS.md for its author. */
function ComputerMouse() {
  const { scene } = useGLTF("/models/computer-mouse.glb", false);
  const mouse = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      const material = (part.material as MeshStandardMaterial).clone();
      // As supplied it is as glossy as a mirror, which catches every light in the room.
      material.roughness = 0.45;
      part.material = material;
      part.castShadow = true;
      part.receiveShadow = true;
    });
    return copy;
  }, [scene]);

  const scale = MOUSE.length / MOUSE_FILE.length;
  return (
    <group position={[MOUSE.x, MAT_TOP + MOUSE_FILE.bottom * scale, MOUSE.z]} rotation={[0, -Math.PI / 2, 0]} scale={scale}>
      <primitive object={mouse} />
    </group>
  );
}

/** The stand the phone leans on. See ASSETS.md for its author. */
function PhoneStand() {
  const { scene } = useGLTF("/models/phone-stand.glb", false);
  const stand = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((part) => {
      part.castShadow = true;
      part.receiveShadow = true;
    });
    return copy;
  }, [scene]);

  return (
    // The file faces sideways and is a third larger than life, so it turns round and shrinks.
    <group position={[0, DESK_TOP + 0.002, 0.047]} rotation={[0, -Math.PI / 2, 0]} scale={0.45}>
      <primitive object={stand} />
    </group>
  );
}

/** A phone on the desk that shows the contact links. */
function Phone({ onOpen }: { onOpen: () => void }) {
  const { width, height } = DISPLAYS.phone;
  const picture = useMemo(() => drawPhone(), []);
  return (
    <DropIn name="phone" delay={0.82}>
      <group position={[PHONE.x, 0, PHONE.z]} rotation={[0, PHONE.turn, 0]}>
        <Interactive id="phone" name="Contact" label={[0, PHONE.y + 0.15, 0]} onOpen={onOpen}>
          <Suspense fallback={null}>
            <PhoneStand />
          </Suspense>
          <group position={[0, PHONE.y, 0]} rotation={[PHONE.tilt, 0, 0]}>
            <Box size={[width + 0.01, PHONE.thickness, height + 0.01]} radius={0.006} colour={COLOURS.dark} />
            <mesh position={[0, PHONE.thickness / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[width, height]} />
              <meshBasicMaterial map={picture} transparent toneMapped={false} />
            </mesh>
            <HitArea size={[0.15, 0.04, 0.21]} />
          </group>
        </Interactive>
      </group>
    </DropIn>
  );
}
/** The chair, which rolls out of the way while the shelf is in view. */
function Chair({ aside }: { aside: boolean }) {
  const chair = useRef<Group>(null);
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (!chair.current) return;
    const [x, z] = aside ? [-1.15, 1.25] : [0.74, -0.68];
    const { position } = chair.current;
    const step = Math.min(delta, 0.05);
    position.x = reducedMotion ? x : MathUtils.damp(position.x, x, 5, step);
    position.z = reducedMotion ? z : MathUtils.damp(position.z, z, 5, step);
  });

  return (
    <group ref={chair} position={[0.74, 0, -0.68]}>
      <OfficeChair rotation={[0, 0.5, 0]} />
    </group>
  );
}

/**
 * From the room, everything here leads to the chair first, except the monitor.
 * Once seated, the paper and phone open.
 */
export function DeskArea({
  monitor,
  seated,
  chairAside,
  onOpen,
  onResume,
}: {
  monitor: Texture | null;
  seated: boolean;
  chairAside: boolean;
  onOpen: (screen: Screen) => void;
  onResume: () => void;
}) {
  const sit = () => onOpen("desk");

  return (
    <>
      <Interactive
        id="desk"
        name="Sit at the desk"
        label={[PC.x, DESK_TOP + 0.2, DESK_Z + 0.25]}
        disabled={seated}
        onOpen={sit}
      >
        <DeskItems />
      </Interactive>
      <Interactive id="pc" name="About me" label={[PC.x, PC.y + 0.3, PC.z]} onOpen={() => onOpen("pc")}>
        <DropIn name="monitors" delay={0.5}>
          <Monitor picture={monitor} />
        </DropIn>
      </Interactive>
      <Paper onOpen={seated ? onResume : sit} />
      <Phone onOpen={seated ? () => onOpen("phone") : sit} />
      <Interactive id="chair" name="Sit at the desk" label={[0.88, 1.45, -0.45]} disabled={seated} onOpen={sit}>
        <DropIn name="chair" delay={0.3}>
          <Chair aside={chairAside} />
        </DropIn>
      </Interactive>
    </>
  );
}