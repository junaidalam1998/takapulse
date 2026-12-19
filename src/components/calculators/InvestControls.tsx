"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { MoneyField } from "@/components/calculators/MoneyField";
import { MOCK_MARKET } from "@/lib/market-data";
import type { TenureKey } from "@/types/rates";

const TENURES: TenureKey[] = ["3M", "6M", "1Y", "3Y", "5Y"];

interface InvestControlsProps {
  amount: number;
  tenure: TenureKey;
  hasETin: boolean;
  ticker: string;
  assumedReturn: number;
  onAmountChange: (value: number) => void;
  onTenureChange: (value: TenureKey) => void;
  onTinChange: (value: boolean) => void;
  onTickerChange: (value: string) => void;
  onAssumedReturnChange: (value: number) => void;
}

export function InvestControls({
  amount,
  tenure,
  hasETin,
  ticker,
  assumedReturn,
  onAmountChange,
  onTenureChange,
  onTinChange,
  onTickerChange,
  onAssumedReturnChange,
}: InvestControlsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <MoneyField
        id="park-amount"
        label="Cash to deploy"
        value={amount}
        onChange={onAmountChange}
        helper={amount <= 0 ? "Enter an amount greater than ৳ 0" : null}
      />
      <div className="space-y-1.5">
        <Label>Horizon</Label>
        <Select
          value={tenure}
          onValueChange={(value) => {
            if (value === "3M" || value === "6M" || value === "1Y" || value === "3Y" || value === "5Y") {
              onTenureChange(value);
            }
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue>{tenure}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {TENURES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>DSE blue-chip</Label>
        <Select
          value={ticker}
          onValueChange={(value) => {
            if (typeof value === "string") onTickerChange(value);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue>{ticker}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {MOCK_MARKET.stocks.map((stock) => (
              <SelectItem key={stock.ticker} value={stock.ticker}>
                {stock.ticker}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <MoneyField
        id="dse-return"
        label="Assumed DSE annual return (%)"
        value={assumedReturn}
        onChange={onAssumedReturnChange}
      />
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 md:col-span-2">
        <div>
          <p className="text-sm font-medium text-slate-900">Has e-TIN</p>
          <p className="text-xs text-slate-500">
            AIT is 10% with e-TIN and 15% without e-TIN.
          </p>
        </div>
        <Switch
          checked={hasETin}
          onCheckedChange={onTinChange}
          aria-label="Has e-TIN"
        />
      </div>
    </div>
  );
}
