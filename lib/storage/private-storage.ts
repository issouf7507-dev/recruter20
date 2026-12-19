import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Stockage privé des documents candidats, sur le disque du serveur.
 *
 * Les fichiers ne sont jamais servis directement : seule la route
 * /api/documents/[id]/file les lit, après contrôle d'accès. Le nom sur disque
 * est l'identifiant du document, jamais le nom envoyé par l'utilisateur.
 */
function storageRoot(): string {
  const configured = process.env.PRIVATE_STORAGE_DIR;
  if (configured) {
    if (!path.isAbsolute(configured)) {
      throw new Error("PRIVATE_STORAGE_DIR doit être un chemin absolu");
    }
    return configured;
  }
  // En production, un dossier dans l'app serait perdu si l'app est réinstallée.
  if (process.env.NODE_ENV === "production") {
    throw new Error("PRIVATE_STORAGE_DIR est requis en production");
  }
  return path.join(/* turbopackIgnore: true */ process.cwd(), ".storage");
}

function documentPath(id: string): string {
  if (!/^[a-z0-9-]{10,64}$/i.test(id)) {
    throw new Error("Identifiant de document invalide");
  }
  return path.join(storageRoot(), "documents", id);
}

export async function savePrivateFile(id: string, content: Buffer) {
  const file = documentPath(id);
  await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  // `wx` : refuse d'écraser un fichier existant.
  await writeFile(file, content, { mode: 0o600, flag: "wx" });
}

/** Contenu du fichier, ou `null` s'il n'existe pas sur le disque. */
export async function readPrivateFile(id: string): Promise<Buffer | null> {
  try {
    return await readFile(documentPath(id));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function deletePrivateFile(id: string) {
  await rm(documentPath(id), { force: true });
}
