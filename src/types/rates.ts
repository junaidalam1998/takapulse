export type TenureKey = "3M" | "6M" | "1Y" | "3Y" | "5Y";
export type LoanProduct = "personal" | "home" | "car";
export type CalculatorTab = "invest" | "loan" | "rates";
export type RateProductFilter = "all" | "fdr" | "dps" | "tbill" | "loan";

export interface FdrRateCard {
  m3: number;
  m6: number;
  y1: number;
  y3: number;
  y5: number;
}

export interface DpsRateCard {
  y3: number;
  y5: number;
}

export interface LoanRateCard {
  rate: number;
  processingFeePercent: number;
  maxTenureMonths: number;
}

export interface BankPreset {
  id: string;
  name: string;
  fdr: FdrRateCard;
  dps: DpsRateCard;
  loans: Record<LoanProduct, LoanRateCard>;
}

export interface TBillPreset {
  d91: number;
  d182: number;
  d364: number;
  auctionDate: string;
}

export interface RatesCatalog {
  asOf: string;
  source: string;
  tbills: TBillPreset;
  banks: BankPreset[];
}

export interface BestFdrQuote {
  bankId: string;
  bankName: string;
  annualRatePercent: number;
}
