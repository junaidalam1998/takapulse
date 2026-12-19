import { calculateExciseDuty, annualExciseDuty } from "@/lib/calculator-excise";
import {
  aitRate,
  assertNonNegative,
  assertPositive,
  assertPositiveInt,
  roundMoney,
} from "@/lib/calculator-utils";
import type {
  DpsInput,
  DpsResult,
  FdrCompounding,
  FdrInput,
  FdrResult,
} from "@/types/finance";

export function calculateFdr(input: FdrInput): FdrResult {
  assertPositive(input.principal, "principal");
  assertNonNegative(input.annualRatePercent, "annualRatePercent");
  assertPositiveInt(input.tenureMonths, "tenureMonths");
  const compounding: FdrCompounding = input.compounding ?? "quarterly";
  const years = input.tenureMonths / 12;
  const rate = input.annualRatePercent / 100;
  const grossMaturityRaw =
    compounding === "simple"
      ? input.principal * (1 + rate * years)
      : input.principal * (1 + rate / 4) ** (4 * years);
  const grossMaturity = roundMoney(grossMaturityRaw);
  const grossInterest = roundMoney(grossMaturity - input.principal);
  const rateAit = aitRate(input.hasETin);
  const aitAmount = roundMoney(grossInterest * rateAit);
  const exciseDuty = calculateExciseDuty(
    grossMaturity,
    input.tenureMonths,
  ).totalDuty;
  const netInterest = roundMoney(grossInterest - aitAmount - exciseDuty);
  const netMaturity = roundMoney(input.principal + netInterest);
  return {
    principal: input.principal,
    annualRatePercent: input.annualRatePercent,
    tenureMonths: input.tenureMonths,
    compounding,
    grossInterest,
    aitRate: rateAit,
    aitAmount,
    exciseDuty,
    netInterest,
    grossMaturity,
    netMaturity,
    netProfit: netInterest,
  };
}

function dpsGrossMaturity(
  installment: number,
  annualRatePercent: number,
  tenureMonths: number,
): number {
  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate === 0) {
    return installment * tenureMonths;
  }
  return (
    installment *
    (((1 + monthlyRate) ** tenureMonths - 1) / monthlyRate) *
    (1 + monthlyRate)
  );
}

function dpsExciseDuty(
  installment: number,
  annualRatePercent: number,
  tenureMonths: number,
): number {
  const monthlyRate = annualRatePercent / 12 / 100;
  let balance = 0;
  let yearPeak = 0;
  let totalDuty = 0;
  for (let month = 1; month <= tenureMonths; month += 1) {
    balance = (balance + installment) * (1 + monthlyRate);
    yearPeak = Math.max(yearPeak, balance);
    if (month % 12 === 0 || month === tenureMonths) {
      totalDuty += annualExciseDuty(yearPeak);
      yearPeak = 0;
    }
  }
  return totalDuty;
}

export function calculateDps(input: DpsInput): DpsResult {
  assertPositive(input.monthlyInstallment, "monthlyInstallment");
  assertNonNegative(input.annualRatePercent, "annualRatePercent");
  assertPositiveInt(input.tenureMonths, "tenureMonths");
  const totalDeposited = roundMoney(
    input.monthlyInstallment * input.tenureMonths,
  );
  const grossMaturity = roundMoney(
    dpsGrossMaturity(
      input.monthlyInstallment,
      input.annualRatePercent,
      input.tenureMonths,
    ),
  );
  const grossInterest = roundMoney(grossMaturity - totalDeposited);
  const rateAit = aitRate(input.hasETin);
  const aitAmount = roundMoney(grossInterest * rateAit);
  const exciseDuty = dpsExciseDuty(
    input.monthlyInstallment,
    input.annualRatePercent,
    input.tenureMonths,
  );
  const netInterest = roundMoney(grossInterest - aitAmount - exciseDuty);
  const netMaturity = roundMoney(totalDeposited + netInterest);
  return {
    monthlyInstallment: input.monthlyInstallment,
    annualRatePercent: input.annualRatePercent,
    tenureMonths: input.tenureMonths,
    totalDeposited,
    grossInterest,
    aitRate: rateAit,
    aitAmount,
    exciseDuty,
    netInterest,
    grossMaturity,
    netMaturity,
    netProfit: netInterest,
  };
}
