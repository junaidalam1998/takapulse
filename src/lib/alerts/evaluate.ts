import { asNumber } from "@/lib/dashboard-map";
import { alertMessage, isAlertTriggered } from "@/lib/alerts/conditions";
import { dispatchAlert } from "@/lib/alerts/dispatch";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AlertChannel, AlertCondition } from "@/types/database";
import { isAlertChannel, isAlertCondition } from "@/types/database";

interface NestedStock {
  ltp: unknown;
  ycp: unknown;
  change_percent: unknown;
  circuit_upper: unknown;
  circuit_lower: unknown;
}

interface NestedProfile {
  email: string | null;
  telegram_chat_id: string | null;
}

interface AlertJoinRow {
  id: string;
  ticker: string;
  condition: string;
  target_value: unknown;
  channels: unknown;
  stocks_master: NestedStock | NestedStock[] | null;
  profiles: NestedProfile | NestedProfile[] | null;
}

export interface EvaluateSummary {
  scanned: number;
  triggered: number;
  skipped: number;
  failed: number;
}

function first<T>(value: T | T[] | null): T | null {
  if (!value) {
    return null;
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function channelsOf(value: unknown): AlertChannel[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is AlertChannel => typeof item === "string" && isAlertChannel(item));
}

export async function evaluateActiveAlerts(): Promise<EvaluateSummary> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("user_alerts")
    .select(
      "id, ticker, condition, target_value, channels, stocks_master(ltp, ycp, change_percent, circuit_upper, circuit_lower), profiles(email, telegram_chat_id)",
    )
    .eq("is_active", true)
    .eq("is_triggered", false);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as AlertJoinRow[];
  const summary: EvaluateSummary = { scanned: rows.length, triggered: 0, skipped: 0, failed: 0 };

  for (const row of rows) {
    const stock = first(row.stocks_master);
    const profile = first(row.profiles);
    if (!stock || !isAlertCondition(row.condition)) {
      summary.skipped += 1;
      continue;
    }

    const condition: AlertCondition = row.condition;
    const quote = {
      ltp: asNumber(stock.ltp),
      ycp: asNumber(stock.ycp),
      changePercent: asNumber(stock.change_percent),
      circuitUpper: asNumber(stock.circuit_upper),
      circuitLower: asNumber(stock.circuit_lower),
    };
    const targetValue = asNumber(row.target_value);
    if (!isAlertTriggered(condition, targetValue, quote)) {
      summary.skipped += 1;
      continue;
    }

    const text = alertMessage(row.ticker, condition, targetValue, quote);
    const delivered = await dispatchAlert(
      {
        email: profile?.email ?? null,
        telegramChatId: profile?.telegram_chat_id ?? null,
        channels: channelsOf(row.channels),
      },
      text,
    );

    if (!delivered) {
      summary.failed += 1;
      continue;
    }

    const { error: updateError } = await supabase
      .from("user_alerts")
      .update({ is_triggered: true, triggered_at: new Date().toISOString() })
      .eq("id", row.id);

    if (updateError) {
      summary.failed += 1;
      continue;
    }
    summary.triggered += 1;
  }

  return summary;
}
