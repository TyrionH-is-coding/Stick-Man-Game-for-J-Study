export type GameTuning = {
  playerScale: number;
  jumpPower: number;
};

export type PlayerSize = {
  width: number;
  height: number;
};

export const DEFAULT_TUNING: GameTuning = {
  playerScale: 1,
  jumpPower: 1,
};

export const BASE_STANDING_SIZE: PlayerSize = {
  width: 38,
  height: 72,
};

export const BASE_DUCKING_SIZE: PlayerSize = {
  width: 48,
  height: 42,
};

export const BASE_JUMP_SPEED = 610;

export function getPlayerSize(duck: boolean, tuning: GameTuning): PlayerSize {
  const base = duck ? BASE_DUCKING_SIZE : BASE_STANDING_SIZE;
  return {
    width: Math.round(base.width * tuning.playerScale),
    height: Math.round(base.height * tuning.playerScale),
  };
}

export function getJumpSpeed(tuning: GameTuning): number {
  return BASE_JUMP_SPEED * tuning.jumpPower;
}
