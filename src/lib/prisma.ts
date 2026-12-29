import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const cached = globalForPrisma.prisma;
// Pakai ulang instance hanya bila Prisma Client hasil generate ulang sudah memuat
// model terbaru; jika belum (mis. setelah `prisma db push` tanpa restart dev server),
// buat instance baru agar skema baru langsung dikenali.
export const prisma =
  cached && "applicationAnswer" in cached ? cached : new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Mengulang query sekali bila database Neon sedang bangun dari cold-start (P1001).
 */
export async function withDbRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isConnErr =
      msg.includes("Can't reach database server") || msg.includes("P1001");
    if (!isConnErr) throw err;
    await new Promise((r) => setTimeout(r, 700));
    return fn();
  }
}
