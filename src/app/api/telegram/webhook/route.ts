import { replyTelegram } from "@/lib/alerts/dispatch";
import { createAdminClient } from "@/lib/supabase/admin";

interface TelegramChat {
  id: number;
}

interface TelegramMessage {
  text?: string;
  chat: TelegramChat;
}

interface TelegramUpdate {
  message?: TelegramMessage;
}

const START_PATTERN = /^\/start(?:@\w+)?(?:\s+([0-9a-f-]{36}))?$/i;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const message = update.message;
  const text = message?.text?.trim() ?? "";
  const chatId = message?.chat.id;
  if (!message || chatId === undefined) {
    return Response.json({ ok: true, ignored: true });
  }

  const match = START_PATTERN.exec(text);
  if (!match) {
    return Response.json({ ok: true, ignored: true });
  }

  const userId = match[1];
  if (!userId || !UUID_PATTERN.test(userId)) {
    await replyTelegram(
      String(chatId),
      "Open TakaPulse Channel Settings and tap Connect Telegram so this chat can be linked to your account.",
    );
    return Response.json({ ok: true, linked: false });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ telegram_chat_id: String(chatId) })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    await replyTelegram(String(chatId), "No TakaPulse profile matched that start link.");
    return Response.json({ ok: true, linked: false });
  }

  await replyTelegram(
    String(chatId),
    `Telegram is linked. Your chat ID is ${chatId}. DSE alerts will arrive here.`,
  );
  return Response.json({ ok: true, linked: true });
}

export async function GET() {
  return Response.json({ ok: true, service: "takapulse-telegram-webhook" });
}
