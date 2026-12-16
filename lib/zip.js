import { downloadZip } from "client-zip";
import { photoUrl } from "./photo-url";
import { functions } from "./wedding";

// Phone ki memory na bhare isliye badi gallery kai ZIP files mein banti hai.
export const PART_BYTES = 250 * 1024 * 1024;

export function splitParts(photos) {
  const parts = [];
  let size = 0;
  for (const p of photos) {
    if (!parts.length || size + p.size > PART_BYTES) {
      parts.push([]);
      size = 0;
    }
    parts.at(-1).push(p);
    size += p.size;
  }
  return parts;
}

async function fetchPhoto(photo) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(photoUrl(photo.id));
      if (res.ok) return await res.blob();
    } catch {
      // dobara koshish
    }
    await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
  }
  return null;
}

export async function makeZip(photos, withFolders, onPhoto) {
  const used = new Set();
  let failed = 0;
  async function* entries() {
    for (let i = 0; i < photos.length; i += 4) {
      const group = photos.slice(i, i + 4);
      const blobs = await Promise.all(group.map(fetchPhoto));
      for (let k = 0; k < group.length; k++) {
        onPhoto();
        if (!blobs[k]) {
          failed++;
          continue;
        }
        const folder = withFolders ? `${functions.find((f) => f.id === group[k].fn)?.folder || "Other"}/` : "";
        const base = group[k].name.replace(/[\\/:*?"<>|]/g, "_");
        const dot = base.lastIndexOf(".");
        const [stem, ext] = dot > 0 ? [base.slice(0, dot), base.slice(dot)] : [base, ""];
        let name = folder + base;
        for (let n = 2; used.has(name.toLowerCase()); n++) name = `${folder}${stem} (${n})${ext}`;
        used.add(name.toLowerCase());
        yield { name, input: blobs[k] };
      }
    }
  }
  const blob = await downloadZip(entries()).blob();
  return { blob, failed };
}

export function saveBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 120000);
}
