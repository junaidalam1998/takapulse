"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ComparatorRow } from "@/lib/compare";
import { formatBdt } from "@/lib/formatters";

interface StockVsFixedComparatorProps {
  rows: ComparatorRow[];
  amountValid: boolean;
}

export function StockVsFixedComparator({
  rows,
  amountValid,
}: StockVsFixedComparatorProps) {
  if (!amountValid) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        Enter an amount greater than ৳ 0 to rank net take-home profit.
      </div>
    );
  }

  const availableCount = rows.filter((row) => row.available).length;
  if (availableCount === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        No comparable products are available for this horizon.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Rank</TableHead>
            <TableHead>Product</TableHead>
            <TableHead className="text-right">AIT</TableHead>
            <TableHead className="text-right">Excise</TableHead>
            <TableHead className="text-right">Net profit</TableHead>
            <TableHead className="text-right">Net maturity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const winner = row.rank === 1;
            return (
              <TableRow
                key={row.id}
                className={winner ? "bg-emerald-50" : undefined}
              >
                <TableCell className="tabular-nums">
                  {row.rank ?? "—"}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-slate-900">{row.label}</span>
                    <span className="text-xs text-slate-500">{row.detail}</span>
                    {row.unavailableBadge ? (
                      <Badge variant="outline">{row.unavailableBadge}</Badge>
                    ) : null}
                    {winner ? (
                      <Badge className="bg-emerald-50 text-emerald-700">
                        Best net profit
                      </Badge>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="text-right tabular-nums text-rose-600">
                  {row.aitAmount === null ? "—" : formatBdt(row.aitAmount, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums text-rose-600">
                  {row.exciseDuty === null ? "—" : formatBdt(row.exciseDuty, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums text-emerald-600">
                  {row.netProfit === null ? "—" : formatBdt(row.netProfit, { decimals: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.netMaturity === null
                    ? "—"
                    : formatBdt(row.netMaturity, { decimals: 2 })}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
