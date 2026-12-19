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
