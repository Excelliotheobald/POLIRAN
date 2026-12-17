type CompressStep = { maxDimension: number; quality: number };

const PROFILE_STEPS: readonly CompressStep[] = [
  { maxDimension: 1024, quality: 0.85 },
  { maxDimension: 1024, quality: 0.7 },
  { maxDimension: 800, quality: 0.65 },
  { maxDimension: 640, quality: 0.55 },
];

const DOCUMENT_STEPS: readonly CompressStep[] = [
  { maxDimension: 1600, quality: 0.85 },
  { maxDimension: 1600, quality: 0.75 },
  { maxDimension: 1280, quality: 0.7 },
  { maxDimension: 1024, quality: 0.65 },
];

const PROFILE_TARGET_MAX_CHARS = 500_000;
const DOCUMENT_TARGET_MAX_CHARS = 1_500_000;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gambar tidak bisa dibaca."));
    };
    img.src = url;
  });
}

function encodeScaled(img: HTMLImageElement, maxDimension: number, quality: number): string {
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

async function compressWithSteps(
  file: File,
  steps: readonly CompressStep[],
  targetMaxChars: number,
): Promise<string> {
  const img = await loadImage(file);
  try {
    let result = "";
    for (const step of steps) {
      result = encodeScaled(img, step.maxDimension, step.quality);
      if (result.length <= targetMaxChars) return result;
    }
    return result;
  } finally {
    if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
  }
}

/**
 * Downscales and JPEG-encodes an image in the browser, stepping quality and
 * size down until the data URL fits the target, so even multi-megabyte phone
 * photos become a small avatar payload instead of being rejected.
 */
export async function compressProfilePhoto(file: File): Promise<string> {
  return compressWithSteps(file, PROFILE_STEPS, PROFILE_TARGET_MAX_CHARS);
}

/** Higher-resolution compression for identity documents that must stay readable. */
export async function compressDocumentImage(file: File): Promise<string> {
  return compressWithSteps(file, DOCUMENT_STEPS, DOCUMENT_TARGET_MAX_CHARS);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Berkas tidak bisa dibaca."));
    };
    reader.onerror = () => reject(new Error("Berkas tidak bisa dibaca."));
    reader.readAsDataURL(file);
  });
}

/**
 * Converts an uploaded e-KTP file to a data URL: PDFs pass through as-is,
 * images are compressed at document resolution.
 */
export async function fileToDocumentDataUrl(file: File): Promise<string> {
  if (file.type === "application/pdf") {
    return readFileAsDataUrl(file);
  }
  return compressDocumentImage(file);
}
