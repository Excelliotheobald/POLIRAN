export type UploadedDocument = {
  name: string;
  dataUrl: string;
};

const DOCUMENT_DATA_URL_PATTERN =
  /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/i;

export const MAX_DOCUMENT_DATA_URL_CHARS = 7_500_000;

/** Parses and validates an uploaded document payload ({ name, dataUrl }). */
export function parseUploadedDocument(
  value: unknown,
  maxChars: number = MAX_DOCUMENT_DATA_URL_CHARS,
): UploadedDocument | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const upload = value as Record<string, unknown>;
  const name = typeof upload.name === "string" ? upload.name.trim().slice(0, 160) : "";
  const dataUrl = typeof upload.dataUrl === "string" ? upload.dataUrl : "";
  if (!name || !DOCUMENT_DATA_URL_PATTERN.test(dataUrl) || dataUrl.length > maxChars) {
    return null;
  }
  return { name, dataUrl };
}
