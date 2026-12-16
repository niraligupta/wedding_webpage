// Ek baar chalana hai: Google login karata hai, Drive mein folders banata hai,
// aur saari values .env.local mein likh deta hai.
import http from "node:http";
import { drives } from "../lib/drive-folders.mjs";
import fs from "node:fs";
import { randomBytes } from "node:crypto";

const ENV = ".env.local";
const PORT = 53682;
const REDIRECT = `http://127.0.0.1:${PORT}`;
const SCOPES = [
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/drive.readonly",
];
const FOLDERS = {
  DRIVE_FOLDER_HALDI: "Haldi",
  DRIVE_FOLDER_MEHENDI: "Mehendi",
  DRIVE_FOLDER_WEDDING: "Engagement & Wedding",
  DRIVE_FOLDER_SANGEET: "Sangeet",
};

if (!fs.existsSync(ENV)) fs.copyFileSync(".env.example", ENV);
let text = fs.readFileSync(ENV, "utf8");
const read = (key) => (text.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1] || "").trim().replace(/^"|"$/g, "");
const write = (key, value) => {
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  text = pattern.test(text) ? text.replace(pattern, () => line) : `${text.trimEnd()}\n${line}\n`;
  fs.writeFileSync(ENV, text);
};

const clientId = read("GOOGLE_CLIENT_ID");
const clientSecret = read("GOOGLE_CLIENT_SECRET");
if (!clientId || !clientSecret) {
  console.log(`\n${ENV} mein GOOGLE_CLIENT_ID aur GOOGLE_CLIENT_SECRET bharein, phir yeh command dobara chalayein.\n`);
  process.exit(1);
}

async function json(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || data.error?.message || `Google error ${res.status}`);
  return data;
}

async function connect(drive, previousId) {
  const label = drive.suffix ? "Backup (2/2)" : "Primary (1/2)";
  const state = randomBytes(16).toString("hex");
  const loginUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "select_account consent",
    state,
  })}`;

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const params = new URL(req.url, REDIRECT).searchParams;
      if (!params.has("state")) return res.writeHead(404).end();
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      const ok = params.get("state") === state && params.get("code");
      res.end(ok ? "Ho gaya! Yeh tab band karke terminal mein dekhein." : "Login poora nahi hua. Terminal mein dekhein.");
      server.close();
      ok ? resolve(params.get("code")) : reject(new Error(params.get("error") || "Login poora nahi hua"));
    });
    server.on("error", reject);
    server.listen(PORT, "127.0.0.1", () => {
      console.log(`\n${label} login — https://drive.google.com/drive/folders/${drive.root} ke liye account choose karein:`);
      console.log(loginUrl + "\n");
    });
  });
  const tokens = await json("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT,
      grant_type: "authorization_code",
    }),
  });
  if (!SCOPES.every((s) => tokens.scope.split(" ").includes(s))) {
    throw new Error("Login screen par dono Drive permissions tick karni hain. Command dobara chalayein.");
  }
  if (!tokens.refresh_token) throw new Error("Missing refresh token. Retry Google consent.");
  const headers = { Authorization: `Bearer ${tokens.access_token}` };
  const { user } = await json("https://www.googleapis.com/drive/v3/about?fields=user(permissionId)", { headers });
  if (!user?.permissionId || user.permissionId === previousId) {
    throw new Error("Backup ke liye doosra Gmail account choose karein.");
  }
  const api = "https://www.googleapis.com/drive/v3/files";
  const root = await json(`${api}/${drive.root}?fields=capabilities(canAddChildren),trashed`, { headers });
  if (root.trashed || !root.capabilities?.canAddChildren) {
    throw new Error(`${label} account cannot upload to this folder. Check access.`);
  }

  const createFolder = (name, parent) =>
    json("https://www.googleapis.com/drive/v3/files?fields=id", {
      method: "POST",
      headers: { Authorization: `Bearer ${tokens.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        mimeType: "application/vnd.google-apps.folder",
        ...(parent ? { parents: [parent] } : {}),
      }),
    }).then((f) => f.id);
  const query = new URLSearchParams({
    q: `'${drive.root}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id,name,capabilities(canAddChildren))", pageSize: "1000",
  });
  const { files } = await json(`${api}?${query}`, { headers });
  const settings = {};
  for (const [key, name] of Object.entries(FOLDERS)) {
    const env = key + drive.suffix;
    const existing = files.find(f => f.id === (read(env) || drive[key])) ||
      files.find(f => f.name.trim().toLowerCase() === name.toLowerCase());
    if (existing && !existing.capabilities?.canAddChildren) throw new Error(`Cannot upload to ${name}`);
    settings[env] = existing?.id || await createFolder(name, drive.root);
  }
  for (const [key, value] of Object.entries(settings)) write(key, value);
  write("GOOGLE_REFRESH_TOKEN" + drive.suffix, tokens.refresh_token);
  console.log(label + " connected.");
  return user.permissionId;
}

const primaryId = await connect(drives[0]);
await connect(drives[1], primaryId);
console.log("Setup poora hua. Dev server restart karein.");
