"use client";

import { Canvas } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { CameraRig } from "./CameraRig";
import type { RoomContent } from "./content";
import { DeskArea } from "./DeskArea";
import { COLOURS } from "./dimensions";
import { DoorWallItems } from "./DoorWallItems";
import { InteractionArea } from "./Interactive";
import { FOV, type Screen } from "./layout";
import { Lighting } from "./Lighting";
import { MockDesktop } from "./MockDesktop";
import { CloseButton, Panel } from "./Panel";
import { ProjectShelf } from "./ProjectShelf";
import { Door, FairyLights, Floor } from "./Shell";
import { useSingaporeDaytime } from "./singapore";
import { TvScreen } from "./TvScreen";
import { Purifier, TvWallItems } from "./TvSide";
import { Wall } from "./Wall";
import { Window } from "./Window";

export default function Room({ content }: { content: RoomContent }) {
  const router = useRouter();
  const daytime = useSingaporeDaytime();
  /** What the visitor selected. Its panel opens once the camera gets there. */
  const [screen, setScreen] = useState<Screen | null>(null);
  const [arrived, setArrived] = useState(false);
  const [pointing, setPointing] = useState(false);

  const arrive = useCallback(() => setArrived(true), []);
  const open = arrived ? screen : null;

  const close = useCallback(() => {
    setArrived(false);
    setScreen(null);
  }, []);

  return (
    <div data-testid="cozy-room" data-sky={daytime ? "day" : "night"} className={`fixed inset-0 ${pointing ? "cursor-pointer" : "cursor-grab"}`}>
      <h1 className="sr-only">{content.title}</h1>
      <Canvas camera={{ fov: FOV }} dpr={[1, 2]} shadows="percentage">
        <color attach="background" args={[COLOURS.background]} />
        <Lighting daytime={daytime} />
        <InteractionArea enabled={screen === null} onActiveChange={setPointing}>
          <Floor />
          <Wall side="window">
            <Window daytime={daytime} />
            <FairyLights />
          </Wall>
          <Wall side="door">
            <Door />
            <DoorWallItems />
          </Wall>
          <Wall side="tv">
            <TvWallItems onOpen={() => setScreen("tv")} />
          </Wall>
          <Wall side="shelf">
            <ProjectShelf projects={content.projects} onOpen={(slug) => router.push(`/projects/${slug}`)} />
          </Wall>
          <DeskArea onOpen={setScreen} onResume={() => window.open(content.resume, "_blank", "noopener")} />
          <Purifier />
        </InteractionArea>
        <CameraRig screen={screen} onArrive={arrive} />
      </Canvas>

      {open === "pc" && <MockDesktop content={content} onClose={close} />}
      {open === "tv" && <TvScreen onClose={close}>{content.skills}</TvScreen>}      {open === "phone" && (
        <Panel title="Contact" className="max-w-xs rounded-[2rem] border-8 border-[#3d3a3f] bg-cream p-6" onClose={close}>
          <h2 className="mb-4 text-2xl font-bold">Contact</h2>
          {content.contact}
          <CloseButton label="Close" className="mt-6" />
        </Panel>
      )}
    </div>
  );
}
