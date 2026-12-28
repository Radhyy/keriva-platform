import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export type CompanyUser = {
  id: string;
  role: string;
};

/**
 * Mengambil user yang sedang login dan memastikan rolenya COMPANY.
 * Mengembalikan null bila belum login atau bukan akun perusahaan.
 */
export async function getCompanyUser(): Promise<CompanyUser | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true },
  });

  if (!user || user.role !== "COMPANY") return null;
  return user;
}
