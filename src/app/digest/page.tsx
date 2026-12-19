import { Suspense } from "react";
import { DigestClient } from "@/components/digest/DigestClient";

export default function DigestPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          Loading the daily digest…
        </div>
      }
    >
      <DigestClient />
    </Suspense>
  );
}
