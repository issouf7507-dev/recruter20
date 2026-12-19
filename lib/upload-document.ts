/** Envoie un document candidat vers le stockage privé (côté navigateur). */
export async function uploadDocument(
  file: File,
  candidatId: string,
  documentType: "cv" | "lettre" | "autre",
): Promise<void> {
  const body = new FormData();
  body.append("file", file);
  body.append("candidatId", candidatId);
  body.append("documentType", documentType);

  const res = await fetch("/api/upload", { method: "POST", body });
  if (res.ok) return;
  // Le proxy peut répondre en HTML (ex. 413) : pas toujours du JSON.
  const json = await res.json().catch(() => null);
  throw new Error(
    json?.error ??
      (res.status === 413
        ? "Fichier trop volumineux"
        : "Impossible d'envoyer le document"),
  );
}
