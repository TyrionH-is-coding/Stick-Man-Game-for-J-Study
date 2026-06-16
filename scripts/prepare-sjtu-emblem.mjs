import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const targetPath = resolve("public/game/sjtu-emblem.png");

function isRedPixel(r, g, b, a) {
  if (a < 32) {
    return false;
  }
  return r > 120 && r - Math.max(g, b) > 35;
}

async function main() {
  await mkdir(dirname(targetPath), { recursive: true });

  const source = sharp(targetPath).ensureAlpha();
  const { data, info } = await source.raw().toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    if (isRedPixel(r, g, b, a)) {
      data[i + 3] = 255;
    } else {
      data[i + 3] = 0;
    }
  }

  await sharp(data, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .png()
    .toFile(targetPath);

  console.log(`Prepared ${targetPath} (${info.width}x${info.height})`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
