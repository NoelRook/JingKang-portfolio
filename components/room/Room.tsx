"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import type { EggId } from "@/lib/content";
import { PlacedContext, useArrival } from "./arrival";
import { CameraRig } from "./CameraRig";
import type { RoomContent } from "./content";
import { DeskArea } from "./DeskArea";
import { COLOURS } from "./dimensions";
import { DoorWallItems } from "./DoorWallItems";
import { EggPopup, type Found } from "./EggPopup";
import { HiddenItems } from "./HiddenItems";
import { InteractionArea } from "./Interactive";
import { DISPLAYS, FOV, projectIndex, type Screen } from "./layout";
import { Lighting } from "./Lighting";
import { Desktop, DESKTOP_CLASS, MockDesktop } from "./MockDesktop";
import { MuteButton } from "./MuteButton";
import { StandUp } from "./OnScreen";
import { PhoneScreen } from "./PhoneScreen";
import { ProjectPopup } from "./ProjectPopup";
import { ProjectShelf } from "./ProjectShelf";
import { ScreenPicture, type Picture } from "./ScreenPicture";
import { Door, FairyLights, Floor } from "./Shell";
import { useSingaporeDaytime } from "./singapore";
import { play } from "./sound";
import { TV_CLASS, TvContent, TvScreen } from "./TvScreen";
import { Purifier, TvWallItems } from "./TvSide";
import { Wall } from "./Wall";
import { Window } from "./Window";

const noop = () => {};

/** Exposes where each picture put its text, for the browser tests. */
function PictureFlags({ monitor, tv }: { monitor?: Picture; tv?: Picture }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    if (monitor) gl.domElement.setAttribute("data-picture-monitor", JSON.stringify(monitor.lines));
  }, [gl, monitor]);
  useEffect(() => {
    if (tv) gl.domElement.setAttribute("data-picture-tv", JSON.stringify(tv.lines));
  }, [gl, tv]);
  return null;
}

/**
 * Whose room this is, how to explore it, and the owner's line about it. Shown over the
 * whole room only; elsewhere, the desk included, only its heading remains, for screen readers.
 * It takes no pointer events, so the room can be dragged and selected through it.
 * Above the room on upright screens, where there is empty space; in the bottom right
 * corner on wide ones, which is clear of the room.
 */
function Nameplate({ title, line, visible }: { title: string; line: string; visible: boolean }) {
  if (!visible) return <h1 className="sr-only">{title}</h1>;
  return (
    <header
      data-testid="nameplate"
      className="pointer-events-none fixed inset-x-4 top-16 z-10 mx-auto max-w-sm rounded-2xl border border-line bg-paper/90 px-5 py-4 text-center shadow-lg backdrop-blur-sm wide:inset-x-auto wide:top-auto wide:right-5 wide:bottom-5 wide:mx-0 wide:max-w-xs wide:text-left"
    >
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-sm leading-snug italic">{line}</p>
      <p className="mt-2 text-xs text-muted">Drag to look around. Select an object to open it.</p>
    </header>
  );
}

export default function Room({ content }: { content: RoomContent }) {
  const daytime = useSingaporeDaytime();
  /** Where the visitor has gone, latest last, so that leaving steps back one place. */
  const [path, setPath] = useState<Screen[]>([]);
  const screen = path.at(-1) ?? null;
  /** Content opens once the camera gets there. */
  const [arrived, setArrived] = useState(false);
  const [pointing, setPointing] = useState(false);
  const [found, setFound] = useState<Found | null>(null);
  /** The screens' pictures, made at load. The monitor's differs by where leaving it goes. */
  const [pictures, setPictures] = useState<Partial<Record<"room" | "desk" | "tv", Picture>>>({});

  const open = arrived ? screen : null;
  const project = projectIndex(screen);
  /** Whether the visitor came by the desk, which is where leaving the monitor or phone returns. */
  const fromDesk = path[0] === "desk";
  const monitor = fromDesk ? pictures.desk : pictures.room;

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

  // On a first visit this session, the whole room, then the desk, as if the chair had been selected but silently.
  const { arrival, onPlaced, arrived: reachedDesk } = useArrival(() => {
    setArrived(false);
    setPath(["desk"]);
  });

  function find(id: EggId) {
    // The count makes finding the same item again start its note afresh.
    setFound((previous) => ({ text: content.eggs[id], count: (previous?.count ?? 0) + 1 }));
  }

  return (
    <div
      data-testid="cozy-room"
      data-sky={daytime ? "day" : "night"}
      data-arrival={arrival}
      className={`fixed inset-0 ${pointing ? "cursor-pointer" : "cursor-grab"}`}
    >
      <Nameplate title={content.title} line={content.room} visible={screen === null} />
      <Canvas camera={{ fov: FOV }} dpr={[1, 2]} shadows="percentage">
        <PlacedContext value={onPlaced}>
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
              <TvWallItems onOpen={() => go("tv")} picture={pictures.tv?.texture ?? null} />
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
              monitor={monitor?.texture ?? null}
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
          <CameraRig
            screen={screen}
            projectCount={content.projects.length}
            onArrive={() => {
              setArrived(true);
              if (screen === "desk") reachedDesk();
            }}
          />
          <PictureFlags monitor={monitor} tv={pictures.tv} />
        </PlacedContext>
      </Canvas>

      {/* Rendered once, out of sight, to make each screen's picture. */}
      {(["room", "desk"] as const).map((from) => (
        <ScreenPicture
          key={from}
          display={DISPLAYS.pc}
          className={DESKTOP_CLASS}
          onReady={(picture) => setPictures((current) => ({ ...current, [from]: picture }))}
        >
          <Desktop
            content={content}
            leaveLabel={from === "desk" ? "Back to the desk" : "Back to the room"}
            open="about"
            onSelect={noop}
            onProject={noop}
            onClose={noop}
          />
        </ScreenPicture>
      ))}
      <ScreenPicture
        display={DISPLAYS.tv}
        className={TV_CLASS}
        onReady={(picture) => setPictures((current) => ({ ...current, tv: picture }))}
      >
        <TvContent onClose={noop}>{content.skills}</TvContent>
      </ScreenPicture>

      <MuteButton />
      <EggPopup found={found} onChange={setFound} />
      {(open === "desk" || open === "shelf") && <StandUp onClose={close} />}
      {open === "pc" && (
        <MockDesktop
          content={content}
          leaveLabel={fromDesk ? "Back to the desk" : "Back to the room"}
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
