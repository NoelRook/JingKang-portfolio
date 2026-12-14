"use client";

import { Suspense } from "react";
import { Box } from "./Box";
import { COLOURS, DESK_TOP } from "./dimensions";
import { DropIn } from "./DropIn";
import { HitArea, Interactive } from "./Interactive";
import { DESK_Z, DISPLAYS, PAPER, PC, PHONE, type Screen } from "./layout";
import { Keyboard } from "./Keyboard";
import { Model } from "./Model";
import { OfficeChair } from "./OfficeChair";

function Flat({ x, y, width, height, colour }: { x: number; y: number; width: number; height: number; colour: string }) {
  return (
    <mesh position={[x, y, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial color={colour} toneMapped={false} />
    </mesh>
  );
}

/** The monitor. Its picture matches the desktop that opens on it. */
function Monitor() {
  const { width, height } = DISPLAYS.pc;
  return (
    <group position={[PC.x, 0, PC.z]}>
      <Box position={[0, DESK_TOP + 0.016, -0.03]} size={[0.26, 0.012, 0.17]} colour={COLOURS.dark} />
      <Box position={[0, DESK_TOP + 0.14, -0.06]} size={[0.05, 0.26, 0.025]} colour={COLOURS.dark} />
      <Box position={[0, PC.y, -0.021]} size={[width + 0.03, height + 0.03, 0.04]} radius={0.01} colour={COLOURS.dark} />
      <group position={[0, PC.y, 0]}>
        <Flat x={0} y={0} width={width} height={height} colour="#4a5f52" />
        <group position={[0, 0, 0.0005]}>
          <Flat x={0} y={-height / 2 + 0.018} width={width} height={0.036} colour="#2c3a32" />
          {["#ffc94d", "#f0b24a", "#a9b4bf", "#e6dff0", "#f4efe6"].map((colour, i) => (
            <Flat key={i} x={-0.335} y={0.17 - i * 0.065} width={0.034} height={0.034} colour={colour} />
          ))}
          <Flat x={0.045} y={0.018} width={0.64} height={0.36} colour="#f7f0e3" />
        </group>
        <group position={[0, 0, 0.001]}>
          <Flat x={0.045} y={0.181} width={0.64} height={0.034} colour="#fffaf0" />
          {[0.36, 0.5, 0.44, 0.28].map((length, i) => (
            <Flat key={i} x={-0.25 + length / 2} y={0.13 - i * 0.032} width={length} height={0.009} colour="#b9a48c" />
          ))}
        </group>
      </group>
    </group>
  );
}

function Computer({ onOpen }: { onOpen: () => void }) {
  return (
    <Interactive id="pc" name="About me" label={[PC.x, PC.y + 0.3, PC.z]} onOpen={onOpen}>
      <DropIn name="monitors" delay={0.5}>
        <Monitor />
      </DropIn>
      <DropIn name="keyboard" delay={0.56}>
        {/* Desk mat */}
        <Box position={[PC.x + 0.06, DESK_TOP + 0.003, DESK_Z + 0.145]} size={[0.68, 0.005, 0.23]} colour="#4a5568" />
        <Keyboard position={[PC.x, DESK_TOP + 0.005, DESK_Z + 0.14]} />
        <group position={[PC.x + 0.3, DESK_TOP + 0.02, DESK_Z + 0.15]}>
          <Box size={[0.06, 0.03, 0.1]} radius={0.013} colour={COLOURS.dark} />
          <Box position={[0, 0.014, -0.028]} size={[0.009, 0.008, 0.02]} colour="#e08a3c" />
        </group>
      </DropIn>      <DropIn name="computer" delay={0.62}>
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
    </Interactive>
  );
}

/** A sheet on the desk that opens the resume. */
function Paper({ onOpen }: { onOpen: () => void }) {
  return (
    <DropIn name="paper" delay={0.74}>
      <group position={[PAPER.x, PAPER.y, PAPER.z]} rotation={[0, 0.15, 0]}>
        <Interactive id="paper" name="Resume" label={[0, 0.18, 0]} onOpen={onOpen}>
          <Box position={[0, 0.005, 0]} size={[0.22, 0.008, 0.3]} colour={COLOURS.frame} />
          {[-0.09, -0.04, 0, 0.04, 0.08].map((z) => (
            <Box key={z} position={[0, 0.011, z]} size={[0.15, 0.003, 0.014]} colour={COLOURS.ink} />
          ))}
          <HitArea position={[0, 0.03, 0]} size={[0.26, 0.06, 0.34]} />
        </Interactive>
      </group>
    </DropIn>
  );
}

/** A phone on the desk that shows the contact links. */
function Phone({ onOpen }: { onOpen: () => void }) {
  return (
    <DropIn name="phone" delay={0.82}>
      <group position={[PHONE.x, PHONE.y, PHONE.z]} rotation={[0, -0.25, 0]}>
        <Interactive id="phone" name="Contact" label={[0, 0.18, 0]} onOpen={onOpen}>
          <Box position={[0, 0.008, 0]} size={[0.085, 0.014, 0.17]} colour={COLOURS.dark} />
          <Box position={[0, 0.017, 0]} size={[0.07, 0.003, 0.145]} colour={COLOURS.screen} glow="#2f6ea5" />
          <HitArea position={[0, 0.04, 0]} size={[0.18, 0.08, 0.26]} />
        </Interactive>
      </group>
    </DropIn>
  );
}

export function DeskArea({ onOpen, onResume }: { onOpen: (screen: Screen) => void; onResume: () => void }) {
  return (
    <>
      <Suspense fallback={null}>
        <DropIn name="desk" delay={0.1}>
          <Model name="table_medium_long" position={[0, 0, DESK_Z]} scale={[1.06, DESK_TOP, 0.28]} />
          <Model name="cabinet_medium" position={[-1.05, 0, DESK_Z]} scale={[0.46, 0.62, 0.48]} />
        </DropIn>
        <DropIn name="lamp" delay={0.9}>
          <Model name="lamp_table" position={[-1.2, DESK_TOP, DESK_Z - 0.04]} scale={0.42} />
        </DropIn>
      </Suspense>
      <Computer onOpen={() => onOpen("pc")} />
      <Paper onOpen={onResume} />
      <Phone onOpen={() => onOpen("phone")} />
      {/* Sitting down brings you to the monitor. */}
      <Interactive id="chair" name="Sit at the desk" label={[0.88, 1.45, -0.45]} onOpen={() => onOpen("pc")}>
        <DropIn name="chair" delay={0.3}>
          <OfficeChair position={[0.74, 0, -0.68]} rotation={[0, 0.5, 0]} />
        </DropIn>
      </Interactive>
    </>
  );
}
