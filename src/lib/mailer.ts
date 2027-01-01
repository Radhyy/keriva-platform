import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error(
      "Konfigurasi SMTP_USER atau SMTP_PASS belum diatur di .env."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const DEFAULT_FOOTER =
  "Anda dapat melihat detail jadwal dan melakukan konfirmasi kehadiran melalui halaman Lamaran Saya di platform Keriva.";

function buildHtmlEmail(
  body: string,
  companyName?: string | null,
  options?: {
    actionUrl?: string | null;
    actionLabel?: string | null;
    footerNote?: string | null;
  }
) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((block) => {
      const safe = escapeHtml(block.trim()).replace(/\n/g, "<br />");
      return `<p style="margin:0 0 14px;line-height:1.65;color:#334155;font-size:14px;">${safe}</p>`;
    })
    .join("");

  const senderBadge = escapeHtml(companyName || "Tim Rekrutmen Keriva");
  const actionUrl = options?.actionUrl?.trim();
  const actionLabel = options?.actionLabel?.trim() || "Buka di Keriva";
  const actionBlock = actionUrl
    ? `<tr>
      <td style="padding:0 28px 24px;">
        <a href="${escapeHtml(actionUrl)}" style="display:inline-block;background:#2563eb;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 22px;border-radius:10px;">${escapeHtml(actionLabel)}</a>
        <p style="margin:12px 0 0;font-size:12px;line-height:1.6;color:#64748b;word-break:break-all;">
          Jika tombol di atas tidak berfungsi, salin tautan berikut ke peramban Anda:<br />
          <a href="${escapeHtml(actionUrl)}" style="color:#2563eb;">${escapeHtml(actionUrl)}</a>
        </p>
      </td>
    </tr>`
    : "";
  const footerNote = escapeHtml(options?.footerNote?.trim() || DEFAULT_FOOTER);

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="padding:20px 28px;background:#0f172a;color:#ffffff;">
        <div style="font-size:16px;font-weight:700;letter-spacing:-0.01em;">Keriva Recruitment</div>
        <div style="margin-top:4px;font-size:12px;color:#cbd5e1;">Pemberitahuan dari ${senderBadge}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        ${paragraphs}
      </td>
    </tr>
    ${actionBlock}
    <tr>
      <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
        ${footerNote}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Mengirim email transaksional Keriva (undangan wawancara, pemberitahuan status,
 * dll.) lewat Gmail SMTP. Bila `actionUrl` diisi, email menyertakan tombol
 * tautan ke halaman website terkait sekaligus pengingat pada footer.
 */
export async function sendKerivaEmail(params: {
  to: string;
  subject: string;
  body: string;
  replyTo?: string | null;
  companyName?: string | null;
  actionUrl?: string | null;
  actionLabel?: string | null;
  footerNote?: string | null;
}) {
  const transporter = getTransporter();
  const fromAddress =
    process.env.SMTP_FROM ||
    `Keriva Recruitment <${process.env.SMTP_USER}>`;

  const actionUrl = params.actionUrl?.trim();
  const textBody = actionUrl
    ? `${params.body}\n\n${params.actionLabel?.trim() || "Buka tautan"}: ${actionUrl}`
    : params.body;

  const info = await transporter.sendMail({
    from: fromAddress,
    to: params.to,
    replyTo: params.replyTo || undefined,
    subject: params.subject,
    text: textBody,
    html: buildHtmlEmail(params.body, params.companyName, {
      actionUrl,
      actionLabel: params.actionLabel,
      footerNote: params.footerNote,
    }),
  });

  return {
    messageId: info.messageId,
    accepted: info.accepted,
  };
}

export async function verifySmtpConnection() {
  const transporter = getTransporter();
  return transporter.verify();
}
