import nodemailer from 'nodemailer';

const transporter = process.env.SMTP_USER
  ? nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

export async function sendMail(to, subject, text) {
  // No email settings yet? Print it in the terminal instead
  if (!transporter) {
    console.log(`\n[mail to ${to}] ${subject}\n${text}\n`);
    return;
  }
  await transporter.sendMail({ from: process.env.SMTP_USER, to, subject, text });
}