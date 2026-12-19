import { randomUUID } from "node:crypto";
import type { Actor } from "@/lib/api-access";
import { extractText } from "@/lib/documents/extract-text";
import { logger } from "@/lib/logger";
import { deletePrivateFile, savePrivateFile } from "@/lib/storage/private-storage";
import { documentRepository } from "./repository";
import type { CreateDocumentData } from "./types";

/**
 * Service layer for documents - Business logic
 */
export class DocumentService {
  /**
   * Get all documents for a candidate
   */
  async getDocumentsByCandidatId(candidatId: string) {
    return documentRepository.findByCandidatId(candidatId);
  }

  /**
   * Get document by ID
   */
  async getDocumentById(id: string) {
    return documentRepository.findById(id);
  }

  /**
   * Range le fichier dans le stockage privé puis crée le document.
   */
  async storeDocument(
    data: Omit<CreateDocumentData, "id" | "fileUrl" | "fileSize">,
    content: Buffer,
  ) {
    const id = randomUUID();
    const fileUrl = `/api/documents/${id}/file`;
    await savePrivateFile(id, content);

    let document;
    try {
      document = await documentRepository.create({
        ...data,
        id,
        fileUrl,
        fileSize: content.length,
      });
    } catch (error) {
      await deletePrivateFile(id);
      throw error;
    }

    // Update candidat profile if it's a CV or letter
    if (data.documentType !== "autre") {
      await documentRepository.updateCandidatFile(
        data.candidatId,
        data.documentType,
        fileUrl,
      );
    }
    return document;
  }

  /**
   * Lit le texte d'un CV ou d'une lettre. Un échec est enregistré mais ne
   * remet jamais en cause le dépôt du fichier.
   */
  async extractDocumentText(id: string, content: Buffer, mimeType: string) {
    try {
      const { statut, texte } = await extractText(content, mimeType);
      await documentRepository.saveTexte(id, statut, texte);
    } catch (error) {
      logger.error("[Documents] Extraction impossible", {
        documentId: id,
        error: String(error),
      });
      await documentRepository.saveTexte(id, "ECHEC", null);
    }
  }

  /**
   * Document lisible par cet utilisateur, sinon `null`.
   * - candidat : ses propres documents ;
   * - recruteur : les CV, comme dans la recherche CV ; les lettres et autres
   *   pièces seulement si le candidat a postulé chez lui.
   */
  async findReadable(id: string, actor: Actor) {
    const document = await documentRepository.findById(id);
    if (!document) return null;
    if (document.candidatId === actor.candidatId) return document;
    if (!actor.recruteurId) return null;
    if (document.documentType === "cv") return document;
    return (await documentRepository.hasAppliedTo(
      document.candidatId,
      actor.recruteurId,
    ))
      ? document
      : null;
  }

  /**
   * Delete a document
   */
  async deleteDocument(id: string) {
    const document = await documentRepository.findById(id);
    if (!document) {
      throw new Error("Document not found");
    }

    await documentRepository.delete(id);

    // Le profil ne doit pas garder un lien vers un fichier supprimé.
    const { candidat, documentType, fileUrl } = document;
    if (documentType !== "autre") {
      const current = documentType === "cv" ? candidat.cv : candidat.letterm;
      if (current === fileUrl) {
        await documentRepository.updateCandidatFile(
          candidat.id,
          documentType,
          await documentRepository.findLatestUrl(candidat.id, documentType),
        );
      }
    }

    // Les anciens documents sont encore chez EdgeStore, pas sur le disque.
    if (fileUrl.startsWith("/api/documents/")) await deletePrivateFile(id);
  }

  /**
   * Check if user owns the document
   */
  async checkOwnership(documentId: string, userId: string): Promise<boolean> {
    const document = await documentRepository.findById(documentId);
    return document?.candidat.userId === userId;
  }
}

export const documentService = new DocumentService();
