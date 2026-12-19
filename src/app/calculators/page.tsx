import { Suspense } from "react";
import { CalculatorsClient } from "@/components/calculators/CalculatorsClient";

function CalculatorsFallback() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
      Loading calculator inputs…
    </div>
  );
}

export default function CalculatorsPage() {
  return (
    <Suspense fallback={<CalculatorsFallback />}>
      <CalculatorsClient />
    </Suspense>
  );
}
