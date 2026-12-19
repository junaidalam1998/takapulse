import { LOAN_PROCESSING_VAT_RATE } from "@/lib/finance-constants";
import {
  assertNonNegative,
  assertPositive,
  assertPositiveInt,
  roundMoney,
} from "@/lib/calculator-utils";
import type { AmortizationRow, LoanInput, LoanResult } from "@/types/finance";

function monthlyLoanRate(annualRatePercent: number): number {
  return annualRatePercent / 12 / 100;
}

export function calculateLoanEmi(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number,
): number {
  assertPositive(principal, "principal");
  assertNonNegative(annualRatePercent, "annualRatePercent");
  assertPositiveInt(tenureMonths, "tenureMonths");
  const monthlyRate = monthlyLoanRate(annualRatePercent);
  if (monthlyRate === 0) {
    return roundMoney(principal / tenureMonths);
  }
  const factor = (1 + monthlyRate) ** tenureMonths;
  return roundMoney((principal * monthlyRate * factor) / (factor - 1));
}

function buildAmortizationSchedule(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number,
  emi: number,
): AmortizationRow[] {
  const monthlyRate = monthlyLoanRate(annualRatePercent);
  const schedule: AmortizationRow[] = [];
  let opening = principal;
  for (let month = 1; month <= tenureMonths; month += 1) {
    const interest = roundMoney(opening * monthlyRate);
    const isLast = month === tenureMonths;
    const principalPaid = isLast
      ? roundMoney(opening)
      : roundMoney(emi - interest);
    const installment = isLast ? roundMoney(principalPaid + interest) : emi;
    const closing = isLast ? 0 : roundMoney(opening - principalPaid);
    schedule.push({
      month,
      openingBalance: roundMoney(opening),
      emi: installment,
      interest,
      principal: principalPaid,
      closingBalance: closing,
    });
    opening = closing;
  }
  return schedule;
}

export function calculateLoan(input: LoanInput): LoanResult {
  assertPositive(input.principal, "principal");
  assertNonNegative(input.annualRatePercent, "annualRatePercent");
  assertPositiveInt(input.tenureMonths, "tenureMonths");
  assertNonNegative(input.processingFeePercent, "processingFeePercent");
  const emi = calculateLoanEmi(
    input.principal,
    input.annualRatePercent,
    input.tenureMonths,
  );
  const processingFee = roundMoney(
    input.principal * (input.processingFeePercent / 100),
  );
  const vatOnProcessingFee = roundMoney(processingFee * LOAN_PROCESSING_VAT_RATE);
  const totalUpfrontFees = roundMoney(processingFee + vatOnProcessingFee);
  const schedule = buildAmortizationSchedule(
    input.principal,
    input.annualRatePercent,
    input.tenureMonths,
    emi,
  );
  const totalRepayment = roundMoney(
    schedule.reduce((sum, row) => sum + row.emi, 0),
  );
  const totalInterest = roundMoney(totalRepayment - input.principal);
  return {
    principal: input.principal,
    annualRatePercent: input.annualRatePercent,
    tenureMonths: input.tenureMonths,
    processingFeePercent: input.processingFeePercent,
    emi,
    processingFee,
    vatOnProcessingFee,
    totalUpfrontFees,
    netDisbursedCash: roundMoney(input.principal - totalUpfrontFees),
    totalInterest,
    totalRepayment,
    trueCost: roundMoney(totalInterest + totalUpfrontFees),
    schedule,
  };
}
