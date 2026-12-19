export type TenureKey = "3M" | "6M" | "1Y" | "3Y" | "5Y";
export type FdrCompounding = "quarterly" | "simple";
export type TBillTenorDays = 91 | 182 | 364;
export type ShanchaypatraHoldYears = 1 | 2 | 3 | 4 | 5;
export type ShanchaypatraSlab = "upTo7_5Lakh" | "above7_5Lakh";
export type AitRate = 0.1 | 0.15;

export interface AitStatus {
  hasETin: boolean;
}

export interface ExciseDutyResult {
  peakBalance: number;
  months: number;
  annualDuty: number;
  yearsCharged: number;
  totalDuty: number;
}

export interface FdrInput extends AitStatus {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  compounding?: FdrCompounding;
}

export interface FdrResult {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  compounding: FdrCompounding;
  grossInterest: number;
  aitRate: AitRate;
  aitAmount: number;
  exciseDuty: number;
  netInterest: number;
  grossMaturity: number;
  netMaturity: number;
  netProfit: number;
}

export interface DpsInput extends AitStatus {
  monthlyInstallment: number;
  annualRatePercent: number;
  tenureMonths: number;
}

export interface DpsResult {
  monthlyInstallment: number;
  annualRatePercent: number;
  tenureMonths: number;
  totalDeposited: number;
  grossInterest: number;
  aitRate: AitRate;
  aitAmount: number;
  exciseDuty: number;
  netInterest: number;
  grossMaturity: number;
  netMaturity: number;
  netProfit: number;
}

export interface TBillInput extends AitStatus {
  cashAmount: number;
  annualYieldPercent: number;
  tenorDays: TBillTenorDays;
}

export interface TBillResult {
  cashAmount: number;
  annualYieldPercent: number;
  tenorDays: TBillTenorDays;
  pricePerHundred: number;
  faceValue: number;
  grossProfit: number;
  aitRate: AitRate;
  aitAmount: number;
  exciseDuty: 0;
  netProfit: number;
  netMaturity: number;
}

export interface ShanchaypatraInput extends AitStatus {
  principal: number;
  holdYears: ShanchaypatraHoldYears;
  existingHoldings?: number;
}

export interface ShanchaypatraResult {
  principal: number;
  existingHoldings: number;
  cumulativeHolding: number;
  slab: ShanchaypatraSlab;
  holdYears: ShanchaypatraHoldYears;
  annualRatePercent: number;
  grossProfit: number;
  aitRate: AitRate;
  aitAmount: number;
  exciseDuty: 0;
  netProfit: number;
  netMaturity: number;
}

export interface LoanInput {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  processingFeePercent: number;
}

export interface AmortizationRow {
  month: number;
  openingBalance: number;
  emi: number;
  interest: number;
  principal: number;
  closingBalance: number;
}

export interface LoanResult {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  processingFeePercent: number;
  emi: number;
  processingFee: number;
  vatOnProcessingFee: number;
  totalUpfrontFees: number;
  netDisbursedCash: number;
  totalInterest: number;
  totalRepayment: number;
  trueCost: number;
  schedule: AmortizationRow[];
}

export interface DseFeeOverrides {
  brokerageRate?: number;
  cdblRate?: number;
  cdblMinimum?: number;
}

export interface DseTradeInput {
  quantity: number;
  buyPrice: number;
  sellPrice: number;
  fees?: DseFeeOverrides;
}

export interface DseTradeResult {
  quantity: number;
  buyPrice: number;
  sellPrice: number;
  brokerageRate: number;
  cdblRate: number;
  cdblMinimum: number;
  buyTradeValue: number;
  sellTradeValue: number;
  buyBrokerage: number;
  sellBrokerage: number;
  buyCdblFee: number;
  sellCdblFee: number;
  totalBuyCost: number;
  netSellProceeds: number;
  breakEvenPrice: number;
  netProfit: number;
  netProfitPercent: number;
}
