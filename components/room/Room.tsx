"use client";

import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import type { EggId } from "@/lib/content";
import { CameraRig } from "./CameraRig";
import type { RoomContent } from "./content";
import { DeskArea } from "./DeskArea";
import { COLOURS } from "./dimensions";
import { DoorWallItems } from "./DoorWallItems";
import { EggPopup, type Found } from "./EggPopup";
import { HiddenItems } from "./HiddenItems";
import { InteractionArea } from "./Interactive";
import { FOV, projectIndex, type Screen } from "./layout";
import { Lighting } from "./Lighting";
import { MockDesktop } from "./MockDesktop";
import { MuteButton } from "./MuteButton";
import { StandUp } from "./OnScreen";
import { PhoneScreen } from "./PhoneScreen";
import { ProjectPopup } from "./ProjectPopup";
import { ProjectShelf } from "./ProjectShelf";
import { Door, FairyLights, Floor } from "./Shell";
import { useSingaporeDaytime } from "./singapore";
import { play } from "./sound";
import { TvScreen } from "./TvScreen";
import { Purifier, TvWallItems } from "./TvSide";
import { Wall } from "./Wall";
import { Window } from "./Window";

export default function Room({ content }: { content: RoomContent }) {
  const daytime = useSingaporeDaytime();
  /** Where the visitor has gone, latest last, so that leaving steps back one place. */
  const [path, setPath] = useState<Screen[]>([]);
  const screen = path.at(-1) ?? null;
  /** Content opens once the camera gets there. */
  const [arrived, setArrived] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [found, setFound] = useState<Found | null>(null);

  const open = arrived ? screen : null;
  const project = projectIndex(screen);

  function go(next: Screen) {
    if (next === screen) return;
    play("open");
    setArrived(false);
    // The desk and the shelf are always one step from the room.
    setPath(next === "desk" || next === "shelf" ? [next] : [...path, next]);
  }

  function close() {
    setArrived(false);
    setPath((current) => current.slice(0, -1));
  }

  function find(id: EggId) {
    // The count makes finding the same item again start its note afresh.
    setFound((previous) => ({ text: content.eggs[id], count: (previous?.count ?? 0) + 1 }));
  }

  return (
    <div data-testid="cozy-room" data-sky={daytime ? "day" : "night"} className={`fixed inset-0 ${pointing ? "cursor-pointer" : "cursor-grab"}`}>
      <h1 className="sr-only">{content.title}</h1>
      <Canvas camera={{ fov: FOV }} dpr={[1, 2]} shadows="percentage">
        <color attach="background" args={[COLOURS.background]} />
        <Lighting daytime={daytime} />
        <InteractionArea enabled={screen === null || open === "desk" || open === "shelf"} onActiveChange={setPointing}>
          <Floor />
          <Wall side="window">
            <Window daytime={daytime} />
            <FairyLights />
          </Wall>
          <Wall side="door">
            <Door />
            <DoorWallItems />
            <HiddenItems wall="door" onFound={find} />
          </Wall>
          <Wall side="tv">
            <TvWallItems onOpen={() => go("tv")} />
            <HiddenItems wall="tv" onFound={find} />
          </Wall>
          <Wall side="shelf">
            <ProjectShelf
              projects={content.projects}
              browsing={screen === "shelf"}
              onBrowse={() => go("shelf")}
              onOpen={(index) => go(`project-${index}`)}
            />
          </Wall>
          <DeskArea
            about={content.aboutText}
            seated={screen === "desk"}
            chairAside={screen === "shelf" || project !== null}
            onOpen={go}
            onResume={() => {
              play("open");
              window.open(content.resume, "_blank", "noopener");
            }}
          />
          <Purifier />
          <HiddenItems onFound={find} />
        </InteractionArea>
        <CameraRig screen={screen} projectCount={content.projects.length} onArrive={() => setArrived(true)} />
      </Canvas>

      <MuteButton />
      <EggPopup found={found} onChange={setFound} />
      {(open === "desk" || open === "shelf") && <StandUp onClose={close} />}
      {open === "pc" && (
        <MockDesktop
          content={content}
          leaveLabel={path.at(-2) === "desk" ? "Back to the desk" : "Back to the room"}
          onProject={(index) => go(`project-${index}`)}
          onClose={close}
        />
      )}
      {arrived && project !== null && <ProjectPopup project={content.projects[project]} onClose={close} />}
      {open === "tv" && <TvScreen onClose={close}>{content.skills}</TvScreen>}
      {open === "phone" && <PhoneScreen links={content.links} onClose={close} />}
    </div>
  );
}
