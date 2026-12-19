import { dhakaDateIso } from "@/lib/dse-hours";
import { mapStockRow } from "@/lib/dashboard-map";
import { buildDigestSummary, mapMacroRow } from "@/lib/digest/compute";
import { mapDailyReport } from "@/lib/digest/map";
import { fetchMarketIndex } from "@/lib/digest/market";
import { sendDailyDigest, type DigestSendSummary } from "@/lib/digest/send";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DailyReportRow, MacroRateRow, StockMasterRow } from "@/types/database";

export interface DailyDigestResult extends DigestSendSummary {
  reportDate: string;
  dsexIndex: number;
  dsexChange: number;
  turnoverCr: number;
  gainers: number;
  losers: number;
  circuitHits: number;
}

async function loadStocks(): Promise<StockMasterRow[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("stocks_master").select("*").limit(1000);
  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []).map((row) => mapStockRow(row as Record<string, unknown>));
}

async function loadMacro(): Promise<MacroRateRow | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("macro_rates")
    .select("*")
    .order("effective_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data ? mapMacroRow(data as Record<string, unknown>) : null;
}

export async function runDailyDigest(now = new Date()): Promise<DailyDigestResult> {
  const stocks = await loadStocks();
  if (stocks.length === 0) {
    throw new Error("stocks_master is empty");
  }

  const [macro, index] = await Promise.all([loadMacro(), fetchMarketIndex(stocks)]);
  const summary = buildDigestSummary(stocks, macro, index);
  const reportDate = dhakaDateIso(now);
  const admin = createAdminClient();
  const payload = {
    report_date: reportDate,
    dsex_index: index.dsexIndex,
    dsex_change: index.dsexChange,
    total_turnover_cr: index.turnoverCr,
    summary_json: summary,
  };

  const { data, error } = await admin
    .from("daily_reports")
    .upsert(payload, { onConflict: "report_date" })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to upsert daily_reports");
  }

  const report: DailyReportRow = mapDailyReport(data as Record<string, unknown>);
  const sent = await sendDailyDigest(report);

  return {
    reportDate,
    dsexIndex: report.dsex_index,
    dsexChange: report.dsex_change,
    turnoverCr: report.total_turnover_cr,
    gainers: summary.gainers.length,
    losers: summary.losers.length,
    circuitHits: summary.circuitHits.length,
    ...sent,
  };
}
