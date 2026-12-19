export type AlertCondition = "ABOVE" | "BELOW" | "DROP_PERCENT" | "CIRCUIT_HIT";
export type AlertChannel = "email" | "telegram" | "push";

export interface ProfileRow {
  id: string;
  email: string | null;
  has_tin: boolean;
  telegram_chat_id: string | null;
  push_subscription: Record<string, unknown> | null;
  daily_digest_enabled: boolean;
  created_at: string;
}

export interface StockMasterRow {
  ticker: string;
  company_name: string;
  sector: string | null;
  ltp: number;
  ycp: number;
  change_percent: number;
  volume: number;
  circuit_upper: number;
  circuit_lower: number;
  dividend_yield: number | null;
  updated_at: string | null;
}

export interface UserAlertRow {
  id: string;
  user_id: string;
  ticker: string;
  buy_price: number | null;
  condition: AlertCondition;
  target_value: number;
  channels: AlertChannel[];
  is_active: boolean;
  is_triggered: boolean;
  triggered_at: string | null;
}

export interface WatchlistRow extends UserAlertRow {
  stock: StockMasterRow | null;
}

export interface ProfileUpdate {
  has_tin?: boolean;
  telegram_chat_id?: string | null;
  daily_digest_enabled?: boolean;
}

export interface DailyReportRow {
  report_date: string;
  dsex_index: number;
  dsex_change: number;
  total_turnover_cr: number;
  summary_json: unknown;
  created_at: string | null;
}

export interface MacroRateRow {
  id: number;
  tbill_91d: number;
  tbill_182d: number;
  tbill_364d: number;
  avg_bank_fdr: number;
  effective_date: string;
}

export interface UserAlertInsert {
  user_id: string;
  ticker: string;
  buy_price: number | null;
  condition: AlertCondition;
  target_value: number;
  channels: AlertChannel[];
  is_active: boolean;
}

export const ALERT_CONDITIONS: readonly AlertCondition[] = [
  "ABOVE",
  "BELOW",
  "DROP_PERCENT",
  "CIRCUIT_HIT",
];

export const ALERT_CHANNELS: readonly AlertChannel[] = [
  "email",
  "telegram",
  "push",
];

export function isAlertCondition(value: string): value is AlertCondition {
  return (
    value === "ABOVE" ||
    value === "BELOW" ||
    value === "DROP_PERCENT" ||
    value === "CIRCUIT_HIT"
  );
}

export function isAlertChannel(value: string): value is AlertChannel {
  return value === "email" || value === "telegram" || value === "push";
}
