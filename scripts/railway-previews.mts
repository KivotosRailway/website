import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { lines, getStation } from "../src/data/railway/index";

const directory = "public/media/railway/preview";
await mkdir(directory, { recursive: true });
const ids = new Set(lines.flatMap(line => [line.coverStation, ...line.gallery]));
for (const id of ids) {
  const photo = id ? getStation(id).photo : "/pages/railway-hero.webp";
  if (!photo) throw new Error("Missing station photo: " + id);
  await sharp("public" + photo)
    .resize({ width: 864, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(directory + "/" + (id ?? "railway-hero") + ".webp");
}
