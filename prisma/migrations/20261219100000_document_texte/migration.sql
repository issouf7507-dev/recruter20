-- Texte extrait des CV et lettres, séparé de Document pour ne jamais être
-- renvoyé par erreur avec la liste des documents.
CREATE TABLE `DocumentTexte` (
    `documentId` VARCHAR(191) NOT NULL,
    `statut` ENUM('EN_ATTENTE', 'EXTRAIT', 'SANS_TEXTE', 'ECHEC') NOT NULL DEFAULT 'EN_ATTENTE',
    `texte` LONGTEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`documentId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `DocumentTexte` ADD CONSTRAINT `DocumentTexte_documentId_fkey` FOREIGN KEY (`documentId`) REFERENCES `Document`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
