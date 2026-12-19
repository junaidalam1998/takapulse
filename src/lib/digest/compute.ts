import { asNumber } from "@/lib/dashboard-map";
import type { MacroRateRow, StockMasterRow } from "@/types/database";
import type {
  DigestCircuitHit,
  DigestMacroSnapshot,
  DigestMover,
  DigestSummary,
  MarketIndexQuote,
} from "@/types/dse";

function toMover(stock: StockMasterRow): DigestMover {
  return {
    ticker: stock.ticker,
    companyName: stock.company_name,
    ltp: stock.ltp,
    changePercent: stock.change_percent,
    volume: stock.volume,
  };
}

function traded(stock: StockMasterRow): boolean {
  return stock.ltp > 0 && stock.ycp > 0;
}

function circuitHit(stock: StockMasterRow): DigestCircuitHit | null {
  if (stock.ltp <= 0 || stock.circuit_upper <= 0 || stock.circuit_lower <= 0) {
    return null;
  }
  if (stock.ltp >= stock.circuit_upper) {
    return {
      ticker: stock.ticker,
      companyName: stock.company_name,
      ltp: stock.ltp,
      circuitUpper: stock.circuit_upper,
      circuitLower: stock.circuit_lower,
      side: "upper",
    };
  }
  if (stock.ltp <= stock.circuit_lower) {
    return {
      ticker: stock.ticker,
      companyName: stock.company_name,
      ltp: stock.ltp,
      circuitUpper: stock.circuit_upper,
      circuitLower: stock.circuit_lower,
      side: "lower",
    };
  }
  return null;
}

export function mapMacroRow(raw: Record<string, unknown>): MacroRateRow {
  return {
    id: asNumber(raw.id),
    tbill_91d: asNumber(raw.tbill_91d),
    tbill_182d: asNumber(raw.tbill_182d),
    tbill_364d: asNumber(raw.tbill_364d),
    avg_bank_fdr: asNumber(raw.avg_bank_fdr),
    effective_date: String(raw.effective_date ?? ""),
  };
}

function toMacroSnapshot(row: MacroRateRow | null): DigestMacroSnapshot | null {
  if (!row) {
    return null;
  }
  return {
    tbill91d: row.tbill_91d,
    tbill182d: row.tbill_182d,
    tbill364d: row.tbill_364d,
    avgBankFdr: row.avg_bank_fdr,
    effectiveDate: row.effective_date,
  };
}

export function buildDigestSummary(
  stocks: readonly StockMasterRow[],
  macro: MacroRateRow | null,
  index: MarketIndexQuote,
): DigestSummary {
  const live = stocks.filter(traded);
  const ranked = [...live].sort((left, right) => right.change_percent - left.change_percent);
  const circuitHits = live
    .map(circuitHit)
    .filter((hit): hit is DigestCircuitHit => hit !== null)
    .sort((left, right) => left.ticker.localeCompare(right.ticker));

  return {
    gainers: ranked.slice(0, 5).map(toMover),
    losers: ranked.slice(-5).reverse().map(toMover),
    circuitHits,
    issuesAdvanced: live.filter((stock) => stock.change_percent > 0).length,
    issuesDeclined: live.filter((stock) => stock.change_percent < 0).length,
    issuesUnchanged: live.filter((stock) => stock.change_percent === 0).length,
    dsexSource: index.source,
    macro: toMacroSnapshot(macro),
  };
}
