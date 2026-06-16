import { describe, expect, it } from "vitest";
import { getStickmanPose } from "./stickman";

describe("getStickmanPose", () => {
  it("makes the duck pose shorter than standing", () => {
    const standing = getStickmanPose({ width: 36, height: 72, state: "idle", facing: 1, timeMs: 0 });
    const duck = getStickmanPose({ width: 36, height: 72, state: "duck", facing: 1, timeMs: 0 });

    expect(duck.bodyBottom.y - duck.head.y).toBeLessThan(standing.bodyBottom.y - standing.head.y);
  });

  it("leans back when bumping a wall", () => {
    const bumpRight = getStickmanPose({ width: 36, height: 72, state: "wall-bump", facing: 1, timeMs: 0 });
    const bumpLeft = getStickmanPose({ width: 36, height: 72, state: "wall-bump", facing: -1, timeMs: 0 });

    expect(bumpRight.head.x).toBeLessThan(bumpRight.bodyBottom.x);
    expect(bumpLeft.head.x).toBeGreaterThan(bumpLeft.bodyBottom.x);
  });

  it("reduces opacity while phasing", () => {
    const pose = getStickmanPose({ width: 36, height: 72, state: "phase", facing: 1, timeMs: 0 });

    expect(pose.opacity).toBeLessThan(1);
    expect(pose.opacity).toBeGreaterThan(0.2);
  });

  it("keeps idle arms close to the body without a bow-like span", () => {
    const pose = getStickmanPose({ width: 36, height: 72, state: "idle", facing: 1, timeMs: 0 });
    const handSpan = Math.abs(pose.rightHand.x - pose.leftHand.x);

    expect(handSpan).toBeLessThan(36 * 0.5);
  });
});
