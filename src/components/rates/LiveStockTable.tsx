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
import { formatLtp, formatSigned } from "@/lib/formatters";
import type { StockMasterRow } from "@/types/database";

export type StockMoveFilter = "all" | "gainers" | "losers" | "circuit";

interface LiveStockTableProps {
  stocks: StockMasterRow[];
  query: string;
  move: StockMoveFilter;
  onQueryChange: (value: string) => void;
  onMoveChange: (value: StockMoveFilter) => void;
}

function isCircuit(stock: StockMasterRow): boolean {
  return (
    stock.ltp > 0 &&
    stock.circuit_upper > 0 &&
    stock.circuit_lower > 0 &&
    (stock.ltp >= stock.circuit_upper || stock.ltp <= stock.circuit_lower)
  );
}

export function LiveStockTable({
  stocks,
  query,
  move,
  onQueryChange,
  onMoveChange,
}: LiveStockTableProps) {
  const needle = query.trim().toLowerCase();
  const filtered = stocks.filter((stock) => {
    const textOk =
      needle === "" ||
      stock.ticker.toLowerCase().includes(needle) ||
      stock.company_name.toLowerCase().includes(needle) ||
      (stock.sector ?? "").toLowerCase().includes(needle);
    const moveOk =
      move === "all" ||
      (move === "gainers" && stock.change_percent > 0 && stock.ltp > 0) ||
      (move === "losers" && stock.change_percent < 0 && stock.ltp > 0) ||
      (move === "circuit" && isCircuit(stock));
    return textOk && moveOk;
  });

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">Live DSE prices</h2>
        <p className="mt-1 text-sm text-slate-500">
          Search {stocks.length} tickers from the latest stocks_master sync.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="stock-search">Search stocks</Label>
            <Input
              id="stock-search"
              value={query}
              placeholder="Ticker, company, or sector"
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stock-move">Move</Label>
            <select
              id="stock-move"
              className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm"
              value={move}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "all" || value === "gainers" || value === "losers" || value === "circuit") {
                  onMoveChange(value);
                }
              }}
            >
              <option value="all">All tickers</option>
              <option value="gainers">Gainers</option>
              <option value="losers">Losers</option>
              <option value="circuit">Circuit hits</option>
            </select>
          </div>
        </div>
      </div>
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          No DSE tickers match this search. Clear the filter to see the full board.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticker</TableHead>
                <TableHead>Company</TableHead>
                <TableHead className="text-right">LTP</TableHead>
                <TableHead className="text-right">Change</TableHead>
                <TableHead className="text-right">Volume</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.slice(0, 80).map((stock) => (
                <TableRow key={stock.ticker}>
                  <TableCell className="font-medium">{stock.ticker}</TableCell>
                  <TableCell className="max-w-[12rem] truncate">{stock.company_name}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {stock.ltp > 0 ? formatLtp(stock.ltp) : "—"}
                  </TableCell>
                  <TableCell
                    className={`text-right tabular-nums ${
                      stock.change_percent > 0
                        ? "text-emerald-600"
                        : stock.change_percent < 0
                          ? "text-rose-600"
                          : "text-slate-500"
                    }`}
                  >
                    {stock.ltp > 0 ? `${formatSigned(stock.change_percent)}%` : "—"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {stock.volume.toLocaleString("en-IN")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length > 80 ? (
            <p className="px-4 py-3 text-sm text-slate-500">
              Showing 80 of {filtered.length} matches. Narrow the search to see a specific ticker.
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}
