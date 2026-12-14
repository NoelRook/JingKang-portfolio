import { Group } from "three";
import { expect, it } from "vitest";
import { EGGS } from "../../components/room/eggs";
import { EGG_IDS } from "../../lib/content";

it.each(EGG_IDS)("the %s ends its animation where it began", (id) => {
  const model = new Group();
  const parts = ["watch", "dial", "glint", "cat"].map((name) => {
    const part = new Group();
    part.name = name;
    model.add(part);
    return part;
  });
  const pose = () => [model, ...parts.filter((part) => part.name !== "glint")].flatMap((object) => {
    const turn = (angle: number) => Math.cos(angle);
    return [object.position.x, object.position.z, object.rotation.x, turn(object.rotation.y), turn(object.rotation.z), model.position.y];
  });

  EGGS[id].animate(model, 0);
  const start = pose();
  EGGS[id].animate(model, 0.4);
  EGGS[id].animate(model, 1);
  pose().forEach((value, i) => expect(value).toBeCloseTo(start[i], 6));
});
