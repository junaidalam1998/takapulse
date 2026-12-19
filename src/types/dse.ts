export interface DseStock {
  ticker: string;
  companyName: string;
  sector: string;
  ltp: number;
  ycp: number;
  changePercent: number;
  volume: number;
  circuitUpper: number;
  circuitLower: number;
  dividendYield: number;
}

export interface MockMarketData {
  asOf: string;
  source: string;
  stocks: DseStock[];
}

export interface DigestMover {
  ticker: string;
  companyName: string;
  ltp: number;
  changePercent: number;
  volume: number;
}

export interface DigestCircuitHit {
  ticker: string;
  companyName: string;
  ltp: number;
  circuitUpper: number;
  circuitLower: number;
  side: "upper" | "lower";
}

export interface DigestMacroSnapshot {
  tbill91d: number;
  tbill182d: number;
  tbill364d: number;
  avgBankFdr: number;
  effectiveDate: string;
}

export interface DigestSummary {
  gainers: DigestMover[];
  losers: DigestMover[];
  circuitHits: DigestCircuitHit[];
  issuesAdvanced: number;
  issuesDeclined: number;
  issuesUnchanged: number;
  dsexSource: "dse" | "unavailable";
  macro: DigestMacroSnapshot | null;
}

export interface MarketIndexQuote {
  dsexIndex: number;
  dsexChange: number;
  turnoverCr: number;
  source: "dse" | "unavailable";
}
