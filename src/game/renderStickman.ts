import { getStickmanPose, type Facing, type StickmanState, type Point } from "./stickman";

export type RenderStickmanOptions = {
  x: number;
  y: number;
  width: number;
  height: number;
  state: StickmanState;
  facing: Facing;
  timeMs: number;
  color?: string;
};

function drawLine(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
}

function drawLooseLine(ctx: CanvasRenderingContext2D, from: Point, to: Point, wobble: number) {
  const mid = {
    x: (from.x + to.x) / 2 + wobble,
    y: (from.y + to.y) / 2 - wobble * 0.35,
  };
  drawLine(ctx, [from, mid, to]);
}

export function renderStickman(ctx: CanvasRenderingContext2D, options: RenderStickmanOptions) {
  const pose = getStickmanPose(options);
  const color = options.color ?? "#171717";
  const wobble = Math.sin(options.timeMs / 130) * options.width * 0.035;

  ctx.save();
  ctx.translate(options.x, options.y);
  ctx.globalAlpha *= pose.opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = pose.lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.ellipse(
    pose.head.x + wobble * 0.25,
    pose.head.y,
    pose.head.radius * 0.92,
    pose.head.radius * 1.08,
    wobble * 0.02,
    0,
    Math.PI * 2,
  );
  ctx.stroke();

  drawLooseLine(ctx, pose.bodyTop, pose.bodyBottom, wobble);
  drawLooseLine(ctx, pose.bodyTop, pose.leftHand, -wobble);
  drawLooseLine(ctx, pose.bodyTop, pose.rightHand, wobble);
  drawLooseLine(ctx, pose.bodyBottom, pose.leftFoot, wobble);
  drawLooseLine(ctx, pose.bodyBottom, pose.rightFoot, -wobble);

  ctx.restore();
}
