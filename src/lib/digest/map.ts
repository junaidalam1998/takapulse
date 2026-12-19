import { asNumber } from "@/lib/dashboard-map";
import type { DailyReportRow } from "@/types/database";
import type {
  DigestCircuitHit,
  DigestMacroSnapshot,
  DigestMover,
  DigestSummary,
} from "@/types/dse";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function asMover(value: unknown): DigestMover | null {
  const raw = asRecord(value);
  if (!raw) {
    return null;
  }
  const ticker = String(raw.ticker ?? "");
  if (!ticker) {
    return null;
  }
  return {
    ticker,
    companyName: String(raw.companyName ?? raw.company_name ?? ticker),
    ltp: asNumber(raw.ltp),
    changePercent: asNumber(raw.changePercent ?? raw.change_percent),
    volume: asNumber(raw.volume),
  };
}

function asCircuit(value: unknown): DigestCircuitHit | null {
  const raw = asRecord(value);
  if (!raw) {
    return null;
  }
  const ticker = String(raw.ticker ?? "");
  if (!ticker) {
    return null;
  }
  const side = raw.side === "lower" ? "lower" : "upper";
  return {
    ticker,
    companyName: String(raw.companyName ?? raw.company_name ?? ticker),
    ltp: asNumber(raw.ltp),
    circuitUpper: asNumber(raw.circuitUpper ?? raw.circuit_upper),
    circuitLower: asNumber(raw.circuitLower ?? raw.circuit_lower),
    side,
  };
}

function asMacro(value: unknown): DigestMacroSnapshot | null {
  const raw = asRecord(value);
  if (!raw) {
    return null;
  }
  return {
    tbill91d: asNumber(raw.tbill91d ?? raw.tbill_91d),
    tbill182d: asNumber(raw.tbill182d ?? raw.tbill_182d),
    tbill364d: asNumber(raw.tbill364d ?? raw.tbill_364d),
    avgBankFdr: asNumber(raw.avgBankFdr ?? raw.avg_bank_fdr),
    effectiveDate: String(raw.effectiveDate ?? raw.effective_date ?? ""),
  };
}

function asList<T>(value: unknown, mapItem: (item: unknown) => T | null): T[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map(mapItem).filter((item): item is T => item !== null);
}

export function parseDigestSummary(value: unknown): DigestSummary {
  const raw = asRecord(value) ?? {};
  return {
    gainers: asList(raw.gainers, asMover),
    losers: asList(raw.losers, asMover),
    circuitHits: asList(raw.circuitHits ?? raw.circuit_hits, asCircuit),
    issuesAdvanced: asNumber(raw.issuesAdvanced ?? raw.issues_advanced),
    issuesDeclined: asNumber(raw.issuesDeclined ?? raw.issues_declined),
    issuesUnchanged: asNumber(raw.issuesUnchanged ?? raw.issues_unchanged),
    dsexSource: raw.dsexSource === "unavailable" ? "unavailable" : "dse",
    macro: asMacro(raw.macro),
  };
}

export function mapDailyReport(raw: Record<string, unknown>): DailyReportRow {
  return {
    report_date: String(raw.report_date ?? ""),
    dsex_index: asNumber(raw.dsex_index),
    dsex_change: asNumber(raw.dsex_change),
    total_turnover_cr: asNumber(raw.total_turnover_cr),
    summary_json: raw.summary_json ?? {},
    created_at:
      raw.created_at === null || raw.created_at === undefined ? null : String(raw.created_at),
  };
}
