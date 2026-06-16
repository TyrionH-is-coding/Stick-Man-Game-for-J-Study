import { useCallback, useEffect, useRef, useState } from "react";
import { buildCollisionMask, findNearestOpenRect, findOpenRectAboveSurface } from "./mask";
import {
  applyPhaseRules,
  isAreaSolid,
  moveWithMaskCollision,
  type CollisionMask,
  type PlayerBody,
  type WorldGeometry,
} from "./physics";
import { renderStickman } from "./renderStickman";
import { DEFAULT_TUNING, getJumpSpeed, getPlayerSize, type GameTuning } from "./settings";
import type { Facing, StickmanState } from "./stickman";

type ViewMode = "follow" | "full";

type Keys = {
  left: boolean;
  right: boolean;
  duck: boolean;
  jumpQueued: boolean;
  phaseQueued: boolean;
};

const MAX_JUMPS = 4;
const MOVE_SPEED = 330;
const GRAVITY = 1580;
const EMBLEM_SRC = `${import.meta.env.BASE_URL}game/sjtu-emblem.png`;

function makeWorldGeometry(width: number, height: number): WorldGeometry {
  const side = Math.min(width, height);
  return {
    width,
    height,
    centerX: width / 2,
    centerY: height / 2,
    gearRadius: side * 0.32,
    gearTolerance: side * 0.045,
  };
}

function cameraFor(
  canvasWidth: number,
  canvasHeight: number,
  world: WorldGeometry,
  player: PlayerBody,
  viewMode: ViewMode,
) {
  if (viewMode === "full") {
    const scale = Math.min(canvasWidth / world.width, canvasHeight / world.height) * 0.94;
    return {
      scale,
      x: (canvasWidth - world.width * scale) / 2,
      y: (canvasHeight - world.height * scale) / 2,
    };
  }

  const scale = Math.min(2.55, Math.max(1.2, Math.min(canvasWidth, canvasHeight) / 500));
  return {
    scale,
    x: canvasWidth / 2 - (player.x + player.width / 2) * scale,
    y: canvasHeight / 2 - (player.y + player.height / 2) * scale,
  };
}

function bodyForStance(
  player: PlayerBody,
  duck: boolean,
  mask: CollisionMask,
  tuning: GameTuning,
): PlayerBody {
  const size = getPlayerSize(duck, tuning);
  const bottom = player.y + player.height;
  const center = player.x + player.width / 2;
  const next = {
    ...player,
    width: size.width,
    height: size.height,
    x: center - size.width / 2,
    y: bottom - size.height,
  };

  if (isAreaSolid(mask, next)) {
    return player;
  }

  return next;
}

function stateFor(player: PlayerBody, keys: Keys, blockedX: boolean): StickmanState {
  if ((player.phaseMs ?? 0) > 0) {
    return "phase";
  }
  if (keys.duck) {
    return "duck";
  }
  if (blockedX) {
    return "wall-bump";
  }
  if (player.vy < -30) {
    return "jump";
  }
  if (player.vy > 80) {
    return "fall";
  }
  if (Math.abs(player.vx) > 1) {
    return "run";
  }
  return "idle";
}

export default function SjtuEmblemGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const maskRef = useRef<CollisionMask | null>(null);
  const worldRef = useRef<WorldGeometry | null>(null);
  const playerRef = useRef<PlayerBody | null>(null);
  const keysRef = useRef<Keys>({
    left: false,
    right: false,
    duck: false,
    jumpQueued: false,
    phaseQueued: false,
  });
  const jumpsRef = useRef(MAX_JUMPS);
  const facingRef = useRef<Facing>(1);
  const tuningRef = useRef<GameTuning>(DEFAULT_TUNING);
  const viewModeRef = useRef<ViewMode>("follow");
  const [viewMode, setViewMode] = useState<ViewMode>("follow");
  const [tuning, setTuning] = useState<GameTuning>(DEFAULT_TUNING);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    tuningRef.current = tuning;
  }, [tuning]);

  const resetPlayer = useCallback(() => {
    const mask = maskRef.current;
    const world = worldRef.current;
    if (!mask || !world) {
      return;
    }

    const standing = getPlayerSize(false, tuningRef.current);
    const desired = {
      x: world.width * 0.38 - standing.width / 2,
      y: world.height * 0.798,
      width: standing.width,
      height: standing.height,
    };
    const spawn =
      findOpenRectAboveSurface(mask, desired, 56) ??
      findNearestOpenRect(mask, desired, 56) ??
      desired;

    playerRef.current = {
      ...spawn,
      vx: 0,
      vy: 0,
      phaseMs: 0,
      phaseCooldownMs: 0,
    };
    jumpsRef.current = MAX_JUMPS;
    facingRef.current = 1;
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      const source = document.createElement("canvas");
      source.width = image.naturalWidth;
      source.height = image.naturalHeight;
      const sourceContext = source.getContext("2d", { willReadFrequently: true });
      if (!sourceContext) {
        setLoadError("Canvas unavailable");
        return;
      }

      sourceContext.drawImage(image, 0, 0);
      const pixels = sourceContext.getImageData(0, 0, source.width, source.height);
      imageRef.current = image;
      maskRef.current = buildCollisionMask(source.width, source.height, pixels.data);
      worldRef.current = makeWorldGeometry(source.width, source.height);
      resetPlayer();
      setReady(true);
    };
    image.onerror = () => setLoadError("Could not load emblem image");
    image.src = EMBLEM_SRC;
  }, [resetPlayer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) {
      return;
    }

    const resize = () => {
      const bounds = stage.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(bounds.width * dpr));
      canvas.height = Math.max(1, Math.floor(bounds.height * dpr));
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    window.addEventListener("resize", resize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const keys = keysRef.current;
      if (event.code === "KeyA") {
        keys.left = true;
        event.preventDefault();
      } else if (event.code === "KeyD") {
        keys.right = true;
        event.preventDefault();
      } else if (event.code === "KeyS") {
        keys.duck = true;
        event.preventDefault();
      } else if (event.code === "KeyW") {
        if (!event.repeat) {
          keys.jumpQueued = true;
        }
        event.preventDefault();
      } else if (event.code === "Space") {
        if (!event.repeat) {
          keys.phaseQueued = true;
        }
        event.preventDefault();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const keys = keysRef.current;
      if (event.code === "KeyA") {
        keys.left = false;
      } else if (event.code === "KeyD") {
        keys.right = false;
      } else if (event.code === "KeyS") {
        keys.duck = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    let animationFrame = 0;
    let lastTime = performance.now();

    const tick = (time: number) => {
      const canvas = canvasRef.current;
      const image = imageRef.current;
      const mask = maskRef.current;
      const world = worldRef.current;
      const ctx = canvas?.getContext("2d");
      let player = playerRef.current;
      const dtMs = Math.min(34, time - lastTime);
      const dt = dtMs / 1000;
      lastTime = time;

      if (canvas && ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      if (canvas && ctx && image && mask && world && player) {
        const keys = keysRef.current;
        const tuningNow = tuningRef.current;
        player = bodyForStance(player, keys.duck, mask, tuningNow);
        player.phaseMs = Math.max(0, (player.phaseMs ?? 0) - dtMs);
        player.phaseCooldownMs = Math.max(0, (player.phaseCooldownMs ?? 0) - dtMs);

        if (keys.phaseQueued) {
          player = applyPhaseRules(player, { spacePressed: true }, world);
          keys.phaseQueued = false;
        }

        const horizontal = Number(keys.right) - Number(keys.left);
        player.vx = horizontal * MOVE_SPEED * (keys.duck ? 0.45 : 1);
        if (horizontal !== 0) {
          facingRef.current = horizontal > 0 ? 1 : -1;
        }

        if (keys.jumpQueued && jumpsRef.current > 0) {
          player.vy = -getJumpSpeed(tuningNow);
          jumpsRef.current -= 1;
        }
        keys.jumpQueued = false;

        player.vy = Math.min(880, player.vy + GRAVITY * dt);
        const desiredMove = { dx: player.vx * dt, dy: player.vy * dt };
        let blockedX = false;
        let blockedY = false;

        if ((player.phaseMs ?? 0) > 0) {
          player = {
            ...player,
            x: player.x + desiredMove.dx,
            y: player.y + desiredMove.dy,
          };
        } else {
          const result = moveWithMaskCollision(mask, player, desiredMove);
          player = result.body;
          blockedX = result.blockedX;
          blockedY = result.blockedY;
        }

        if (blockedY && desiredMove.dy >= 0) {
          jumpsRef.current = MAX_JUMPS;
        }
        if (blockedY) {
          player.vy = 0;
        }

        if (
          player.y + player.height >= world.height - 2 ||
          player.x < -180 ||
          player.x > world.width + 180 ||
          player.y < -260
        ) {
          resetPlayer();
          player = playerRef.current;
        } else {
          playerRef.current = player;
        }

        if (player) {
          const camera = cameraFor(canvas.width, canvas.height, world, player, viewModeRef.current);
          ctx.save();
          ctx.translate(camera.x, camera.y);
          ctx.scale(camera.scale, camera.scale);
          ctx.drawImage(image, 0, 0, world.width, world.height);
          renderStickman(ctx, {
            x: player.x,
            y: player.y,
            width: player.width,
            height: player.height,
            state: stateFor(player, keys, blockedX),
            facing: facingRef.current,
            timeMs: time,
          });
          ctx.restore();
        }
      }

      animationFrame = requestAnimationFrame(tick);
    };

    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [resetPlayer]);

  return (
    <section className="game-shell" aria-label="SJTU emblem stickman game">
      <div ref={stageRef} className="game-stage">
        <canvas ref={canvasRef} className="game-canvas" />
        {!ready && !loadError ? <div className="game-message">Loading</div> : null}
        {loadError ? <div className="game-message">{loadError}</div> : null}
        <div className="game-controls">
          <button
            type="button"
            className="game-control-button"
            onClick={() => setViewMode((mode) => (mode === "follow" ? "full" : "follow"))}
            title={viewMode === "follow" ? "Zoom out" : "Zoom in"}
            aria-label={viewMode === "follow" ? "Switch to full emblem view" : "Switch to follow view"}
          >
            {viewMode === "follow" ? "OUT" : "IN"}
          </button>
        </div>
        <div className="debug-panel" aria-label="Game tuning">
          <label className="debug-row">
            <span>Size</span>
            <input
              type="range"
              min="0.65"
              max="1.7"
              step="0.05"
              value={tuning.playerScale}
              onChange={(event) =>
                setTuning((current) => ({
                  ...current,
                  playerScale: Number(event.currentTarget.value),
                }))
              }
              onKeyDown={(event) => event.stopPropagation()}
            />
            <output>{tuning.playerScale.toFixed(2)}</output>
          </label>
          <label className="debug-row">
            <span>Jump</span>
            <input
              type="range"
              min="0.7"
              max="1.6"
              step="0.05"
              value={tuning.jumpPower}
              onChange={(event) =>
                setTuning((current) => ({
                  ...current,
                  jumpPower: Number(event.currentTarget.value),
                }))
              }
              onKeyDown={(event) => event.stopPropagation()}
            />
            <output>{tuning.jumpPower.toFixed(2)}</output>
          </label>
        </div>
      </div>
    </section>
  );
}
