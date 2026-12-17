import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseUploadedDocument } from "@/lib/documents";

const pdfDataUrl = "data:application/pdf;base64,JVBERi0xLjQK";
const pngDataUrl =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=";

describe("parseUploadedDocument", () => {
  it("accepts PDF and image documents", () => {
    assert.deepEqual(parseUploadedDocument({ name: "ktp.pdf", dataUrl: pdfDataUrl }), {
      name: "ktp.pdf",
      dataUrl: pdfDataUrl,
    });
    assert.equal(parseUploadedDocument({ name: "ktp.png", dataUrl: pngDataUrl })?.name, "ktp.png");
  });

  it("rejects other mime types and malformed payloads", () => {
    assert.equal(
      parseUploadedDocument({ name: "ktp.exe", dataUrl: "data:application/x-msdownload;base64,AA==" }),
      null,
    );
    assert.equal(parseUploadedDocument({ name: "", dataUrl: pngDataUrl }), null);
    assert.equal(parseUploadedDocument({ name: "ktp.png", dataUrl: "bukan-data-url" }), null);
    assert.equal(parseUploadedDocument(null), null);
    assert.equal(parseUploadedDocument("ktp.pdf"), null);
  });

  it("rejects payloads above the size cap", () => {
    const huge = `data:application/pdf;base64,${"A".repeat(7_500_001)}`;
    assert.equal(parseUploadedDocument({ name: "big.pdf", dataUrl: huge }), null);
  });
});
