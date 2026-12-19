import {
  SHANCHAYPATRA_RATES_2026,
  SHANCHAYPATRA_SLAB_LIMIT,
  TBILL_DAY_COUNT,
} from "@/lib/finance-constants";
import {
  aitRate,
  assertNonNegative,
  assertPositive,
  roundMoney,
} from "@/lib/calculator-utils";
import type {
  ShanchaypatraInput,
  ShanchaypatraResult,
  ShanchaypatraSlab,
  TBillInput,
  TBillResult,
} from "@/types/finance";

export function tBillPricePerHundred(
  annualYieldPercent: number,
  tenorDays: number,
): number {
  assertNonNegative(annualYieldPercent, "annualYieldPercent");
  assertPositive(tenorDays, "tenorDays");
  return (
    (TBILL_DAY_COUNT * 100 * 100) /
    (tenorDays * annualYieldPercent + TBILL_DAY_COUNT * 100)
  );
}

export function calculateTBill(input: TBillInput): TBillResult {
  assertPositive(input.cashAmount, "cashAmount");
  assertNonNegative(input.annualYieldPercent, "annualYieldPercent");
  const pricePerHundred = tBillPricePerHundred(
    input.annualYieldPercent,
    input.tenorDays,
  );
  const faceValue = roundMoney((input.cashAmount * 100) / pricePerHundred);
  const grossProfit = roundMoney(faceValue - input.cashAmount);
  const rateAit = aitRate(input.hasETin);
  const aitAmount = roundMoney(grossProfit * rateAit);
  const netProfit = roundMoney(grossProfit - aitAmount);
  return {
    cashAmount: input.cashAmount,
    annualYieldPercent: input.annualYieldPercent,
    tenorDays: input.tenorDays,
    pricePerHundred: roundMoney(pricePerHundred),
    faceValue,
    grossProfit,
    aitRate: rateAit,
    aitAmount,
    exciseDuty: 0,
    netProfit,
    netMaturity: roundMoney(input.cashAmount + netProfit),
  };
}

function shanchaypatraSlab(cumulativeHolding: number): ShanchaypatraSlab {
  return cumulativeHolding <= SHANCHAYPATRA_SLAB_LIMIT
    ? "upTo7_5Lakh"
    : "above7_5Lakh";
}

export function calculateShanchaypatra(
  input: ShanchaypatraInput,
): ShanchaypatraResult {
  assertPositive(input.principal, "principal");
  const existingHoldings = input.existingHoldings ?? 0;
  assertNonNegative(existingHoldings, "existingHoldings");
  const cumulativeHolding = input.principal + existingHoldings;
  const slab = shanchaypatraSlab(cumulativeHolding);
  const annualRatePercent = SHANCHAYPATRA_RATES_2026[slab][input.holdYears];
  const grossProfit = roundMoney(
    input.principal * (annualRatePercent / 100) * input.holdYears,
  );
  const rateAit = aitRate(input.hasETin);
  const aitAmount = roundMoney(grossProfit * rateAit);
  const netProfit = roundMoney(grossProfit - aitAmount);
  return {
    principal: input.principal,
    existingHoldings,
    cumulativeHolding,
    slab,
    holdYears: input.holdYears,
    annualRatePercent,
    grossProfit,
    aitRate: rateAit,
    aitAmount,
    exciseDuty: 0,
    netProfit,
    netMaturity: roundMoney(input.principal + netProfit),
  };
}
