import { extractText as extractPdfText, getDocumentProxy } from "unpdf";
import WordExtractor from "word-extractor";

const MAX_PAGES = 50;
const MAX_CHARS = 200_000;
/** En dessous, un PDF est presque toujours un scan (image sans texte). */
const MIN_CHARS = 30;
const MAX_UNZIPPED_SIZE = 100 * 1024 * 1024;

export type ExtractionResult =
  | { statut: "EXTRAIT"; texte: string }
  | { statut: "SANS_TEXTE"; texte: null };

function clean(text: string): string {
  return text
    .replace(/\u0000/g, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_CHARS);
}

/** Taille décompressée annoncée par un DOCX (protection « zip bomb »). */
function unzippedSize(content: Buffer): number {
  const signature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
  let total = 0;
  let at = content.indexOf(signature);
  while (at !== -1 && at + 46 <= content.length) {
    total += content.readUInt32LE(at + 24);
    at = content.indexOf(signature, at + 46);
  }
  return total;
}

async function readPdf(content: Buffer): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(content));
  try {
    if (pdf.numPages > MAX_PAGES) {
      throw new Error(`PDF trop long (${pdf.numPages} pages)`);
    }
    const { text } = await extractPdfText(pdf, { mergePages: false });
    return text.join("\n\n");
  } finally {
    await pdf.loadingTask.destroy();
  }
}

async function readWord(content: Buffer): Promise<string> {
  if (
    content.subarray(0, 2).toString() === "PK" &&
    unzippedSize(content) > MAX_UNZIPPED_SIZE
  ) {
    throw new Error("Document Word trop volumineux une fois décompressé");
  }
  const doc = await new WordExtractor().extract(content);
  // Beaucoup de modèles de CV placent nom et contacts dans l'en-tête ou
  // dans des zones de texte, hors du corps du document.
  return [
    doc.getHeaders({ includeFooters: false }),
    doc.getBody(),
    doc.getTextboxes(),
  ].join("\n");
}

/** Extrait le texte d'un PDF, DOC ou DOCX. Lève une erreur si illisible. */
export async function extractText(
  content: Buffer,
  mimeType: string,
): Promise<ExtractionResult> {
  const raw =
    mimeType === "application/pdf"
      ? await readPdf(content)
      : await readWord(content);
  const texte = clean(raw);
  return texte.length < MIN_CHARS
    ? { statut: "SANS_TEXTE", texte: null }
    : { statut: "EXTRAIT", texte };
}
