import { describe, expect, it } from "vitest";
import { arrangeShelf, BOARDS, contentScale, displayArea, DISPLAYS, SHELF } from "../../components/room/layout";

describe("arrangeShelf", () => {
  it.each([0, 1, 2, 16, 17, 60])("gives %i projects their own place on the shelf", (count) => {
    const { items, size } = arrangeShelf(count);
    expect(items).toHaveLength(count);

    for (const [i, item] of items.entries()) {
      expect(BOARDS).toContain(item.y);
      expect(Math.abs(item.z) + size.width / 2).toBeLessThanOrEqual(SHELF.length / 2);
      // Clear of the divider in the middle and of every neighbour.
      expect(Math.abs(item.z)).toBeGreaterThanOrEqual(size.width / 2);
      for (const other of items.slice(i + 1)) {
        if (other.y === item.y) expect(Math.abs(other.z - item.z)).toBeGreaterThanOrEqual(size.width);
      }
    }
  });

  it("starts at the top and leaves the rest for decoration", () => {
    const { items, free } = arrangeShelf(2);
    expect(items.map((item) => item.y)).toEqual([1.56, 1.56]);
    expect(free).toHaveLength(14);
  });
});

describe("contentScale", () => {
  it.each([
    [1920, 1080],
    [1280, 720],
    [1024, 768],
  ])("matches the glass to the reference layout on the monitor and TV at %ix%i", (width, height) => {
    for (const display of [DISPLAYS.pc, DISPLAYS.tv]) {
      const area = displayArea(display, width, height);
      const scale = contentScale(display, width, height);
      // The whole screen fits at these sizes, so content at the reference size covers the glass exactly.
      expect(area.width).toBeCloseTo((display.width / display.height) * area.height, 3);
      expect(scale).toBeCloseTo(area.height / display.reference, 5);
      expect(scale).toBeGreaterThanOrEqual(display.floor);
    }
  });

  it("never shrinks content on a window too narrow for the whole screen", () => {
    const area = displayArea(DISPLAYS.pc, 390, 780);
    expect(area.width).toBeLessThan((DISPLAYS.pc.width / DISPLAYS.pc.height) * area.height - 1);
    expect(contentScale(DISPLAYS.pc, 390, 780)).toBe(1);
  });

  it("keeps the phone's content from shrinking below full size", () => {
    for (const [width, height] of [[1920, 1080], [1280, 720], [390, 780]]) {
      expect(contentScale(DISPLAYS.phone, width, height)).toBeGreaterThanOrEqual(1);
    }
  });
});
