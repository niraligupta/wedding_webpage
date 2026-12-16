export const MAX_FILE_BYTES = 2 * 1024 ** 3;
export const MEDIA_TYPES = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  gif: "image/gif", heic: "image/heic", heif: "image/heif", avif: "image/avif",
  mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", m4v: "video/x-m4v",
  "3gp": "video/3gpp", mkv: "video/x-matroska", avi: "video/x-msvideo",
};

export function typeOf(file) {
  if (Object.values(MEDIA_TYPES).includes(file.type)) return file.type;
  if (file.type && file.type !== "application/octet-stream") return null;
  const ext = file.name.split(".").pop().toLowerCase();
  return Object.hasOwn(MEDIA_TYPES, ext) ? MEDIA_TYPES[ext] : null;
}
