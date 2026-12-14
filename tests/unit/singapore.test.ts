import { expect, it } from "vitest";
import { isDaytimeInSingapore } from "../../components/room/singapore";

it.each([
  ["06:59", false],
  ["07:00", true],
  ["12:00", true],
  ["18:59", true],
  ["19:00", false],
  ["00:00", false],
])("at %s in Singapore, daytime is %s", (time, daytime) => {
  expect(isDaytimeInSingapore(new Date(`2026-12-14T${time}:00+08:00`))).toBe(daytime);
});
