import nodemailer from 'nodemailer';

export async function notifyOwner(subject, html) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.OWNER_NOTIFY_EMAIL) {
    console.log(`[owner-notification] ${subject}`);
    return { skipped: true };
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: `HopeBridge Website <${process.env.SMTP_USER}>`,
    to: process.env.OWNER_NOTIFY_EMAIL,
    subject,
    html,
  });
  return { sent: true };
}
