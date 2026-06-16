export type StickmanState =
  | "idle"
  | "run"
  | "jump"
  | "fall"
  | "duck"
  | "wall-bump"
  | "phase";

export type Facing = 1 | -1;

export type Point = {
  x: number;
  y: number;
};

export type StickmanPose = {
  opacity: number;
  lineWidth: number;
  head: Point & { radius: number };
  bodyTop: Point;
  bodyBottom: Point;
  leftHand: Point;
  rightHand: Point;
  leftFoot: Point;
  rightFoot: Point;
};

export type StickmanPoseInput = {
  width: number;
  height: number;
  state: StickmanState;
  facing: Facing;
  timeMs: number;
};

export function getStickmanPose(input: StickmanPoseInput): StickmanPose {
  const { width, height, state, facing, timeMs } = input;
  const runCycle = Math.sin(timeMs / 95);
  const isDuck = state === "duck";
  const isAir = state === "jump" || state === "fall";
  const bumpLean = state === "wall-bump" ? -facing * width * 0.18 : 0;
  const phaseOffset = state === "phase" ? Math.sin(timeMs / 75) * 1.5 : 0;

  const visibleHeight = isDuck ? height * 0.62 : height;
  const centerX = width / 2;
  const headRadius = width * 0.24;
  const headY = isDuck ? height * 0.34 : height * 0.18;
  const bodyTopY = isDuck ? height * 0.47 : height * 0.36;
  const bodyBottomY = isDuck ? height * 0.72 : height * 0.68;
  const stride = state === "run" ? runCycle * width * 0.16 : 0;
  const lift = isAir ? -height * 0.07 : 0;
  const armSwing = state === "run" ? -stride * 0.55 : isAir ? facing * width * 0.08 : 0;
  const armSpan = isDuck ? width * 0.16 : width * 0.22;
  const handDrop = isDuck ? height * 0.2 : height * 0.24;

  return {
    opacity: state === "phase" ? 0.44 : 1,
    lineWidth: Math.max(3, width * 0.085),
    head: {
      x: centerX + bumpLean + phaseOffset,
      y: headY + lift,
      radius: headRadius,
    },
    bodyTop: {
      x: centerX + bumpLean * 0.45,
      y: bodyTopY + lift,
    },
    bodyBottom: {
      x: centerX,
      y: Math.min(height * 0.86, bodyBottomY + (height - visibleHeight) * 0.25),
    },
    leftHand: {
      x: centerX - armSpan + armSwing,
      y: bodyTopY + handDrop + lift,
    },
    rightHand: {
      x: centerX + armSpan + armSwing,
      y: bodyTopY + handDrop + lift,
    },
    leftFoot: {
      x: centerX - width * 0.26 - stride,
      y: isDuck ? height * 0.82 : height * 0.97,
    },
    rightFoot: {
      x: centerX + width * 0.26 + stride,
      y: isDuck ? height * 0.82 : height * 0.97,
    },
  };
}
