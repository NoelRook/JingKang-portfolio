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
import { StandUp } from "./OnScreen";
import { PhoneScreen } from "./PhoneScreen";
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
  /** Where the visitor has gone, latest last, so that leaving steps back one place. */
  const [path, setPath] = useState<Screen[]>([]);
  const screen = path.at(-1) ?? null;
  /** Content opens once the camera gets there. */
  const [arrived, setArrived] = useState(false);
  const [pointing, setPointing] = useState(false);

  const arrive = useCallback(() => setArrived(true), []);
  const open = arrived ? screen : null;

  function go(next: Screen) {
    if (next === screen) return;
    setArrived(false);
    setPath([...path, next]);
  }

  const close = useCallback(() => {
    setArrived(false);
    setPath((current) => current.slice(0, -1));
  }, []);

  return (
    <div data-testid="cozy-room" data-sky={daytime ? "day" : "night"} className={`fixed inset-0 ${pointing ? "cursor-pointer" : "cursor-grab"}`}>
      <h1 className="sr-only">{content.title}</h1>
      <Canvas camera={{ fov: FOV }} dpr={[1, 2]} shadows="percentage">
        <color attach="background" args={[COLOURS.background]} />
        <Lighting daytime={daytime} />
        <InteractionArea enabled={screen === null || open === "desk"} onActiveChange={setPointing}>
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
            <TvWallItems onOpen={() => go("tv")} />
          </Wall>
          <Wall side="shelf">
            <ProjectShelf projects={content.projects} onOpen={(slug) => router.push(`/projects/${slug}`)} />
          </Wall>
          <DeskArea
            about={content.aboutText}
            seated={screen === "desk"}
            onOpen={go}
            onResume={() => window.open(content.resume, "_blank", "noopener")}
          />
          <Purifier />
        </InteractionArea>
        <CameraRig screen={screen} onArrive={arrive} />
      </Canvas>

      {open === "desk" && <StandUp onClose={close} />}
      {open === "pc" && (
        <MockDesktop
          content={content}
          leaveLabel={path.length > 1 ? "Back to the desk" : "Back to the room"}
          onClose={close}
        />
      )}
      {open === "tv" && <TvScreen onClose={close}>{content.skills}</TvScreen>}      {open === "phone" && <PhoneScreen links={content.links} onClose={close} />}
    </div>
  );
}
