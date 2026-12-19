"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBdt, toCsv } from "@/lib/formatters";
import type { AmortizationRow } from "@/types/finance";

interface AmortizationTableProps {
  schedule: AmortizationRow[];
}

function downloadCsv(schedule: AmortizationRow[]): void {
  const csv = toCsv(
    ["Month", "Opening Balance", "EMI", "Interest", "Principal", "Closing Balance"],
    schedule.map((row) => [
      row.month,
      row.openingBalance,
      row.emi,
      row.interest,
      row.principal,
      row.closingBalance,
    ]),
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "takapulse-amortization.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function AmortizationTable({ schedule }: AmortizationTableProps) {
  if (schedule.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No amortization rows yet. Enter a valid loan amount to build the schedule.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {schedule.length} monthly rows, reducing balance.
        </p>
        <Button variant="outline" onClick={() => downloadCsv(schedule)}>
          Download CSV
        </Button>
      </div>
      <div className="max-h-96 overflow-auto rounded-xl border border-slate-200">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Opening</TableHead>
              <TableHead className="text-right">EMI</TableHead>
              <TableHead className="text-right">Interest</TableHead>
              <TableHead className="text-right">Principal</TableHead>
              <TableHead className="text-right">Closing</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedule.map((row) => (
              <TableRow key={row.month}>
                <TableCell className="tabular-nums">{row.month}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatBdt(row.openingBalance, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatBdt(row.emi, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatBdt(row.interest, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatBdt(row.principal, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatBdt(row.closingBalance, { decimals: 2 })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
