import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-10">
      <p className="text-sm font-medium text-emerald-700">Bangladesh wealth copilot</p>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
        Decide where to park your Taka, after tax and fees.
      </h1>
      <p className="max-w-2xl text-base leading-7 text-slate-500">
        Compare Bank FDR, DPS, T-Bills, Shanchaypatra, and DSE blue-chips with
        2026 AIT, excise duty, and brokerage costs. Loan EMI and rate tables stay
        public, with no login required.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/calculators"
          className={cn(buttonVariants({ size: "lg" }), "bg-emerald-600 text-white hover:bg-emerald-700")}
        >
          Open calculators
        </Link>
        <Link
          href="/calculators?tab=rates"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          Browse rates
        </Link>
      </div>
    </section>
  );
}
