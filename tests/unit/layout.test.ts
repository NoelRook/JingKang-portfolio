import { describe, expect, it } from "vitest";
import { arrangeShelf, BOARDS, SHELF } from "../../components/room/layout";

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

  it("starts at eye level and leaves the rest for decoration", () => {
    const { items, free } = arrangeShelf(2);
    expect(items.map((item) => item.y)).toEqual([1.08, 1.08]);
    expect(free).toHaveLength(14);
  });
});
