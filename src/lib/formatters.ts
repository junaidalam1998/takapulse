import type { AmortizationRow } from "@/types/finance";

export interface FormatBdtOptions {
  decimals?: 0 | 2;
}

export type CsvCell = string | number | boolean | null;

const BDT_SYMBOL = "৳";

function formatEnIn(amount: number, decimals: 0 | 2): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatBdt(amount: number, options?: FormatBdtOptions): string {
  const decimals = options?.decimals ?? 0;
  return `${BDT_SYMBOL} ${formatEnIn(amount, decimals)}`;
}

export function formatLtp(price: number): string {
  return formatBdt(price, { decimals: 2 });
}

export function formatIndex(value: number): string {
  return formatEnIn(value, 2);
}

export function formatSigned(value: number, decimals: 0 | 2 = 2): string {
  const formatted = formatEnIn(Math.abs(value), decimals);
  if (value > 0) {
    return `+${formatted}`;
  }
  if (value < 0) {
    return `-${formatted}`;
  }
  return formatted;
}

function escapeCsvCell(cell: CsvCell): string {
  const raw = cell === null ? "" : String(cell);
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function toCsv(
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<CsvCell>>,
): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const rowLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  return [headerLine, ...rowLines].join("\n");
}

export function amortizationToCsv(schedule: readonly AmortizationRow[]): string {
  return toCsv(
    [
      "Month",
      "Opening Balance",
      "EMI",
      "Interest",
      "Principal",
      "Closing Balance",
    ],
    schedule.map((row) => [
      row.month,
      row.openingBalance,
      row.emi,
      row.interest,
      row.principal,
      row.closingBalance,
    ]),
  );
}
