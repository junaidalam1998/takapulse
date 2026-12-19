import { Resend } from "resend";
import { digestEmailHtml, digestTelegramText } from "@/lib/digest/format";
import { parseDigestSummary } from "@/lib/digest/map";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DailyReportRow } from "@/types/database";

interface DigestRecipient {
  email: string | null;
  telegram_chat_id: string | null;
}

export interface DigestSendSummary {
  recipients: number;
  emailed: number;
  telegrammed: number;
  failed: number;
}

async function sendTelegram(chatId: string, text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    return false;
  }
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  return response.ok;
}

async function sendEmail(to: string, subject: string, html: string, text: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return false;
  }
  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "TakaPulse <beth.t@example.com>";
  const { error } = await resend.emails.send({ from, to, subject, html, text });
  return error === null;
}

export async function sendDailyDigest(report: DailyReportRow): Promise<DigestSendSummary> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("email, telegram_chat_id")
    .eq("daily_digest_enabled", true);

  if (error) {
    throw new Error(error.message);
  }

  const recipients = (data ?? []) as DigestRecipient[];
  const summary = parseDigestSummary(report.summary_json);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  const digestUrl = `${appUrl.replace(/\/$/, "")}/digest?date=${report.report_date}`;
  const text = digestTelegramText(report, summary);
  const html = digestEmailHtml(report, summary, digestUrl);
  const subject = `TakaPulse digest · ${report.report_date}`;

  let emailed = 0;
  let telegrammed = 0;
  let failed = 0;

  for (const recipient of recipients) {
    const jobs: Array<Promise<boolean>> = [];
    if (recipient.email) {
      jobs.push(sendEmail(recipient.email, subject, html, text));
    }
    if (recipient.telegram_chat_id) {
      jobs.push(sendTelegram(recipient.telegram_chat_id, text));
    }
    if (jobs.length === 0) {
      continue;
    }
    const results = await Promise.all(jobs);
    if (recipient.email && results[0]) {
      emailed += 1;
    }
    const telegramIndex = recipient.email ? 1 : 0;
    if (recipient.telegram_chat_id && results[telegramIndex]) {
      telegrammed += 1;
    }
    if (!results.some(Boolean)) {
      failed += 1;
    }
  }

  return { recipients: recipients.length, emailed, telegrammed, failed };
}
