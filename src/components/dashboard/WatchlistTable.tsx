"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calculateDseTrade } from "@/lib/calculators";
import { formatAlertCondition, mapAlertRow, mapStockRow, mockStocksAsMaster } from "@/lib/dashboard-map";
import { isDseMarketOpen, isFeedStale } from "@/lib/dse-hours";
import { formatLtp } from "@/lib/formatters";
import { createClient } from "@/lib/supabase/client";
import type { StockMasterRow, WatchlistRow } from "@/types/database";

interface WatchlistTableProps {
  refreshToken: number;
  onAdd: () => void;
  onStocksLoaded: (stocks: StockMasterRow[]) => void;
}

export function WatchlistTable({ refreshToken, onAdd, onStocksLoaded }: WatchlistTableProps) {
  const [rows, setRows] = useState<WatchlistRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [marketOpen, setMarketOpen] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      setMarketOpen(isDseMarketOpen(new Date()));
      const supabase = createClient();
      const stocksResult = await supabase.from("stocks_master").select("*").order("ticker");
      const liveStocks = (stocksResult.data ?? []).map((row) => mapStockRow(row as Record<string, unknown>));
      const stocks = liveStocks.length > 0 ? liveStocks : mockStocksAsMaster();
      const stocksByTicker = new Map(stocks.map((stock) => [stock.ticker, stock]));
      onStocksLoaded(stocks);

      const alertsResult = await supabase
        .from("user_alerts")
        .select("*, stocks_master(*)")
        .order("ticker");

      if (cancelled) {
        return;
      }
      if (stocksResult.error && liveStocks.length === 0) {
        setError(stocksResult.error.message);
      }
      if (alertsResult.error) {
        setError(alertsResult.error.message);
        setRows([]);
        setLoading(false);
        return;
      }

      const mapped = (alertsResult.data ?? []).map((row) =>
        mapAlertRow(row as Record<string, unknown>, stocksByTicker),
      );
      setRows(mapped);
      const newest = stocks
        .map((stock) => stock.updated_at)
        .filter((value): value is string => Boolean(value))
        .sort()
        .at(-1) ?? null;
      const now = new Date();
      const open = isDseMarketOpen(now);
      setMarketOpen(open);
      setStale(open && isFeedStale(newest, now));
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [refreshToken, onStocksLoaded]);

  async function toggleActive(row: WatchlistRow, next: boolean) {
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("user_alerts")
      .update({ is_active: next })
      .eq("id", row.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setRows((current) => current.map((item) => (item.id === row.id ? { ...item, is_active: next } : item)));
  }

  async function removeAlert(row: WatchlistRow) {
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("user_alerts").delete().eq("id", row.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setRows((current) => current.filter((item) => item.id !== row.id));
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Watchlist</h2>
          <p className="text-sm text-slate-500">Live DSE prices, fee-adjusted break-even, and alert rules.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {marketOpen === false ? (
            <Badge className="bg-amber-50 text-amber-700">
              DSE Closed • Showing Last Close (Sun–Thu, 10:00 AM–2:30 PM BST)
            </Badge>
          ) : null}
          {marketOpen === true ? (
            <Badge className="bg-emerald-50 text-emerald-700">DSE Open</Badge>
          ) : null}
          <Button className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={onAdd}>
            + Add Stock Alert
          </Button>
        </div>
      </div>

      {stale ? (
        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
          Live feed delayed — prices reflect last verified sync.
        </p>
      ) : null}
      {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
      {loading ? <p className="text-sm text-slate-500">Loading watchlist…</p> : null}

      {!loading && rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm leading-6 text-slate-600">
            No DSE stocks tracked yet. Add your first ticker (e.g., GP or BRACBANK) to calculate your
            fee-adjusted break-even price and receive Telegram alerts.
          </p>
          <Button className="mt-4 bg-emerald-600 text-white hover:bg-emerald-700" onClick={onAdd}>
            + Add Stock Alert
          </Button>
        </div>
      ) : null}

      {!loading && rows.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticker</TableHead>
              <TableHead>LTP</TableHead>
              <TableHead>Change</TableHead>
              <TableHead>Break-even</TableHead>
              <TableHead>Alert</TableHead>
              <TableHead>Active</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const change = row.stock?.change_percent ?? 0;
              const breakEven =
                row.buy_price && row.buy_price > 0
                  ? calculateDseTrade({
                      quantity: 1,
                      buyPrice: row.buy_price,
                      sellPrice: row.buy_price,
                    }).breakEvenPrice
                  : null;
              return (
                <TableRow key={row.id}>
                  <TableCell>
                    <div className="font-medium text-slate-900">{row.ticker}</div>
                    <div className="text-xs text-slate-500">{row.stock?.company_name ?? "—"}</div>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {row.stock ? formatLtp(row.stock.ltp) : "—"}
                  </TableCell>
                  <TableCell
                    className={`tabular-nums ${change >= 0 ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {change >= 0 ? "+" : ""}
                    {change.toFixed(2)}%
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {breakEven !== null ? formatLtp(breakEven) : "—"}
                  </TableCell>
                  <TableCell>{formatAlertCondition(row)}</TableCell>
                  <TableCell>
                    <Switch
                      checked={row.is_active}
                      onCheckedChange={(checked) => {
                        void toggleActive(row, Boolean(checked));
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button variant="destructive" size="sm" onClick={() => void removeAlert(row)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      ) : null}
    </section>
  );
}
