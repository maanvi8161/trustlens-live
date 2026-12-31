// Browser-only OCR. The image is processed on the user's device and is not uploaded.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_PIXELS = 25_000_000;
export const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function validateImageMeta(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Unsupported file type. Upload a PNG, JPEG or WebP image.";
  if (file.size === 0) return "The file is empty.";
  if (file.size > MAX_IMAGE_BYTES) return "The image is too large. Maximum size is 5 MB.";
  return null;
}

/** Checks the file's first bytes, because the declared type can be wrong. */
export function hasImageSignature(b: Uint8Array): boolean {
  const png = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const jpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const webp = String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  return png || jpeg || webp;
}

export async function extractText(file: File, onProgress: (percent: number) => void) {
  const problem = validateImageMeta(file);
  if (problem) throw new Error(problem);
  if (!hasImageSignature(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
    throw new Error("This file is not a real PNG, JPEG or WebP image.");
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("The image is damaged and could not be opened.");
  }
  const pixels = bitmap.width * bitmap.height;
  bitmap.close();
  if (pixels > MAX_IMAGE_PIXELS) throw new Error("The image dimensions are too large. Crop it and try again.");

  const { createWorker } = await import("tesseract.js");
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let expired = false;
  const run = async () => {
    // All OCR files are served by this app (see scripts/copy-ocr-assets.mjs).
    worker = await createWorker("eng", 1, {
      workerPath: "/ocr/worker.min.js",
      corePath: "/ocr",
      langPath: "/ocr",
      logger: (m) => m.status === "recognizing text" && onProgress(Math.round(m.progress * 100)),
      errorHandler: () => {},
    });
    if (expired) return void (await worker.terminate());
    const { data } = await worker.recognize(file);
    return { text: data.text.trim(), confidence: data.confidence };
  };
  try {
    const result = await Promise.race([
      run(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), 90_000);
      }),
    ]);
    return result!;
  } catch {
    throw new Error("Text recognition failed or timed out. Check your connection, or type the text into the box instead.");
  } finally {
    expired = true;
    clearTimeout(timer);
    await worker?.terminate();
  }
}
