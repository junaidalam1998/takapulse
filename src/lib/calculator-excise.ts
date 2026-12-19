import { EXCISE_DUTY_SLABS_2026 } from "@/lib/finance-constants";
import { assertNonNegative, assertPositiveInt } from "@/lib/calculator-utils";
import type { ExciseDutyResult } from "@/types/finance";

export function annualExciseDuty(peakBalance: number): number {
  assertNonNegative(peakBalance, "peakBalance");
  for (const slab of EXCISE_DUTY_SLABS_2026) {
    if (peakBalance <= slab.maxPeakBalance) {
      return slab.annualDuty;
    }
  }
  return 50_000;
}

export function calculateExciseDuty(
  peakBalance: number,
  months: number,
): ExciseDutyResult {
  assertNonNegative(peakBalance, "peakBalance");
  assertPositiveInt(months, "months");
  const annualDuty = annualExciseDuty(peakBalance);
  const yearsCharged = Math.ceil(months / 12);
  return {
    peakBalance,
    months,
    annualDuty,
    yearsCharged,
    totalDuty: annualDuty * yearsCharged,
  };
}
