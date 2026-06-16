export type Pixel = {
  r: number;
  g: number;
  b: number;
  a: number;
};

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Point = {
  x: number;
  y: number;
};

export type CollisionMask = {
  width: number;
  height: number;
  solid: Uint8Array;
};

export type PlayerBody = Rect & {
  vx: number;
  vy: number;
  phaseMs?: number;
  phaseCooldownMs?: number;
};

export type MoveDelta = {
  dx: number;
  dy: number;
};

export type MoveResult = {
  body: PlayerBody;
  blockedX: boolean;
  blockedY: boolean;
};

export type WorldGeometry = {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  gearRadius: number;
  gearTolerance: number;
};

export type PhaseInput = {
  spacePressed: boolean;
};

export const PHASE_DURATION_MS = 360;
export const PHASE_COOLDOWN_MS = 650;

export function isSolidPixel(pixel: Pixel): boolean {
  if (pixel.a < 32) {
    return false;
  }

  const redDominance = pixel.r - Math.max(pixel.g, pixel.b);
  return pixel.r > 120 && redDominance > 45;
}

export function sampleMask(mask: CollisionMask, x: number, y: number): boolean {
  const px = Math.floor(x);
  const py = Math.floor(y);

  if (px < 0 || py < 0 || px >= mask.width || py >= mask.height) {
    return true;
  }

  return mask.solid[py * mask.width + px] === 1;
}

export function isAreaSolid(mask: CollisionMask, rect: Rect): boolean {
  const left = Math.floor(rect.x);
  const right = Math.ceil(rect.x + rect.width) - 1;
  const top = Math.floor(rect.y);
  const bottom = Math.ceil(rect.y + rect.height) - 1;

  for (let y = top; y <= bottom; y += 1) {
    for (let x = left; x <= right; x += 1) {
      if (sampleMask(mask, x, y)) {
        return true;
      }
    }
  }

  return false;
}

export function moveWithMaskCollision(
  mask: CollisionMask,
  player: PlayerBody,
  desiredMove: MoveDelta,
): MoveResult {
  const body: PlayerBody = { ...player };
  let blockedX = false;
  let blockedY = false;

  const stepX = Math.sign(desiredMove.dx);
  for (let moved = 0; moved < Math.abs(Math.trunc(desiredMove.dx)); moved += 1) {
    const next = { ...body, x: body.x + stepX };
    if (isAreaSolid(mask, next)) {
      blockedX = true;
      body.vx = 0;
      break;
    }
    body.x = next.x;
  }

  const remainingX = desiredMove.dx - Math.trunc(desiredMove.dx);
  if (!blockedX && remainingX !== 0) {
    const next = { ...body, x: body.x + remainingX };
    if (isAreaSolid(mask, next)) {
      blockedX = true;
      body.vx = 0;
    } else {
      body.x = next.x;
    }
  }

  const stepY = Math.sign(desiredMove.dy);
  for (let moved = 0; moved < Math.abs(Math.trunc(desiredMove.dy)); moved += 1) {
    const next = { ...body, y: body.y + stepY };
    if (isAreaSolid(mask, next)) {
      blockedY = true;
      body.vy = 0;
      break;
    }
    body.y = next.y;
  }

  const remainingY = desiredMove.dy - Math.trunc(desiredMove.dy);
  if (!blockedY && remainingY !== 0) {
    const next = { ...body, y: body.y + remainingY };
    if (isAreaSolid(mask, next)) {
      blockedY = true;
      body.vy = 0;
    } else {
      body.y = next.y;
    }
  }

  return { body, blockedX, blockedY };
}

export function isNearGearWall(point: Point, world: WorldGeometry): boolean {
  const dx = point.x - world.centerX;
  const dy = point.y - world.centerY;
  const radius = Math.hypot(dx, dy);

  return Math.abs(radius - world.gearRadius) <= world.gearTolerance;
}

export function applyPhaseRules(
  player: PlayerBody,
  input: PhaseInput,
  world: WorldGeometry,
): PlayerBody {
  if (!input.spacePressed || (player.phaseCooldownMs ?? 0) > 0) {
    return { ...player };
  }

  const center = {
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
  };

  if (!isNearGearWall(center, world)) {
    return { ...player, phaseMs: player.phaseMs ?? 0 };
  }

  return {
    ...player,
    phaseMs: PHASE_DURATION_MS,
    phaseCooldownMs: PHASE_COOLDOWN_MS,
  };
}
