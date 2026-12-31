"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ACCEPTED_TYPES, extractText } from "@/lib/ocr";

type Props = {
  onStart: () => void;
  onText: (text: string) => void;
  onBusy: (busy: boolean) => void;
};

// Uses only class names already defined in page.tsx.
export default function ScreenshotUpload({ onStart, onText, onBusy }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const alive = useRef(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("PNG, JPEG OR WEBP · MAX 5 MB · ENGLISH TEXT");
  const [error, setError] = useState("");

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      onBusy(false);
    };
  }, [onBusy]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow choosing the same file again
    if (!file) return;
    setError("");
    setBusy(true);
    onBusy(true);
    onStart();
    setStatus("LOADING TEXT RECOGNITION…");
    try {
      const { text, confidence } = await extractText(file, (p) => alive.current && setStatus(`READING IMAGE… ${p}%`));
      if (!alive.current) return;
      if (text.replace(/[^\p{L}\p{N}]/gu, "").length < 4 || confidence < 40) {
        setStatus("NO RELIABLE TEXT FOUND");
        setError("The image could not be read. Try a sharper, larger screenshot, or type the text into the box.");
        return;
      }
      setStatus(`TEXT EXTRACTED BELOW · OCR CONFIDENCE ${Math.round(confidence)}% · CHECK IT FOR MISTAKES`);
      onText(text);
    } catch (problem) {
      if (!alive.current) return;
      setStatus("UPLOAD NOT PROCESSED");
      setError(problem instanceof Error ? problem.message : "The image could not be processed.");
    } finally {
      if (alive.current) {
        setBusy(false);
        onBusy(false);
      }
    }
  }

  return (
    <>
      <input ref={fileInput} type="file" accept={ACCEPTED_TYPES.join(",")} onChange={handleFile} hidden data-testid="screenshot-input" />
      <div className="console-actions" style={{ marginTop: 0, marginBottom: 12 }}>
        <button className="sample-button" type="button" disabled={busy} onClick={() => fileInput.current?.click()}>
          <span>＋</span> {busy ? "READING SCREENSHOT…" : "UPLOAD SCREENSHOT"}
        </button>
      </div>
      <div className="form-meta" role="status" style={{ marginBottom: 12 }}>
        <span>{status}</span>
      </div>
      {error && (
        <div className="preview-notice" role="alert" style={{ marginBottom: 12 }}>
          <div className="preview-icon">!</div>
          <div><strong>Screenshot not read</strong><p>{error}</p></div>
        </div>
      )}
    </>
  );
}
