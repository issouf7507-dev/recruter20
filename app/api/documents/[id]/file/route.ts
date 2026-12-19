import { documentService } from "@/lib/api/documents";
import { requireActor } from "@/lib/api-access";
import { notFound, withErrorHandler } from "@/lib/api-error";
import { readPrivateFile } from "@/lib/storage/private-storage";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/documents/[id]/file — lit un document privé, après contrôle d'accès. */
export const GET = withErrorHandler(async (req, ctx) => {
  const { id } = await (ctx as Ctx).params;
  const actor = await requireActor(req);
  const document = await documentService.findReadable(id, actor);
  // Même réponse que le document soit absent ou interdit.
  if (!document) return notFound("Document");

  const content = await readPrivateFile(document.id);
  if (!content) return notFound("Fichier");

  const inline =
    document.fileType === "application/pdf" ||
    document.fileType.startsWith("image/");
  return new Response(new Uint8Array(content), {
    headers: {
      "Content-Type": document.fileType,
      "Content-Length": String(content.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeFileName(document.fileName)}`,
      "Cache-Control": "private, no-store",
    },
  });
});

function encodeFileName(name: string) {
  return encodeURIComponent(name.toWellFormed()).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}
