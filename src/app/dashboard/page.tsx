import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { createClient } from "@/lib/supabase/server";

async function DashboardGate() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  return <DashboardClient userId={user.id} email={user.email ?? null} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          Loading dashboard…
        </div>
      }
    >
      <DashboardGate />
    </Suspense>
  );
}
