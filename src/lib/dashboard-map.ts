import { MOCK_MARKET } from "@/lib/market-data";
import type {
  AlertChannel,
  AlertCondition,
  StockMasterRow,
  UserAlertRow,
  WatchlistRow,
} from "@/types/database";
import { isAlertChannel, isAlertCondition } from "@/types/database";

export function asNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 0;
}

export function asNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const parsed = asNumber(value);
  return parsed === 0 && value !== 0 && value !== "0" ? null : parsed;
}

function asChannels(value: unknown): AlertChannel[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is AlertChannel => typeof item === "string" && isAlertChannel(item));
}

function asCondition(value: unknown): AlertCondition {
  return typeof value === "string" && isAlertCondition(value) ? value : "ABOVE";
}

export function mapStockRow(raw: Record<string, unknown>): StockMasterRow {
  return {
    ticker: String(raw.ticker ?? ""),
    company_name: String(raw.company_name ?? raw.ticker ?? ""),
    sector: raw.sector === null || raw.sector === undefined ? null : String(raw.sector),
    ltp: asNumber(raw.ltp),
    ycp: asNumber(raw.ycp),
    change_percent: asNumber(raw.change_percent),
    volume: asNumber(raw.volume),
    circuit_upper: asNumber(raw.circuit_upper),
    circuit_lower: asNumber(raw.circuit_lower),
    dividend_yield: asNullableNumber(raw.dividend_yield),
    updated_at: raw.updated_at === null || raw.updated_at === undefined ? null : String(raw.updated_at),
  };
}

export function mockStocksAsMaster(): StockMasterRow[] {
  return MOCK_MARKET.stocks.map((stock) => ({
    ticker: stock.ticker,
    company_name: stock.companyName,
    sector: stock.sector,
    ltp: stock.ltp,
    ycp: stock.ycp,
    change_percent: stock.changePercent,
    volume: stock.volume,
    circuit_upper: stock.circuitUpper,
    circuit_lower: stock.circuitLower,
    dividend_yield: stock.dividendYield,
    updated_at: `${MOCK_MARKET.asOf}T14:30:00+06:00`,
  }));
}

function nestedStock(value: unknown): StockMasterRow | null {
  if (!value) {
    return null;
  }
  if (Array.isArray(value)) {
    const first = value[0];
    return first && typeof first === "object" ? mapStockRow(first as Record<string, unknown>) : null;
  }
  if (typeof value === "object") {
    return mapStockRow(value as Record<string, unknown>);
  }
  return null;
}

export function mapAlertRow(
  raw: Record<string, unknown>,
  stocksByTicker: Map<string, StockMasterRow>,
): WatchlistRow {
  const ticker = String(raw.ticker ?? "");
  const joined = nestedStock(raw.stocks_master);
  const stock = joined ?? stocksByTicker.get(ticker) ?? null;
  const alert: UserAlertRow = {
    id: String(raw.id ?? ""),
    user_id: String(raw.user_id ?? ""),
    ticker,
    buy_price: asNullableNumber(raw.buy_price),
    condition: asCondition(raw.condition),
    target_value: asNumber(raw.target_value),
    channels: asChannels(raw.channels),
    is_active: Boolean(raw.is_active),
    is_triggered: Boolean(raw.is_triggered),
    triggered_at:
      raw.triggered_at === null || raw.triggered_at === undefined
        ? null
        : String(raw.triggered_at),
  };
  return { ...alert, stock };
}

export function formatAlertCondition(row: UserAlertRow): string {
  if (row.condition === "ABOVE") {
    return `Above ${row.target_value.toFixed(2)}`;
  }
  if (row.condition === "BELOW") {
    return `Below ${row.target_value.toFixed(2)}`;
  }
  if (row.condition === "DROP_PERCENT") {
    return `Drop ${row.target_value.toFixed(2)}%`;
  }
  return "Circuit hit";
}
