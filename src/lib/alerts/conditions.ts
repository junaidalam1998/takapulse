import type { AlertCondition } from "@/types/database";

export interface AlertQuote {
  ltp: number;
  ycp: number;
  changePercent: number;
  circuitUpper: number;
  circuitLower: number;
}

export function isAlertTriggered(
  condition: AlertCondition,
  targetValue: number,
  quote: AlertQuote,
): boolean {
  if (condition === "ABOVE") {
    return quote.ltp >= targetValue;
  }
  if (condition === "BELOW") {
    return quote.ltp <= targetValue;
  }
  if (condition === "DROP_PERCENT") {
    return quote.changePercent <= -Math.abs(targetValue);
  }
  return quote.ltp >= quote.circuitUpper || quote.ltp <= quote.circuitLower;
}

export function alertMessage(
  ticker: string,
  condition: AlertCondition,
  targetValue: number,
  quote: AlertQuote,
): string {
  const price = quote.ltp.toFixed(2);
  if (condition === "ABOVE") {
    return `${ticker} LTP ৳ ${price} is at or above your ৳ ${targetValue.toFixed(2)} alert.`;
  }
  if (condition === "BELOW") {
    return `${ticker} LTP ৳ ${price} is at or below your ৳ ${targetValue.toFixed(2)} alert.`;
  }
  if (condition === "DROP_PERCENT") {
    return `${ticker} is down ${quote.changePercent.toFixed(2)}% (alert at ${targetValue.toFixed(2)}% drop). LTP ৳ ${price}.`;
  }
  return `${ticker} hit a circuit limit. LTP ৳ ${price}, band ৳ ${quote.circuitLower.toFixed(2)}–${quote.circuitUpper.toFixed(2)}.`;
}
