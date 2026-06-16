import { describe, expect, it } from "vitest";
import { buildCollisionMask, findNearestOpenRect, findOpenRectAboveSurface } from "./mask";

describe("buildCollisionMask", () => {
  it("converts red RGBA pixels into solid mask cells", () => {
    const rgba = new Uint8ClampedArray([
      210, 18, 30, 255,
      255, 255, 255, 255,
      0, 0, 0, 0,
      180, 20, 20, 255,
    ]);

    const mask = buildCollisionMask(2, 2, rgba);

    expect([...mask.solid]).toEqual([1, 0, 0, 1]);
  });
});

describe("findNearestOpenRect", () => {
  it("returns the desired rect when it is already empty", () => {
    const mask = buildCollisionMask(8, 8, new Uint8ClampedArray(8 * 8 * 4));

    expect(findNearestOpenRect(mask, { x: 3, y: 2, width: 2, height: 2 }, 3)).toEqual({
      x: 3,
      y: 2,
      width: 2,
      height: 2,
    });
  });

  it("searches nearby cells when the desired rect is blocked", () => {
    const data = new Uint8ClampedArray(8 * 8 * 4);
    const index = (3 + 2 * 8) * 4;
    data[index] = 210;
    data[index + 1] = 18;
    data[index + 2] = 30;
    data[index + 3] = 255;
    const mask = buildCollisionMask(8, 8, data);

    const spawn = findNearestOpenRect(mask, { x: 3, y: 2, width: 2, height: 2 }, 3);

    expect(spawn).not.toEqual({ x: 3, y: 2, width: 2, height: 2 });
    expect(spawn).not.toBeNull();
  });
});

describe("findOpenRectAboveSurface", () => {
  it("returns an empty rect with solid cells immediately below it", () => {
    const data = new Uint8ClampedArray(10 * 10 * 4);
    for (let x = 0; x < 10; x += 1) {
      const offset = (x + 6 * 10) * 4;
      data[offset] = 210;
      data[offset + 1] = 18;
      data[offset + 2] = 30;
      data[offset + 3] = 255;
    }
    const mask = buildCollisionMask(10, 10, data);

    expect(findOpenRectAboveSurface(mask, { x: 3, y: 4, width: 2, height: 2 }, 2)).toEqual({
      x: 3,
      y: 4,
      width: 2,
      height: 2,
    });
  });
});
