"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertModal } from "@/components/dashboard/AlertModal";
import { ChannelSettings } from "@/components/dashboard/ChannelSettings";
import { WatchlistTable } from "@/components/dashboard/WatchlistTable";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { StockMasterRow } from "@/types/database";

interface DashboardClientProps {
  userId: string;
  email: string | null;
}

export function DashboardClient({ userId, email }: DashboardClientProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [stocks, setStocks] = useState<StockMasterRow[]>([]);

  const handleStocksLoaded = useCallback((next: StockMasterRow[]) => {
    setStocks(next);
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">{email ?? "Signed in"} · DSE watchlist and alerts</p>
        </div>
        <Button variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
      <WatchlistTable
        refreshToken={refreshToken}
        onAdd={() => setModalOpen(true)}
        onStocksLoaded={handleStocksLoaded}
      />
      <ChannelSettings userId={userId} email={email} />
      <AlertModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        stocks={stocks}
        userId={userId}
        onCreated={() => setRefreshToken((value) => value + 1)}
      />
    </div>
  );
}
