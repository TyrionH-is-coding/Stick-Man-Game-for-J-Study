import { isAreaSolid, isSolidPixel, type CollisionMask, type Rect } from "./physics";

export function buildCollisionMask(
  width: number,
  height: number,
  rgba: Uint8Array | Uint8ClampedArray,
): CollisionMask {
  const expectedLength = width * height * 4;
  if (rgba.length !== expectedLength) {
    throw new Error(`Expected ${expectedLength} RGBA values, received ${rgba.length}`);
  }

  const solid = new Uint8Array(width * height);
  for (let i = 0; i < solid.length; i += 1) {
    const offset = i * 4;
    solid[i] = isSolidPixel({
      r: rgba[offset],
      g: rgba[offset + 1],
      b: rgba[offset + 2],
      a: rgba[offset + 3],
    })
      ? 1
      : 0;
  }

  return { width, height, solid };
}

export function findNearestOpenRect(
  mask: CollisionMask,
  desired: Rect,
  maxRadius: number,
): Rect | null {
  const base = {
    ...desired,
    x: Math.round(desired.x),
    y: Math.round(desired.y),
  };

  for (let radius = 0; radius <= maxRadius; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) {
          continue;
        }

        const candidate = { ...base, x: base.x + dx, y: base.y + dy };
        if (!isAreaSolid(mask, candidate)) {
          return candidate;
        }
      }
    }
  }

  return null;
}

export function findOpenRectAboveSurface(
  mask: CollisionMask,
  desired: Rect,
  maxRadius: number,
): Rect | null {
  const base = {
    ...desired,
    x: Math.round(desired.x),
    y: Math.round(desired.y),
  };

  for (let radius = 0; radius <= maxRadius; radius += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) {
          continue;
        }

        const candidate = { ...base, x: base.x + dx, y: base.y + dy };
        const footProbe = {
          x: candidate.x + candidate.width * 0.18,
          y: candidate.y + candidate.height,
          width: candidate.width * 0.64,
          height: 2,
        };

        if (!isAreaSolid(mask, candidate) && isAreaSolid(mask, footProbe)) {
          return candidate;
        }
      }
    }
  }

  return null;
}
