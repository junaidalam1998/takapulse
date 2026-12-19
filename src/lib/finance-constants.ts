import type {
  AitRate,
  ShanchaypatraHoldYears,
  ShanchaypatraSlab,
} from "@/types/finance";

export const AIT_RATE_WITH_ETIN: AitRate = 0.1;
export const AIT_RATE_WITHOUT_ETIN: AitRate = 0.15;
export const LOAN_PROCESSING_VAT_RATE = 0.15;
export const DSE_BROKERAGE_RATE = 0.0035;
export const DSE_CDBL_RATE = 0.00015;
export const DSE_CDBL_MINIMUM = 5;
export const TBILL_DAY_COUNT = 365;
export const SHANCHAYPATRA_SLAB_LIMIT = 750_000;

export interface ExciseSlab {
  maxPeakBalance: number;
  annualDuty: number;
}

export const EXCISE_DUTY_SLABS_2026: readonly ExciseSlab[] = [
  { maxPeakBalance: 400_000, annualDuty: 0 },
  { maxPeakBalance: 500_000, annualDuty: 150 },
  { maxPeakBalance: 1_000_000, annualDuty: 500 },
  { maxPeakBalance: 5_000_000, annualDuty: 3_000 },
  { maxPeakBalance: 10_000_000, annualDuty: 5_000 },
  { maxPeakBalance: 20_000_000, annualDuty: 10_000 },
  { maxPeakBalance: 50_000_000, annualDuty: 20_000 },
  { maxPeakBalance: Number.POSITIVE_INFINITY, annualDuty: 50_000 },
];

export const SHANCHAYPATRA_RATES_2026: Record<
  ShanchaypatraSlab,
  Record<ShanchaypatraHoldYears, number>
> = {
  upTo7_5Lakh: { 1: 9.74, 2: 10.21, 3: 10.72, 4: 11.26, 5: 11.83 },
  above7_5Lakh: { 1: 9.72, 2: 10.19, 3: 10.7, 4: 11.23, 5: 11.8 },
};
