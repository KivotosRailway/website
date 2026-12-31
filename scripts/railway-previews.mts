import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { lines, getStation } from "../src/lib/railway/index";
import "./railway-check.mts";

const directory = "public/media/railway/preview";
const cache = "node_modules/.cache/railway";
await mkdir(directory, { recursive: true });
await mkdir(cache, { recursive: true });
const ids = new Set(lines.flatMap(line => [line.coverStation, ...line.gallery]));
for (const id of ids) {
  const photo = id ? getStation(id).photo : "/pages/railway-hero.webp";
  if (!photo) throw new Error("Missing station photo: " + id);
  const input = await readFile("public" + photo);
  const key = createHash("sha256").update("864-webp-78").update(input).digest("hex");
  const filename = id ?? "railway-hero";
  const target = directory + "/" + filename + ".webp";
  const record = cache + "/" + filename;
  if (existsSync(target) && existsSync(record) && await readFile(record, "utf8") === key) continue;
  const image = await sharp(input).resize({ width: 864, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
  if (!existsSync(target) || !(await readFile(target)).equals(image)) await writeFile(target, image);
  await writeFile(record, key);
}
