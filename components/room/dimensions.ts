/**
 * The room in metres. x runs from the TV wall (-) to the project shelf (+),
 * z runs from the window wall (-) to the door wall (+), y is up.
 */
export const ROOM = { width: 3.2, depth: 3.4, height: 2.5, wall: 0.08 } as const;

export const DESK_TOP = 0.75;

export const COLOURS = {
  background: "#f7f0e3",
  wall: "#f0dfc4",
  floor: "#8f5f3a",
  planks: ["#b98556", "#b07b4d", "#c08d5e", "#a87347"],
  frame: "#fffaf0",
  door: "#b98552",
  wood: "#d8b98f",
  dark: "#3d3a3f",
  screen: "#26303d",
  blue: "#4aa8ff",
  white: "#f4efe6",
  ink: "#6b5444",
  fabric: "#e6d5b0",
  chair: "#8d9299",
  chairMesh: "#a9aeb5",
  chairFrame: "#c9ccd0",
  lamplight: "#ffb45e",
  highlight: "#6b4312",
} as const;
