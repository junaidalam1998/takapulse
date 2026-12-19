import type { MarketIndexQuote } from "@/types/dse";
import type { StockMasterRow } from "@/types/database";

const DSE_HOME_URLS = ["https://old.dsebd.org/", "https://dsebd.org/"] as const;
const DSEX_PATTERN =
  /DSE(?:<font[^>]*>)?X(?:<\/font>)? Index<\/div>\s*<div class="m_col-2">\s*([-\d.]+)\s*<\/div>\s*<div class="m_col-3">\s*([-\d.]+)/i;
const TURNOVER_PATTERN =
  /Total Value in Taka \(mn\)<\/div>[\s\S]*?<div class="m_col-wid2 colorlight">\s*([-\d.]+)/i;

function parseNumber(value: string | undefined): number | null {
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function turnoverFromStocks(stocks: readonly StockMasterRow[]): number {
  const taka = stocks.reduce((sum, stock) => {
    if (stock.ltp <= 0 || stock.volume <= 0) {
      return sum;
    }
    return sum + stock.ltp * stock.volume;
  }, 0);
  return Math.round((taka / 10_000_000) * 100) / 100;
}

async function fetchHtml(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "TakaPulseDigest/1.0" },
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  }
}

export async function fetchMarketIndex(
  stocks: readonly StockMasterRow[],
): Promise<MarketIndexQuote> {
  for (const url of DSE_HOME_URLS) {
    const html = await fetchHtml(url);
    if (!html) {
      continue;
    }
    const dsexMatch = html.match(DSEX_PATTERN);
    const turnoverMatch = html.match(TURNOVER_PATTERN);
    const dsexIndex = parseNumber(dsexMatch?.[1]);
    const dsexChange = parseNumber(dsexMatch?.[2]);
    const turnoverMn = parseNumber(turnoverMatch?.[1]);
    if (dsexIndex !== null && dsexChange !== null && turnoverMn !== null) {
      return {
        dsexIndex: Math.round(dsexIndex * 100) / 100,
        dsexChange: Math.round(dsexChange * 100) / 100,
        turnoverCr: Math.round((turnoverMn / 10) * 100) / 100,
        source: "dse",
      };
    }
  }

  return {
    dsexIndex: 0,
    dsexChange: 0,
    turnoverCr: turnoverFromStocks(stocks),
    source: "unavailable",
  };
}
