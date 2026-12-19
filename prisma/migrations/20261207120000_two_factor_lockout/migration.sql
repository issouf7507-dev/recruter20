-- Colonnes requises par le plugin twoFactor de better-auth >= 1.7
ALTER TABLE `two_factor`
  ADD COLUMN `failedVerificationCount` INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN `lockedUntil` DATETIME(3) NULL;
