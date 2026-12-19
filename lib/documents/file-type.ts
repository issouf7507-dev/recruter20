import type { DocumentType } from "@/app/generated/prisma";

export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // 10 Mo

const MIME = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  png: "image/png",
} as const;

export type DocumentFormat = keyof typeof MIME;

const ALLOWED: Record<DocumentType, DocumentFormat[]> = {
  cv: ["pdf", "doc", "docx"],
  lettre: ["pdf", "doc", "docx"],
  autre: ["pdf", "doc", "docx", "jpg", "png"],
};

/**
 * Format réel du fichier, d'après son contenu. Le type annoncé par le
 * navigateur n'est pas fiable : il n'est pas utilisé.
 */
function detectFormat(content: Buffer, fileName: string): DocumentFormat | null {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (content.subarray(0, 1024).includes("%PDF-")) return "pdf";
  if (content.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (content.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  // ZIP et OLE servent à d'autres formats Office : l'extension les départage.
  if (content.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) {
    return ext === "docx" && content.includes("word/document") ? "docx" : null;
  }
  if (content.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) {
    return ext === "doc" ? "doc" : null;
  }
  return null;
}

/** Type MIME à enregistrer, ou `null` si le format n'est pas accepté. */
export function resolveMimeType(
  content: Buffer,
  fileName: string,
  documentType: DocumentType,
): string | null {
  const format = detectFormat(content, fileName);
  return format && ALLOWED[documentType].includes(format) ? MIME[format] : null;
}
