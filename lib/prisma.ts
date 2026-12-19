import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/app/generated/prisma";

// Singleton pattern — évite la multiplication des connexions en dev (hot reload)

function createPrismaClient() {
  const adapter = new PrismaMariaDb({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    connectionLimit: 15,
  });
  return new PrismaClient({
    adapter,
    // Secrets exclus par défaut de TOUTES les réponses Prisma, y compris via
    // `include: { user: true }`. Le code qui en a besoin les demande
    // explicitement (`select`, ou `omit: { champ: false }`).
    omit: {
      user: {
        password: true,
        resetPasswordToken: true,
        resetPasswordExpiry: true,
        verificationCode: true,
        verificationCodeExpiry: true,
      },
      recruteur: { aiApiKey: true },
    },
  });
}

const globalForPrisma = global as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
