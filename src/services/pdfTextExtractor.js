import fs from "fs";
import pdfParse from "pdf-parse";

export async function extractTextFromPdf(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);

    if (!data.text || data.text.trim().length === 0) {
      throw new Error("No text could be extracted from the PDF. The file might be image-based or corrupted.");
    }

    return data.text;
  } catch (error) {
    console.error("[PDF Extractor] Error:", error);
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
}

export function normalizeExtractedText(raw) {
  if (!raw) return "";
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

