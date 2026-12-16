import fs from "node:fs";
import path from "node:path";


export function localPhotos(folder, name, { exact = false } = {}) {
  const dir = path.join(process.cwd(), "public", folder);
  if (!fs.existsSync(dir)) return [];
  const suffix = exact ? "" : "(-\\d+)?";
  const pattern = new RegExp(`^${name}${suffix}\\.(jpe?g|png|webp)$`, "i");
  return fs
    .readdirSync(dir)
    .filter((f) => pattern.test(f))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((f) => `/${folder}/${f}`);
}
