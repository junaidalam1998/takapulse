"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/client";

interface ChannelSettingsProps {
  userId: string;
  email: string | null;
}

export function ChannelSettings({ userId, email }: ChannelSettingsProps) {
  const [hasTin, setHasTin] = useState(true);
  const [telegramChatId, setTelegramChatId] = useState("");
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      const { data, error: loadError } = await supabase
        .from("profiles")
        .select("has_tin, telegram_chat_id, daily_digest_enabled")
        .eq("id", userId)
        .maybeSingle();

      if (cancelled) {
        return;
      }
      if (loadError) {
        setError(loadError.message);
        setLoading(false);
        return;
      }
      if (!data) {
        const { error: insertError } = await supabase.from("profiles").upsert({
          id: userId,
          email,
          has_tin: true,
          daily_digest_enabled: true,
        });
        if (insertError) {
          setError(insertError.message);
        }
        setLoading(false);
        return;
      }
      setHasTin(Boolean(data.has_tin));
      setTelegramChatId(data.telegram_chat_id ?? "");
      setDigestEnabled(Boolean(data.daily_digest_enabled));
      setLoading(false);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [userId, email]);

  async function saveSettings() {
    setSaving(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        has_tin: hasTin,
        telegram_chat_id: telegramChatId.trim() === "" ? null : telegramChatId.trim(),
        daily_digest_enabled: digestEnabled,
      })
      .eq("id", userId);
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setMessage("Channel settings saved.");
  }

  const telegramLink = `https://t.me/TakaPulseBot?start=${userId}`;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Channel settings</h2>
      <p className="mt-1 text-sm text-slate-500">
        Link Telegram, keep your e-TIN status current, and choose the 3:00 PM digest.
      </p>
      {loading ? <p className="mt-4 text-sm text-slate-500">Loading settings…</p> : null}
      {!loading ? (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="has-tin">Has e-TIN</Label>
              <p className="text-xs text-slate-500">Used for 10% vs 15% AIT on later tax views.</p>
            </div>
            <Switch id="has-tin" checked={hasTin} onCheckedChange={(checked) => setHasTin(Boolean(checked))} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="telegram-chat-id">Telegram chat ID</Label>
            <Input
              id="telegram-chat-id"
              value={telegramChatId}
              onChange={(event) => setTelegramChatId(event.target.value)}
              placeholder="Paste the chat ID from the bot"
            />
            <p className="text-xs leading-5 text-slate-500">
              Open Telegram and message{" "}
              <a className="text-emerald-700 underline" href={telegramLink} target="_blank" rel="noreferrer">
                @TakaPulseBot
              </a>
              . Tap Start so the bot can save this chat ID automatically.
            </p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label htmlFor="daily-digest">3:00 PM daily digest</Label>
              <p className="text-xs text-slate-500">Receive the one-page DSE close summary.</p>
            </div>
            <Switch
              id="daily-digest"
              checked={digestEnabled}
              onCheckedChange={(checked) => setDigestEnabled(Boolean(checked))}
            />
          </div>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
          <Button
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            disabled={saving}
            onClick={() => void saveSettings()}
          >
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
