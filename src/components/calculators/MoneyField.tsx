"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MoneyFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  helper?: string | null;
  min?: number;
}

export function MoneyField({
  id,
  label,
  value,
  onChange,
  helper,
  min = 0,
}: MoneyFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        className="tabular-nums"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (!Number.isFinite(next) || next < 0) {
            onChange(0);
            return;
          }
          onChange(next);
        }}
      />
      {helper ? <p className="text-xs text-rose-600">{helper}</p> : null}
    </div>
  );
}
