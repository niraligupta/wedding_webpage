import "server-only";
import { functions } from "./wedding";
import { drives } from "./drive-folders.mjs";

const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";

export class DriveError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const refreshToken = drive => process.env["GOOGLE_REFRESH_TOKEN" + drive.suffix]?.trim();

export function isConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    drives.some(refreshToken),
  );
}

export const foldersOf = (id) => {
  const fn = functions.find((f) => f.id === id);
  if (!fn) return [];
  return drives.map(drive => ({
    drive, folder: process.env[fn.env + drive.suffix]?.trim() || drive[fn.env],
  })).filter(target => target.folder);
};

const tokens = new Map();
const pending = new Map();

async function getToken(drive) {
  const token = tokens.get(drive);
  if (token && token.expires > Date.now()) return token.value;
  if (!refreshToken(drive)) throw new DriveError("Drive account not connected", 503);
  if (!pending.has(drive)) {
    pending.set(drive, refresh(drive).finally(() => pending.delete(drive)));
  }
  return pending.get(drive);
}

async function refresh(drive) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken(drive),
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new DriveError(`Google login failed: ${data.error || res.status}. Run "npm run setup:drive" again.`);
  }
  const token = { value: data.access_token, expires: Date.now() + (data.expires_in - 120) * 1000 };
  tokens.set(drive, token);
  return token.value;
}

async function call(drive, url, options = {}) {
  const res = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${await getToken(drive)}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new DriveError(`Drive replied ${res.status}: ${text.slice(0, 300)}`, res.status === 404 ? 404 : 502);
  }
  return res;
}

export async function listPhotos(ids, includeRoots = false) {
  const jobs = ids.flatMap(id => foldersOf(id).map(folder => listFolder(id, folder)));
  if (includeRoots) jobs.push(...drives.map(d => listFolder("other", { drive: d, folder: d.root })));
  const results = await Promise.allSettled(jobs);
  const photos = new Map();
  for (const result of results) {
    if (result.status === "fulfilled") {
      for (const item of result.value) photos.set(item.id.replace(/^backup\./, ""), item);
    }
  }
  if (results.length && results.every(r => r.status === "rejected")) throw results[0].reason;
  return {
    photos: [...photos.values()].sort((a, b) => Date.parse(b.createdTime) - Date.parse(a.createdTime)),
    partial: results.some(r => r.status === "rejected"),
  };
}

// Keep Drive-only guest prefixes out of gallery, streaming and download names.
function publicName(file) {
  const version = file.appProperties?.guestPrefix;
  if (version === "2") return file.name.replace(/^[^_]+_[^_]+_/, "");
  if (version === "1") return file.name.replace(/^[^_]+_/, "");
  return file.name;
}

async function listFolder(functionId, { drive, folder }) {
  const photos = [];
  let pageToken = "";
  do {
    const query = new URLSearchParams({
      q: `'${folder}' in parents and (mimeType contains 'image/' or mimeType contains 'video/') and trashed = false`,
      fields: "nextPageToken,files(id,name,size,createdTime,mimeType,appProperties)",
      orderBy: "createdTime desc",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) query.set("pageToken", pageToken);
    const data = await (await call(drive, `${API}?${query}`)).json();
    for (const f of data.files || []) {
      photos.push({ id: drive.suffix ? `backup.${f.id}` : f.id, name: publicName(f), size: Number(f.size) || 0, fn: functionId, createdTime: f.createdTime, video: f.mimeType?.startsWith("video/") });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return photos;
}


export async function getPhoto(key) {
  const backup = key.startsWith("backup.");
  const drive = drives[backup ? 1 : 0];
  const id = backup ? key.slice(7) : key;
  if (!/^[\w-]{10,100}$/.test(id)) throw new DriveError("Photo not found", 404);
  const fields = "id,name,mimeType,size,parents,thumbnailLink,trashed,appProperties";
  const file = await (await call(drive, `${API}/${id}?fields=${fields}&supportsAllDrives=true`)).json();
  const allowed = [drive.root, ...functions.flatMap(f => foldersOf(f.id))
    .filter(target => target.drive === drive).map(target => target.folder)];
  if (
    file.trashed ||
    !/^(image|video)\//.test(file.mimeType) ||
    !file.parents?.some((p) => allowed.includes(p))
  ) {
    throw new DriveError("Photo not found", 404);
  }
  return { ...file, name: publicName(file), drive };
}

export const openOriginal = ({ drive, id }, range) =>
  call(drive, `${API}/${id}?alt=media&supportsAllDrives=true`, { headers: range ? { Range: range } : {} });

export async function openThumbnail(file, width) {
  if (file.thumbnailLink) {
    try {
      return await call(file.drive, file.thumbnailLink.replace(/=s\d+$/, `=s${width}`));
    } catch {
    }
  }
  if (file.mimeType.startsWith("video/")) return new Response(null, { status: 204 });
  return openOriginal(file);
}


export async function createUpload({ drive, folder }, file, origin) {
  const res = await call(drive, `${UPLOAD}?uploadType=resumable&supportsAllDrives=true&fields=id`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": file.type,
      "X-Upload-Content-Length": String(file.size),
      Origin: origin,
    },
    body: JSON.stringify({
      name: file.name, mimeType: file.type, parents: [folder],
      appProperties: { guestPrefix: "2" },
    }),
  });
  return res.headers.get("location");
}
