import { Resend } from "resend";
import type { AlertChannel } from "@/types/database";

interface DispatchTarget {
  email: string | null;
  telegramChatId: string | null;
  channels: AlertChannel[];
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

async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return false;
  }
  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "TakaPulse <beth.t@example.com>";
  const { error } = await resend.emails.send({
    from,
    to,
    subject,
    text,
  });
  return error === null;
}

export async function dispatchAlert(target: DispatchTarget, text: string): Promise<boolean> {
  const jobs: Array<Promise<boolean>> = [];

  if (target.channels.includes("telegram") && target.telegramChatId) {
    jobs.push(sendTelegram(target.telegramChatId, text));
  }
  if (target.channels.includes("email") && target.email) {
    jobs.push(sendEmail(target.email, "TakaPulse DSE alert", text));
  }

  if (jobs.length === 0) {
    return false;
  }

  const results = await Promise.all(jobs);
  return results.some(Boolean);
}

export async function replyTelegram(chatId: string, text: string): Promise<void> {
  await sendTelegram(chatId, text);
}
