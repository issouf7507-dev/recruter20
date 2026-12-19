import prisma from "@/lib/prisma";
import type { ExtractionStatut } from "@/app/generated/prisma";
import type { Document, CreateDocumentData } from "./types";

/**
 * Repository for documents - Database operations
 */
export class DocumentRepository {
  /**
   * Find all documents for a candidate
   */
  async findByCandidatId(candidatId: string): Promise<Document[]> {
    return prisma.document.findMany({
      where: { candidatId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Find document by ID with candidat relation
   */
  async findById(id: string) {
    return prisma.document.findUnique({
      where: { id },
      include: {
        candidat: true,
      },
    });
  }

  /**
   * Create a new document
   */
  async create(data: CreateDocumentData): Promise<Document> {
    return prisma.document.create({
      data: {
        id: data.id,
        candidatId: data.candidatId,
        fileName: data.fileName,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        fileSize: data.fileSize,
        documentType: data.documentType,
        // Une pièce « autre » n'est pas lue par le matching.
        texte: data.documentType === "autre" ? undefined : { create: {} },
      },
    });
  }

  /**
   * Delete a document
   */
  async delete(id: string): Promise<void> {
    await prisma.document.delete({
      where: { id },
    });
  }

  /** Enregistre le résultat de l'extraction (sans effet si le document a été supprimé). */
  async saveTexte(
    documentId: string,
    statut: ExtractionStatut,
    texte: string | null,
  ) {
    await prisma.documentTexte.updateMany({
      where: { documentId },
      data: { statut, texte },
    });
  }

  async hasAppliedTo(candidatId: string, recruteurId: string) {
    const application = await prisma.application.findFirst({
      where: { candidatId, deletedAt: null, jobOffer: { recruteurId } },
      select: { id: true },
    });
    return application !== null;
  }

  /** Dernier fichier restant de ce type, pour remplacer celui qu'on supprime. */
  async findLatestUrl(candidatId: string, type: "cv" | "lettre") {
    const document = await prisma.document.findFirst({
      where: { candidatId, documentType: type },
      orderBy: { createdAt: "desc" },
      select: { fileUrl: true },
    });
    return document?.fileUrl ?? null;
  }

  /**
   * Update candidat CV or letter URL
   */
  async updateCandidatFile(
    candidatId: string,
    type: "cv" | "lettre",
    url: string | null
  ) {
    return prisma.candidat.update({
      where: { id: candidatId },
      data: type === "cv" ? { cv: url } : { letterm: url },
    });
  }
}

export const documentRepository = new DocumentRepository();
