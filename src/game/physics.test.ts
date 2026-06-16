import { describe, expect, it } from "vitest";
import {
  applyPhaseRules,
  isAreaSolid,
  isNearGearWall,
  isSolidPixel,
  moveWithMaskCollision,
  sampleMask,
  type CollisionMask,
  type PlayerBody,
  type WorldGeometry,
} from "./physics";

function makeMask(width: number, height: number, solidIndexes: number[]): CollisionMask {
  const solid = new Uint8Array(width * height);
  for (const index of solidIndexes) {
    solid[index] = 1;
  }
  return { width, height, solid };
}

describe("isSolidPixel", () => {
  it("classifies red emblem pixels as solid", () => {
    expect(isSolidPixel({ r: 212, g: 14, b: 28, a: 255 })).toBe(true);
  });

  it("classifies transparent and white pixels as empty", () => {
    expect(isSolidPixel({ r: 255, g: 255, b: 255, a: 255 })).toBe(false);
    expect(isSolidPixel({ r: 212, g: 14, b: 28, a: 0 })).toBe(false);
  });
});

describe("mask sampling", () => {
  it("samples solid cells and treats out-of-bounds as solid", () => {
    const mask = makeMask(4, 4, [5]);

    expect(sampleMask(mask, 1, 1)).toBe(true);
    expect(sampleMask(mask, 0, 0)).toBe(false);
    expect(sampleMask(mask, -1, 0)).toBe(true);
    expect(sampleMask(mask, 4, 0)).toBe(true);
  });

  it("detects a solid pixel inside a rectangle", () => {
    const mask = makeMask(5, 5, [12]);

    expect(isAreaSolid(mask, { x: 1, y: 1, width: 3, height: 3 })).toBe(true);
    expect(isAreaSolid(mask, { x: 0, y: 0, width: 1, height: 1 })).toBe(false);
  });
});

describe("moveWithMaskCollision", () => {
  it("allows movement through empty cells", () => {
    const mask = makeMask(10, 10, []);
    const player: PlayerBody = { x: 2, y: 2, width: 2, height: 2, vx: 0, vy: 0 };

    const result = moveWithMaskCollision(mask, player, { dx: 3, dy: 2 });

    expect(result.body.x).toBe(5);
    expect(result.body.y).toBe(4);
    expect(result.blockedX).toBe(false);
    expect(result.blockedY).toBe(false);
  });

  it("blocks horizontal movement into solid cells", () => {
    const mask = makeMask(10, 10, [4 + 2 * 10, 4 + 3 * 10]);
    const player: PlayerBody = { x: 1, y: 2, width: 2, height: 2, vx: 0, vy: 0 };

    const result = moveWithMaskCollision(mask, player, { dx: 5, dy: 0 });

    expect(result.body.x).toBe(2);
    expect(result.blockedX).toBe(true);
  });
});

describe("gear wall phasing", () => {
  const world: WorldGeometry = {
    width: 2805,
    height: 2806,
    centerX: 1402.5,
    centerY: 1403,
    gearRadius: 890,
    gearTolerance: 90,
  };

  it("detects the inner gear wall radial band", () => {
    expect(isNearGearWall({ x: world.centerX + 890, y: world.centerY }, world)).toBe(true);
    expect(isNearGearWall({ x: world.centerX + 300, y: world.centerY }, world)).toBe(false);
    expect(isNearGearWall({ x: world.centerX + 1250, y: world.centerY }, world)).toBe(false);
  });

  it("starts phasing only near the inner gear wall", () => {
    const player: PlayerBody = {
      x: world.centerX + 890,
      y: world.centerY,
      width: 18,
      height: 34,
      vx: 1,
      vy: 0,
      phaseMs: 0,
      phaseCooldownMs: 0,
    };

    const nearResult = applyPhaseRules(player, { spacePressed: true }, world);
    const farResult = applyPhaseRules({ ...player, x: world.centerX + 300 }, { spacePressed: true }, world);

    expect(nearResult.phaseMs).toBeGreaterThan(0);
    expect(nearResult.phaseCooldownMs).toBeGreaterThan(0);
    expect(farResult.phaseMs).toBe(0);
  });
});
