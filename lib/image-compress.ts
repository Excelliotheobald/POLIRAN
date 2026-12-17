const COMPRESS_STEPS = [
  { maxDimension: 1024, quality: 0.85 },
  { maxDimension: 1024, quality: 0.7 },
  { maxDimension: 800, quality: 0.65 },
  { maxDimension: 640, quality: 0.55 },
] as const;

const TARGET_MAX_CHARS = 500_000;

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

/**
 * Downscales and JPEG-encodes an image in the browser, stepping quality and
 * size down until the data URL fits the target, so even multi-megabyte phone
 * photos become a small avatar payload instead of being rejected.
 */
export async function compressProfilePhoto(file: File): Promise<string> {
  const img = await loadImage(file);
  try {
    let result = "";
    for (const step of COMPRESS_STEPS) {
      result = encodeScaled(img, step.maxDimension, step.quality);
      if (result.length <= TARGET_MAX_CHARS) return result;
    }
    return result;
  } finally {
    if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
  }
}
