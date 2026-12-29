import { functions, MAX_UPLOAD } from "@/lib/wedding";
import { createUpload, foldersOf, isConfigured } from "@/lib/drive";

import { MEDIA_TYPES, MAX_FILE_BYTES } from "@/lib/media";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const fail = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail("Upload from the wedding website only.", 403);

  const body = await request.json().catch(() => null);
  const codes = (process.env.GUEST_UPLOAD_CODE || "").split(",").map(c => c.trim()).filter(Boolean);
  if (!codes.length) return fail("Uploads are unavailable until the family sets an upload code.", 503);
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  if (!/^[A-Za-z0-9-]+$/.test(code) || !codes.includes(code)) {
    return fail("Incorrect upload code. Please try again.", 401);
  }
  const guestName = typeof body.guestName === "string" ? body.guestName.trim().normalize("NFC") : "";
  if (guestName.length > 60 || !/\p{L}/u.test(guestName) || !/^[\p{L}\p{M}\p{N} .'’-]+$/u.test(guestName)) {
    return fail("Enter a name with at least one letter and up to 60 characters. Avoid special symbols.", 400);
  }
  const prefix = code + "_" + guestName.replace(/ +/g, "-") + "_";
  if (body.verifyOnly === true) return Response.json({ verified: true });

  const ceremony = functions.find(f => f.id === body.function);
  if (!ceremony) return fail("Choose a valid function.", 400);
  if (!(Date.now() >= ceremony.opensAt)) {
    return fail(`${ceremony.name} uploads open on ${ceremony.uploadDate} at midnight IST.`, 403);
  }

  const files = body?.files;
  if (!Array.isArray(files) || files.length < 1 || files.length > MAX_UPLOAD) {
    return fail(`Choose between 1 and ${MAX_UPLOAD} files.`, 400);
  }
  const valid = files.every(
    (f) =>
      typeof f?.name === "string" &&
      Object.values(MEDIA_TYPES).includes(f.type) &&
      Number.isInteger(f.size) &&
      f.size > 0 &&
      f.size <= MAX_FILE_BYTES,
  );
  if (!valid) return fail(`Only supported photos and videos up to 2 GB each can be uploaded.`, 400);

  const folders = foldersOf(body.function);
  if (!isConfigured() || !folders.length) {
    return fail("Photo upload is not open yet. Please try again once the celebrations begin.", 503);
  }

  const urls = new Array(files.length).fill(null);
  const canRetry = new Array(files.length).fill(false);
  let next = 0;
  const worker = async () => {
    while (next < files.length) {
      const i = next++;
      const name = files[i].name.replace(/[\\/\x00-\x1f]/g, "_").slice(-150);
      for (let j = body.backup === true ? 1 : 0; j < folders.length; j++) {
        try {
          urls[i] = await createUpload(folders[j], { ...files[i], name: prefix + name }, origin);
          if (urls[i]) {
            canRetry[i] = j + 1 < folders.length;
            break;
          }
        } catch (error) {
          console.error(error);
        }
      }
    }
  };
  await Promise.all(Array.from({ length: 10 }, worker));
  if (urls.every((u) => !u)) return fail("Google Drive did not accept the files. Please try again.", 502);
  return Response.json({ urls, canRetry }, { headers: { "Cache-Control": "no-store" } });
}
