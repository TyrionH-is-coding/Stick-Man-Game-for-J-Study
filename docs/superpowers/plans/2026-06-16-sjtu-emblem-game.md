# SJTU Emblem Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone React/Canvas demo where a procedural stick figure explores the SJTU emblem, with red-pixel collision, multi-jump, crouch, gear-wall phasing, and zoom controls.

**Architecture:** Use a small Vite React app. Keep simulation helpers in pure TypeScript for unit tests, render the emblem and player on a single canvas, and load the emblem from `public/game/sjtu-emblem.png`.

**Tech Stack:** Vite, React, TypeScript, Vitest, HTML5 Canvas.

---

### Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `README.md`

- [ ] **Step 1: Create a minimal Vite React project**

Create package scripts for `dev`, `build`, `test`, and `preview`.

- [ ] **Step 2: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is generated and dependencies install successfully.

- [ ] **Step 3: Run baseline checks**

Run: `npm test -- --run`

Expected: Vitest starts and reports no test files or passes once tests are added.

Run: `npm run build`

Expected: The Vite production build exits with code 0.

### Task 2: Asset Normalization

**Files:**
- Create: `public/game/sjtu-emblem.png`
- Create: `scripts/prepare-sjtu-emblem.mjs`
- Modify: `package.json`

- [ ] **Step 1: Copy the provided emblem into `public/game/sjtu-emblem.png`**

Source: `D:\大二下\deep tutor\J-Study\game\校徽\SJTU.png`

Destination: `public/game/sjtu-emblem.png`

- [ ] **Step 2: Add an asset preparation script**

The script loads the PNG with `sharp`, makes non-red/background pixels transparent, preserves red pixels, and writes back to `public/game/sjtu-emblem.png`.

- [ ] **Step 3: Add `prepare:asset` script**

Run: `npm run prepare:asset`

Expected: `public/game/sjtu-emblem.png` remains a PNG, with transparent background.

### Task 3: Pure Physics Helpers

**Files:**
- Create: `src/game/physics.ts`
- Create: `src/game/physics.test.ts`

- [ ] **Step 1: Write failing tests**

Tests cover:

- `isSolidPixel` returns true for red pixels and false for transparent/white pixels.
- `isNearGearWall` returns true for points in the inner gear radial band and false for center/outer-ring points.
- `moveWithMaskCollision` blocks movement into solid cells and allows movement through empty cells.
- `applyPhaseRules` allows phasing only near the gear wall.

Run: `npm test -- --run src/game/physics.test.ts`

Expected: FAIL because `src/game/physics.ts` does not exist yet.

- [ ] **Step 2: Implement minimal helpers**

Implement exported helpers:

- `isSolidPixel(pixel)`
- `sampleMask(mask, x, y)`
- `isAreaSolid(mask, rect)`
- `moveWithMaskCollision(mask, player, desiredMove)`
- `isNearGearWall(point, world)`
- `applyPhaseRules(player, input, world)`

- [ ] **Step 3: Verify tests pass**

Run: `npm test -- --run src/game/physics.test.ts`

Expected: PASS.

### Task 4: Game Component

**Files:**
- Create: `src/game/SjtuEmblemGame.tsx`
- Create: `src/game/renderStickman.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Implement canvas game shell**

Render a white background, the transparent emblem image, the procedural stick figure, and a bottom-right zoom toggle.

- [ ] **Step 2: Implement input and simulation**

Controls:

- `A`: move left.
- `D`: move right.
- `W`: multi-jump.
- `S`: crouch/duck.
- `Space`: phase only near the inner gear wall.

- [ ] **Step 3: Implement animation states**

States:

- idle
- moving
- jumping
- falling
- landing
- duck
- wall-bump
- phasing

- [ ] **Step 4: Verify manually in dev server**

Run: `npm run dev -- --host 127.0.0.1`

Expected: The app opens and the player can move around the emblem.

### Task 5: Verification and Git

**Files:**
- Modify: any files needed for fixes found during verification.

- [ ] **Step 1: Run tests**

Run: `npm test -- --run`

Expected: All tests pass.

- [ ] **Step 2: Run build**

Run: `npm run build`

Expected: Build exits with code 0.

- [ ] **Step 3: Commit and push**

Run:

```bash
git add .
git commit -m "Build SJTU emblem stickman game"
git push -u origin main
```

Expected: The `main` branch is pushed to `TyrionH-is-coding/Stick-Man-Game-for-J-Study`.
