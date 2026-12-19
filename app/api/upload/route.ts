import { after, NextResponse } from "next/server";
import { DocumentType } from "@/app/generated/prisma";
import { requireCandidatOwner } from "@/lib/api-access";
import { badRequest, withErrorHandler } from "@/lib/api-error";
import { documentService } from "@/lib/api/documents";
import { MAX_DOCUMENT_SIZE, resolveMimeType } from "@/lib/documents/file-type";

const TOO_LARGE = "Fichier trop volumineux (10 Mo maximum)";

/**
 * POST /api/upload — dépose un document candidat dans le stockage privé.
 * multipart/form-data : file, candidatId, documentType.
 */
export const POST = withErrorHandler(async (req) => {
  // Refuse avant de charger le corps en mémoire (marge pour le multipart).
  const length = Number(req.headers.get("content-length"));
  if (!length) return badRequest("Taille du fichier manquante");
  if (length > MAX_DOCUMENT_SIZE + 64 * 1024) return badRequest(TOO_LARGE);

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const candidatId = form?.get("candidatId");
  const documentType = form?.get("documentType");

  if (!(file instanceof File) || typeof candidatId !== "string") {
    return badRequest("Champs requis : file, candidatId, documentType");
  }
  if (
    typeof documentType !== "string" ||
    !Object.hasOwn(DocumentType, documentType)
  ) {
    return badRequest("Type de document invalide");
  }
  await requireCandidatOwner(req, candidatId);

  if (file.size > MAX_DOCUMENT_SIZE) return badRequest(TOO_LARGE);
  if (file.name.length > 191) return badRequest("Nom de fichier trop long");

  const content = Buffer.from(await file.arrayBuffer());
  const type = documentType as DocumentType;
  const fileType = resolveMimeType(content, file.name, type);
  if (!fileType) {
    return badRequest(
      type === "autre"
        ? "Format accepté : PDF, DOC, DOCX, JPG ou PNG"
        : "Format accepté : PDF, DOC ou DOCX",
    );
  }

  const document = await documentService.storeDocument(
    { candidatId, fileName: file.name, fileType, documentType: type },
    content,
  );

  // Après la réponse : le candidat n'attend pas la lecture de son CV.
  if (type !== "autre") {
    after(() => documentService.extractDocumentText(document.id, content, fileType));
  }

  return NextResponse.json(
    { success: true, data: { document, url: document.fileUrl } },
    { status: 201 },
  );
});
