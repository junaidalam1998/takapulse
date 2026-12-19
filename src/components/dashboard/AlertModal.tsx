"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculateDseTrade } from "@/lib/calculators";
import { formatLtp } from "@/lib/formatters";
import { createClient } from "@/lib/supabase/client";
import {
  ALERT_CHANNELS,
  ALERT_CONDITIONS,
  isAlertCondition,
  type AlertChannel,
  type AlertCondition,
  type StockMasterRow,
} from "@/types/database";

interface AlertModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stocks: StockMasterRow[];
  userId: string;
  onCreated: () => void;
}

const CONDITION_LABELS: Record<AlertCondition, string> = {
  ABOVE: "Price goes above",
  BELOW: "Price goes below",
  DROP_PERCENT: "Drops by percent",
  CIRCUIT_HIT: "Hits circuit breaker",
};

export function AlertModal({ open, onOpenChange, stocks, userId, onCreated }: AlertModalProps) {
  const [ticker, setTicker] = useState("");
  const [condition, setCondition] = useState<AlertCondition>("ABOVE");
  const [targetValue, setTargetValue] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [channels, setChannels] = useState<AlertChannel[]>(["email", "telegram"]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected =
    stocks.find((stock) => stock.ticker === ticker) ??
    stocks.find((stock) => stock.ticker === "GP") ??
    stocks[0];
  const buy = Number(buyPrice);
  const breakEven = useMemo(() => {
    if (!Number.isFinite(buy) || buy <= 0) {
      return null;
    }
    return calculateDseTrade({ quantity: 1, buyPrice: buy, sellPrice: buy }).breakEvenPrice;
  }, [buy]);

  function toggleChannel(channel: AlertChannel) {
    setChannels((current) =>
      current.includes(channel) ? current.filter((item) => item !== channel) : [...current, channel],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chosenTicker = selected?.ticker ?? "";
    const target = condition === "CIRCUIT_HIT" ? 0 : Number(targetValue);
    const parsedBuy = buyPrice.trim() === "" ? null : Number(buyPrice);

    if (!chosenTicker) {
      setError("Select a ticker from the DSE list.");
      return;
    }
    if (condition !== "CIRCUIT_HIT" && (!Number.isFinite(target) || target <= 0)) {
      setError("Enter a target greater than 0.");
      return;
    }
    if (parsedBuy !== null && (!Number.isFinite(parsedBuy) || parsedBuy <= 0)) {
      setError("Buy price must be greater than ৳ 0.");
      return;
    }
    if (channels.length === 0) {
      setError("Choose at least one alert channel.");
      return;
    }

    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error: insertError } = await supabase.from("user_alerts").insert({
      user_id: userId,
      ticker: chosenTicker,
      buy_price: parsedBuy,
      condition,
      target_value: target,
      channels,
      is_active: true,
    });
    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setTargetValue("");
    setBuyPrice("");
    onCreated();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add stock alert</DialogTitle>
          <DialogDescription>
            Pick a DSE ticker, optional buy price, and where TakaPulse should notify you.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-3" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <Label>Ticker</Label>
            <Select value={selected?.ticker ?? ""} onValueChange={(value) => setTicker(String(value ?? ""))}>
              <SelectTrigger className="w-full">
                <SelectValue>{selected ? `${selected.ticker} · ${selected.company_name}` : "Select ticker"}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {stocks.map((stock) => (
                  <SelectItem key={stock.ticker} value={stock.ticker}>
                    {stock.ticker} · {stock.company_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Condition</Label>
            <Select
              value={condition}
              onValueChange={(value) => {
                const next = String(value ?? "");
                if (isAlertCondition(next)) {
                  setCondition(next);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{CONDITION_LABELS[condition]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ALERT_CONDITIONS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {CONDITION_LABELS[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {condition !== "CIRCUIT_HIT" ? (
            <div className="space-y-1.5">
              <Label htmlFor="target">{condition === "DROP_PERCENT" ? "Drop %" : "Target price"}</Label>
              <Input
                id="target"
                type="number"
                min={0}
                step="0.01"
                className="tabular-nums"
                value={targetValue}
                onChange={(event) => setTargetValue(event.target.value)}
              />
            </div>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="buy-price">Buy price (optional)</Label>
            <Input
              id="buy-price"
              type="number"
              min={0}
              step="0.01"
              className="tabular-nums"
              value={buyPrice}
              onChange={(event) => setBuyPrice(event.target.value)}
            />
            {breakEven !== null ? (
              <p className="text-xs text-slate-500">
                Fee-adjusted break-even:{" "}
                <span className="tabular-nums text-slate-900">{formatLtp(breakEven)}</span>
              </p>
            ) : null}
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Channels</legend>
            <div className="flex flex-wrap gap-3">
              {ALERT_CHANNELS.map((channel) => (
                <label key={channel} className="flex items-center gap-2 text-sm capitalize">
                  <input
                    type="checkbox"
                    checked={channels.includes(channel)}
                    onChange={() => toggleChannel(channel)}
                  />
                  {channel}
                </label>
              ))}
            </div>
          </fieldset>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <DialogFooter>
            <Button type="submit" disabled={busy} className="bg-emerald-600 text-white hover:bg-emerald-700">
              {busy ? "Saving…" : "Save alert"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
