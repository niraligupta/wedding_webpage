"use client";
import { useEffect, useRef, useState } from "react";
import { functions, MAX_UPLOAD } from "@/lib/wedding";

import { MAX_FILE_BYTES, MEDIA_TYPES, typeOf } from "@/lib/media";

function put(url, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", typeOf(file));
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error()));
    xhr.onerror = () => reject(new Error());
    xhr.send(file);
  });
}

export default function UploadDialog({ initial, onClose, onUploaded }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const [fn, setFn] = useState(initial);
  const [now, setNow] = useState(Date.now);
  const selected = functions.find(f => f.id === fn);
  const open = now >= selected.opensAt;
  const anyOpen = functions.some(f => now >= f.opensAt);

  useEffect(() => {
    const next = Math.min(...functions.map(f => f.opensAt).filter(t => t > now));
    if (!Number.isFinite(next)) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(next - Date.now(), 86400000));
    return () => clearTimeout(timer);
  }, [now]);
  const [files, setFiles] = useState([]);
  const [code, setCode] = useState("");
  const [guestName, setGuestName] = useState("");
  const canVerify = Boolean(code.trim() && guestName.trim());
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const [finished, setFinished] = useState(0);
  const busy = progress !== null;

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  useEffect(() => {
    if (!busy) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  function pick(list) {
    const chosen = [...list];
    input.current.value = "";
    if (!chosen.length) return;
    setFinished(0);
    const good = chosen.filter((f) => typeOf(f) && f.size > 0 && f.size <= MAX_FILE_BYTES);
    if (good.length > MAX_UPLOAD) {
      setFiles([]);
      setError(`You chose ${good.length} files. Choose up to ${MAX_UPLOAD} at a time.`);
      return;
    }
    setFiles(good);
    const skipped = chosen.length - good.length;
    setError(skipped ? `${skipped} file${skipped > 1 ? "s" : ""} skipped. Only supported photos or videos up to 2 GB each can be uploaded.` : "");
  }

  async function verify(event) {
    event.preventDefault();
    if (checking || !canVerify) return;
    setChecking(true);
    setError("");
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, guestName, verifyOnly: true }),
      });
      const data = await res.json();
      if (res.ok && data.verified === true) setVerified(true);
      else setError(data.error || "Could not verify the code. Please try again.");
    } catch {
      setError("Could not verify the code. Check your connection and try again.");
    } finally {
      setChecking(false);
    }
  }

  async function upload(event) {
    event.preventDefault();
    if (!verified || !open || !files.length || busy) return;
    setError("");
    setProgress(0);
    const failed = [];
    try {
      const sessions = (batch, backup = false) => fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          function: fn,
          backup,
          code,
          guestName,
          files: batch.map((f) => ({ name: f.name, type: typeOf(f), size: f.size })),
        }),
      });
      const res = await sessions(files);
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 503) setVerified(false);
        setError(data.error);
        return;
      }

      const total = files.reduce((sum, f) => sum + f.size, 0);
      const sent = files.map(() => 0);
      let next = 0;
      const worker = async () => {
        while (next < files.length) {
          const i = next++;
          try {
            if (!data.urls[i]) throw new Error();
            const progress = (loaded) => {
              sent[i] = Math.min(loaded, files[i].size);
              setProgress(sent.reduce((a, b) => a + b, 0) / total);
            };
            try {
              await put(data.urls[i], files[i], progress);
            } catch (error) {
              if (!data.canRetry[i]) throw error;
              progress(0);
              const backup = await sessions([files[i]], true);
              if (!backup.ok) throw error;
              const { urls } = await backup.json();
              await put(urls[0], files[i], progress);
            }
          } catch {
            failed.push(files[i]);
          }
        }
      };
      await Promise.all([worker(), worker(), worker()]);

      const ok = files.length - failed.length;
      setFiles(failed);
      setFinished(ok);
      if (failed.length) setError(`${failed.length} could not be uploaded. Press Upload to try them again.`);
      if (ok) onUploaded(fn);
    } catch {
      setError("The upload did not start. Check your internet and try again.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="upload"
      aria-labelledby="upload-title"
      onCancel={(e) => busy && e.preventDefault()}
      onClose={onClose}
    >
      <form onSubmit={verified ? upload : verify}>
        <h3 id="upload-title">Upload photos & videos</h3>

        {!verified && (
          <>
            <label htmlFor="upload-code">Upload code</label>
            <input id="upload-code" type="password" placeholder="Enter the code shared by the family"
              value={code} readOnly={checking} autoComplete="off" required
              onChange={(e) => { setCode(e.target.value); setError(""); }} />
            <label htmlFor="guest-name">Enter your name</label>
            <input id="guest-name" type="text" autoComplete="name" maxLength={60} required
              value={guestName} readOnly={checking}
              onChange={(e) => { setGuestName(e.target.value); setError(""); }} />
          </>
        )}

        <label htmlFor="upload-function">Which function are these from?</label>
        <select id="upload-function" value={fn} disabled={!verified || !anyOpen || busy} onChange={(e) => setFn(e.target.value)}>
          {functions.map((f) => (
            <option key={f.id} value={f.id} disabled={now < f.opensAt}>
              {f.name}{now < f.opensAt ? ` (opens ${f.day} ${f.month})` : ""}
            </option>
          ))}
        </select>
        {!open && <p role="status">{selected.name} uploads open on {selected.uploadDate} at midnight IST.</p>}

        <input
          ref={input}
          id="upload-files"
          className="file-input"
          type="file"
          accept={Object.keys(MEDIA_TYPES).map((ext) => `.${ext}`).join(",")}
          multiple
          disabled={!verified || !open || busy}
          onChange={(e) => pick(e.target.files)}
        />
        <label htmlFor="upload-files" className="drop">
          <b>{files.length ? `${files.length} file${files.length > 1 ? "s" : ""} chosen` : "Choose photos & videos"}</b>
          <span>{files.length ? "Tap to choose different ones" : `1 to ${MAX_UPLOAD} files at a time · 2 GB per file`}</span>
        </label>

        {finished > 0 && (
          <p className="ok" role="status">{finished} photo{finished > 1 ? "s" : ""} uploaded. Thank you!</p>
        )}
        {error && <p className="err" role="alert">{error}</p>}
        {busy && (
          <p className="sending">
            <progress value={progress} max="1" aria-label="Upload progress" />
            Uploading {Math.round(progress * 100)}%. Keep this page open.
          </p>
        )}

        <div className="actions">
          <button type="button" className="button" disabled={busy} onClick={() => dialog.current.close()}>Close</button>
          {verified ? (
            <button className="button solid" disabled={!open || busy || !files.length}>Upload</button>
          ) : (
            <button className="button solid" disabled={checking || !canVerify}>
              {checking ? "Checking…" : "Verify code"}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
