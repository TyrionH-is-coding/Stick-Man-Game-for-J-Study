import { describe, expect, it } from "vitest";
import { getJumpSpeed, getPlayerSize, type GameTuning } from "./settings";

describe("game tuning", () => {
  it("scales standing and ducking player sizes from one value", () => {
    const tuning: GameTuning = { playerScale: 1.5, jumpPower: 1 };

    expect(getPlayerSize(false, tuning)).toEqual({ width: 57, height: 108 });
    expect(getPlayerSize(true, tuning)).toEqual({ width: 72, height: 63 });
  });

  it("scales jump speed independently from player size", () => {
    const tuning: GameTuning = { playerScale: 1, jumpPower: 1.25 };

    expect(getJumpSpeed(tuning)).toBe(762.5);
  });
});
