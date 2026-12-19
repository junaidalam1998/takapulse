import mockData from "@/data/MOCK_DATA.json";
import ratesCatalog from "@/data/rates.json";
import type { DseStock, MockMarketData } from "@/types/dse";
import type { TBillTenorDays } from "@/types/finance";
import type {
  BankPreset,
  BestFdrQuote,
  LoanProduct,
  RatesCatalog,
  TenureKey,
} from "@/types/rates";

export const RATES: RatesCatalog = ratesCatalog;
export const MOCK_MARKET: MockMarketData = mockData;

export const TENURE_MONTHS: Record<TenureKey, number> = {
  "3M": 3,
  "6M": 6,
  "1Y": 12,
  "3Y": 36,
  "5Y": 60,
};

export function isTenureKey(value: string): value is TenureKey {
  return value === "3M" || value === "6M" || value === "1Y" || value === "3Y" || value === "5Y";
}

export function fdrRateForTenure(bank: BankPreset, tenure: TenureKey): number {
  if (tenure === "3M") return bank.fdr.m3;
  if (tenure === "6M") return bank.fdr.m6;
  if (tenure === "1Y") return bank.fdr.y1;
  if (tenure === "3Y") return bank.fdr.y3;
  return bank.fdr.y5;
}

export function bestFdrQuote(tenure: TenureKey): BestFdrQuote | null {
  let best: BestFdrQuote | null = null;
  for (const bank of RATES.banks) {
    const annualRatePercent = fdrRateForTenure(bank, tenure);
    if (best === null || annualRatePercent > best.annualRatePercent) {
      best = { bankId: bank.id, bankName: bank.name, annualRatePercent };
    }
  }
  return best;
}

export function bestDpsQuote(tenure: TenureKey): BestFdrQuote | null {
  if (tenure !== "3Y" && tenure !== "5Y") {
    return null;
  }
  let best: BestFdrQuote | null = null;
  for (const bank of RATES.banks) {
    const annualRatePercent = tenure === "3Y" ? bank.dps.y3 : bank.dps.y5;
    if (best === null || annualRatePercent > best.annualRatePercent) {
      best = { bankId: bank.id, bankName: bank.name, annualRatePercent };
    }
  }
  return best;
}

export function tBillTenorForHorizon(tenure: TenureKey): TBillTenorDays | null {
  if (tenure === "3M") return 91;
  if (tenure === "6M") return 182;
  if (tenure === "1Y") return 364;
  return null;
}

export function tBillYield(tenor: TBillTenorDays): number {
  if (tenor === 91) return RATES.tbills.d91;
  if (tenor === 182) return RATES.tbills.d182;
  return RATES.tbills.d364;
}

export function findBank(bankId: string): BankPreset | undefined {
  return RATES.banks.find((bank) => bank.id === bankId);
}

export function findStock(ticker: string): DseStock | undefined {
  return MOCK_MARKET.stocks.find((stock) => stock.ticker === ticker);
}

export function loanQuote(bankId: string, product: LoanProduct) {
  const bank = findBank(bankId) ?? RATES.banks[0];
  return bank.loans[product];
}
