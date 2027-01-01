import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
  type RGB,
} from "pdf-lib";
import type { CvTailored, ProfileData } from "@/lib/profileStore";

/**
 * Generator CV ATS di sisi server (pdf-lib).
 * -------------------------------------------------
 * Mereplikasi struktur template `AtsCvPreview` (A4) menjadi berkas PDF asli
 * yang dapat diunggah ke S3. Bagian yang kosong pada profil tidak dicetak
 * (tanpa data contoh) agar CV hanya memuat data milik pengguna.
 * Bila tersedia `tailor` (hasil AI CV Agent), ringkasan, keahlian, lisensi,
 * dan 3 proyek terbaik memakai pilihan AI agar sesuai posisi tujuan.
 */

// Ukuran A4 dalam satuan poin (72 dpi).
const PAGE = { width: 595.28, height: 841.89 };
const MARGIN = 46;
const CONTENT_WIDTH = PAGE.width - MARGIN * 2;

const INK = rgb(0.06, 0.09, 0.16);
const BODY = rgb(0.2, 0.25, 0.33);
const MUTED = rgb(0.45, 0.5, 0.56);
const LINE = rgb(0.78, 0.82, 0.86);

export type CvPdfOptions = {
  targetRole?: string;
  targetCompany?: string;
  /** Konten hasil penyesuaian AI (opsional). */
  tailor?: CvTailored | null;
};

/** Ganti karakter di luar WinAnsi agar pdf-lib tidak gagal saat menggambar teks. */
function sanitize(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015]/g, "-")
    .replace(/\u2022/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/[^\u0020-\u00FF\n]/g, "");
}

function toBulletLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

function wrap(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

/** Penulis konten berhalaman otomatis (pindah halaman bila ruang habis). */
class CvWriter {
  private readonly doc: PDFDocument;
  private readonly regular: PDFFont;
  private readonly bold: PDFFont;
  private page: PDFPage;
  private y: number;

  constructor(doc: PDFDocument, regular: PDFFont, bold: PDFFont) {
    this.doc = doc;
    this.regular = regular;
    this.bold = bold;
    this.page = doc.addPage([PAGE.width, PAGE.height]);
    this.y = PAGE.height - MARGIN;
  }

  private newPage() {
    this.page = this.doc.addPage([PAGE.width, PAGE.height]);
    this.y = PAGE.height - MARGIN;
  }

  private ensure(space: number) {
    if (this.y - space < MARGIN) this.newPage();
  }

  /** Header identitas + kontak + foto profil (opsional). */
  header(params: {
    fullName: string;
    headline: string;
    contacts: string[];
    photo: PDFImage | null;
  }) {
    const top = PAGE.height - MARGIN;
    const photoW = 78;
    const photoH = 100;
    const gap = 18;
    const hasPhoto = Boolean(params.photo);
    const textWidth = CONTENT_WIDTH - (hasPhoto ? photoW + gap : 0);

    let cursor = top;
    cursor -= 22;
    this.page.drawText(sanitize(params.fullName.toUpperCase()), {
      x: MARGIN,
      y: cursor,
      size: 20,
      font: this.bold,
      color: INK,
    });

    if (params.headline) {
      cursor -= 18;
      this.page.drawText(sanitize(params.headline), {
        x: MARGIN,
        y: cursor,
        size: 11.5,
        font: this.bold,
        color: BODY,
      });
    }

    const contactLine = params.contacts.filter(Boolean).join("   |   ");
    if (contactLine) {
      for (const line of wrap(sanitize(contactLine), this.regular, 9, textWidth)) {
        cursor -= 13;
        this.page.drawText(line, {
          x: MARGIN,
          y: cursor,
          size: 9,
          font: this.regular,
          color: MUTED,
        });
      }
    }

    if (params.photo) {
      this.page.drawImage(params.photo, {
        x: PAGE.width - MARGIN - photoW,
        y: top - 6 - photoH,
        width: photoW,
        height: photoH,
      });
    }

    const photoBottom = hasPhoto ? top - 6 - photoH : top;
    const bottom = Math.min(cursor, photoBottom) - 10;
    this.page.drawLine({
      start: { x: MARGIN, y: bottom },
      end: { x: PAGE.width - MARGIN, y: bottom },
      thickness: 1.4,
      color: INK,
    });
    this.y = bottom - 4;
  }

  sectionTitle(text: string) {
    this.ensure(60);
    this.y -= 16;
    this.page.drawText(sanitize(text).toUpperCase(), {
      x: MARGIN,
      y: this.y - 9,
      size: 10.2,
      font: this.bold,
      color: INK,
    });
    this.page.drawLine({
      start: { x: MARGIN, y: this.y - 14 },
      end: { x: PAGE.width - MARGIN, y: this.y - 14 },
      thickness: 0.8,
      color: LINE,
    });
    this.y -= 23;
  }

  paragraph(
    text: string,
    opts?: { size?: number; color?: RGB; indent?: number }
  ) {
    const size = opts?.size ?? 10.2;
    const x = MARGIN + (opts?.indent ?? 0);
    const maxWidth = CONTENT_WIDTH - (opts?.indent ?? 0);
    const lineHeight = size + 3.4;
    for (const line of wrap(sanitize(text), this.regular, size, maxWidth)) {
      this.ensure(lineHeight);
      this.y -= lineHeight;
      this.page.drawText(line, {
        x,
        y: this.y,
        size,
        font: this.regular,
        color: opts?.color ?? BODY,
      });
    }
  }

  /** Baris judul di kiri (tebal) dan keterangan waktu/stack di kanan. */
  row(title: string, meta: string, size = 10.6) {
    this.ensure(15);
    this.y -= 15;
    const metaText = sanitize(meta);
    const metaWidth = metaText ? this.regular.widthOfTextAtSize(metaText, 9) : 0;
    const titleMax = CONTENT_WIDTH - (metaWidth ? metaWidth + 14 : 0);
    const titleLines = wrap(sanitize(title), this.bold, size, titleMax);

    this.page.drawText(titleLines[0], {
      x: MARGIN,
      y: this.y,
      size,
      font: this.bold,
      color: INK,
    });
    if (metaText) {
      this.page.drawText(metaText, {
        x: PAGE.width - MARGIN - metaWidth,
        y: this.y,
        size: 9,
        font: this.regular,
        color: MUTED,
      });
    }
    for (let i = 1; i < titleLines.length; i++) {
      this.ensure(14);
      this.y -= 14;
      this.page.drawText(titleLines[i], {
        x: MARGIN,
        y: this.y,
        size,
        font: this.bold,
        color: INK,
      });
    }
  }

  bullets(items: string[]) {
    const size = 10;
    const lineHeight = 13.4;
    for (const item of items) {
      const lines = wrap(sanitize(item), this.regular, size, CONTENT_WIDTH - 14);
      lines.forEach((line, index) => {
        this.ensure(lineHeight);
        this.y -= lineHeight;
        if (index === 0) {
          this.page.drawText("-", {
            x: MARGIN + 2,
            y: this.y,
            size,
            font: this.regular,
            color: BODY,
          });
        }
        this.page.drawText(line, {
          x: MARGIN + 14,
          y: this.y,
          size,
          font: this.regular,
          color: BODY,
        });
      });
    }
  }

  space(amount: number) {
    this.y -= amount;
  }
}

/** Unduh avatar pengguna dan daftarkan sebagai gambar PDF (null bila gagal). */
async function embedAvatar(
  doc: PDFDocument,
  url: string
): Promise<PDFImage | null> {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  try {
    const response = await fetch(trimmed, { cache: "no-store" });
    if (!response.ok) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
    return isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
  } catch {
    return null;
  }
}

/**
 * Susun PDF CV ATS dari data profil. Mengembalikan byte PDF siap diunggah.
 */
export async function generateAtsCvPdf(
  data: ProfileData,
  options: CvPdfOptions = {}
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const writer = new CvWriter(doc, regular, bold);

  const fullName = data.personal.fullName?.trim() || "Nama Pelamar";
  const headline =
    options.targetRole?.trim() || data.personal.headline?.trim() || "";
  const email = data.personal.email?.trim() || "";
  const phone = data.personal.phone?.trim() || "";
  const location = data.personal.location?.trim() || "";
  const slug = data.personal.profileSlug?.trim();
  const targetCompany = options.targetCompany?.trim() || "";
  const tailor = options.tailor ?? null;

  const projects = (tailor?.projects ?? data.projects).slice(0, 3);
  const certifications = tailor?.certifications ?? data.certifications;

  const photo = await embedAvatar(doc, data.personal.avatarUrl);

  doc.setTitle(`${fullName} - CV ATS`);
  doc.setAuthor(fullName);
  doc.setSubject(headline || "Curriculum Vitae");

  writer.header({
    fullName,
    headline,
    contacts: [
      location,
      phone,
      email,
      slug ? `keriva.id/${slug}` : "",
    ],
    photo,
  });

  // RINGKASAN PROFESIONAL
  const summaryText =
    tailor?.summary?.trim() ||
    data.summary?.trim() ||
    (headline
      ? `${headline} dengan fokus pada pengembangan solusi digital modern, antarmuka yang responsif, serta kolaborasi lintas tim untuk menghadirkan produk yang terukur.${
          targetCompany
            ? ` Siap berkontribusi sebagai ${headline} di ${targetCompany}.`
            : ""
        }`
      : "");
  if (summaryText) {
    writer.sectionTitle("Ringkasan Profesional");
    writer.paragraph(summaryText);
  }

  // PENGALAMAN KERJA
  if (data.careers.length > 0) {
    writer.sectionTitle("Pengalaman Kerja");
    data.careers.forEach((career, index) => {
      if (index > 0) writer.space(6);
      writer.row(`${career.role} - ${career.company}`, career.period);
      const bullets = career.description ? toBulletLines(career.description) : [];
      if (bullets.length > 0) {
        writer.space(3);
        writer.bullets(bullets);
      }
    });
  }

  // PROYEK & PORTOFOLIO (maksimal 3 proyek terbaik)
  if (projects.length > 0) {
    writer.sectionTitle("Proyek & Portofolio");
    projects.forEach((project, index) => {
      if (index > 0) writer.space(6);
      writer.row(project.title, project.stack);
      if (project.summary) {
        writer.space(2);
        writer.paragraph(project.summary, { size: 9.8 });
      }
    });
  }

  // PENDIDIKAN
  if (data.educations.length > 0) {
    writer.sectionTitle("Pendidikan");
    data.educations.forEach((education, index) => {
      if (index > 0) writer.space(5);
      writer.row(education.institution, education.year);
      const detail = [education.degree, education.major]
        .filter(Boolean)
        .join(" - ");
      if (detail) {
        writer.space(1);
        writer.paragraph(detail, { size: 9.8 });
      }
    });
  }

  // KEAHLIAN TEKNIS & KOMPETENSI (dipilih & diurutkan AI sesuai posisi tujuan)
  const skills = tailor
    ? tailor.skills
    : data.skills.map((skill) => skill.name).filter(Boolean);
  if (skills.length > 0) {
    writer.sectionTitle("Keahlian Teknis & Kompetensi");
    writer.paragraph(skills.join("  •  "), { size: 9.8 });
  }

  // LISENSI & SERTIFIKASI (hanya yang sejalan dengan posisi tujuan)
  if (certifications.length > 0) {
    writer.sectionTitle("Lisensi & Sertifikasi");
    writer.bullets(
      certifications.map((cert) => {
        const issuer = cert.issuer ? ` - ${cert.issuer}` : "";
        const year = cert.year ? ` (${cert.year})` : "";
        return `${cert.title}${issuer}${year}`;
      })
    );
  }

  // BAHASA
  if (data.languages.length > 0) {
    writer.sectionTitle("Bahasa");
    writer.paragraph(
      data.languages
        .map((lang) => (lang.level ? `${lang.name} (${lang.level})` : lang.name))
        .join("  •  "),
      { size: 9.8 }
    );
  }

  return doc.save();
}
