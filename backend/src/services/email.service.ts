import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter =
  env.smtpHost &&
  env.smtpUser &&
  env.smtpPass &&
  env.smtpUser !== "demo" &&
  env.smtpPass !== "demo"
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: false,
        connectionTimeout: 3000,
        greetingTimeout: 3000,
        socketTimeout: 5000,
        auth: {
          user: env.smtpUser,
          pass: env.smtpPass
        }
      })
    : null;

export const emailService = {
  async send(to: string, subject: string, text: string) {
    if (!transporter) {
      console.log(`[email demo] ${subject} -> ${to}: ${text}`);
      return;
    }

    try {
      await transporter.sendMail({
        from: env.emailFrom,
        to,
        subject,
        text
      });
    } catch (error) {
      console.error("Email delivery failed, continuing without blocking request", error);
    }
  }
};
