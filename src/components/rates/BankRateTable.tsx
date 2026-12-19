"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RATES } from "@/lib/market-data";
import type { MacroRateRow } from "@/types/database";
import type { RateProductFilter } from "@/types/rates";

interface BankRateTableProps {
  macro: MacroRateRow | null;
  query: string;
  product: RateProductFilter;
  onQueryChange: (value: string) => void;
  onProductChange: (value: RateProductFilter) => void;
}

interface RateRow {
  id: string;
  institution: string;
  product: string;
  tenure: string;
  rate: number;
}

function buildRows(macro: MacroRateRow | null): RateRow[] {
  const tbills = macro
    ? { d91: macro.tbill_91d, d182: macro.tbill_182d, d364: macro.tbill_364d }
    : RATES.tbills;
  const rows: RateRow[] = [
    { id: "tbill-91", institution: "Bangladesh Bank", product: "T-Bill", tenure: "91 days", rate: tbills.d91 },
    { id: "tbill-182", institution: "Bangladesh Bank", product: "T-Bill", tenure: "182 days", rate: tbills.d182 },
    { id: "tbill-364", institution: "Bangladesh Bank", product: "T-Bill", tenure: "364 days", rate: tbills.d364 },
  ];
  if (macro) {
    rows.push({
      id: "avg-fdr",
      institution: "Scheduled banks",
      product: "FDR",
      tenure: "Average",
      rate: macro.avg_bank_fdr,
    });
  }
  for (const bank of RATES.banks) {
    rows.push(
      { id: `${bank.id}-fdr-3m`, institution: bank.name, product: "FDR", tenure: "3 months", rate: bank.fdr.m3 },
      { id: `${bank.id}-fdr-6m`, institution: bank.name, product: "FDR", tenure: "6 months", rate: bank.fdr.m6 },
      { id: `${bank.id}-fdr-1y`, institution: bank.name, product: "FDR", tenure: "1 year", rate: bank.fdr.y1 },
      { id: `${bank.id}-dps-5y`, institution: bank.name, product: "DPS", tenure: "5 years", rate: bank.dps.y5 },
      { id: `${bank.id}-personal`, institution: bank.name, product: "Loan", tenure: "Personal", rate: bank.loans.personal.rate },
      { id: `${bank.id}-home`, institution: bank.name, product: "Loan", tenure: "Home", rate: bank.loans.home.rate },
      { id: `${bank.id}-car`, institution: bank.name, product: "Loan", tenure: "Car", rate: bank.loans.car.rate },
    );
  }
  return rows;
}

export function BankRateTable({
  macro,
  query,
  product,
  onQueryChange,
  onProductChange,
}: BankRateTableProps) {
  const needle = query.trim().toLowerCase();
  const filtered = buildRows(macro).filter((row) => {
    const productOk =
      product === "all" ||
      (product === "fdr" && row.product === "FDR") ||
      (product === "dps" && row.product === "DPS") ||
      (product === "tbill" && row.product === "T-Bill") ||
      (product === "loan" && row.product === "Loan");
    const textOk =
      needle === "" ||
      row.institution.toLowerCase().includes(needle) ||
      row.product.toLowerCase().includes(needle) ||
      row.tenure.toLowerCase().includes(needle);
    return productOk && textOk;
  });

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">T-Bill, FDR, DPS, and loan rates</h2>
        <p className="mt-1 text-sm text-slate-500">
          {macro
            ? `Bangladesh Bank benchmarks as of ${macro.effective_date}, plus commercial bank presets.`
            : `Using stored presets as of ${RATES.asOf}.`}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bank-search">Search rates</Label>
            <Input
              id="bank-search"
              value={query}
              placeholder="Bank, T-Bill, or product"
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bank-product">Product</Label>
            <select
              id="bank-product"
              className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm"
              value={product}
              onChange={(event) => {
                const value = event.target.value;
                if (
                  value === "all" ||
                  value === "fdr" ||
                  value === "dps" ||
                  value === "tbill" ||
                  value === "loan"
                ) {
                  onProductChange(value);
                }
              }}
            >
              <option value="all">All products</option>
              <option value="fdr">FDR</option>
              <option value="dps">DPS</option>
              <option value="tbill">T-Bill</option>
              <option value="loan">Loan</option>
            </select>
          </div>
        </div>
      </div>
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          No rates match this search. Clear the filter to see the full directory.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Institution</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Tenure</TableHead>
                <TableHead className="text-right">Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.institution}</TableCell>
                  <TableCell>{row.product}</TableCell>
                  <TableCell>{row.tenure}</TableCell>
                  <TableCell className="text-right tabular-nums">{row.rate.toFixed(2)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
