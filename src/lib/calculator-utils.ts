import {
  AIT_RATE_WITH_ETIN,
  AIT_RATE_WITHOUT_ETIN,
} from "@/lib/finance-constants";
import type { AitRate } from "@/types/finance";

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number`);
  }
}

export function assertNonNegative(value: number, label: string): void {
  assertFinite(value, label);
  if (value < 0) {
    throw new RangeError(`${label} must be greater than or equal to 0`);
  }
}

export function assertPositive(value: number, label: string): void {
  assertFinite(value, label);
  if (value <= 0) {
    throw new RangeError(`${label} must be greater than 0`);
  }
}

export function assertPositiveInt(value: number, label: string): void {
  assertPositive(value, label);
  if (!Number.isInteger(value)) {
    throw new RangeError(`${label} must be an integer`);
  }
}

export function aitRate(hasETin: boolean): AitRate {
  return hasETin ? AIT_RATE_WITH_ETIN : AIT_RATE_WITHOUT_ETIN;
}
