"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/ui/AppHeader";
import { StatusBadge } from "@/components/proposal/StatusBadge";
import { useWalletStore } from "@/lib/wallet-store";
import type { MultisigProposal } from "@stellar-multisig/sdk";

export default function DashboardPage() {
  const { publicKey } = useWalletStore();
  const [proposals, setProposals] = useState<MultisigProposal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProposals = useCallback(async () => {
    try {
      const url = publicKey
        ? `/api/proposals?account=${publicKey}`
        : `/api/proposals`;
      const res = await fetch(url);
      const data = await res.json();
      setProposals(Array.isArray(data) ? data : []);
    } catch {
      setProposals([]);
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  return (
    <div className="min-h-screen bg-stellar-black">
      <AppHeader />
      <main className="max-w-4xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl text-stellar-text mb-1">
              Proposals
            </h1>
            <p className="text-stellar-muted font-body text-sm">
              {publicKey
                ? `Showing proposals for ${publicKey.slice(0, 8)}…`
                : "Connect wallet to filter by your account"}
            </p>
          </div>
          <Link href="/create" className="btn-primary">
            New Proposal
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-stellar-muted font-mono text-sm animate-pulse">
            Loading…
          </div>
        ) : proposals.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="text-4xl mb-4">◎</div>
            <h2 className="font-display font-semibold text-stellar-text mb-2">
              No proposals yet
            </h2>
            <p className="text-stellar-muted font-body text-sm mb-6">
              Create your first multi-sig proposal to get started.
            </p>
            <Link href="/create" className="btn-primary">
              Create Proposal
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {proposals.map((p) => (
              <Link
                key={p.id}
                href={`/proposal/${p.id}`}
                className="card p-5 flex items-center justify-between hover:border-stellar-accent/30 transition-colors group block"
              >
                <div className="flex items-center gap-4">
                  <StatusBadge status={p.status} />
                  <div>
                    <div className="font-display font-medium text-stellar-text group-hover:text-stellar-accent transition-colors">
                      {p.description}
                    </div>
                    <div className="font-mono text-xs text-stellar-muted mt-0.5">
                      {p.sourceAccount.slice(0, 12)}… · {p.network}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="font-mono text-xs text-stellar-text">
                      {p.currentWeight}/{p.threshold}
                    </div>
                    <div className="font-mono text-xs text-stellar-muted">weight</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-xs text-stellar-text">
                      {p.signers.filter((s) => s.hasSigned).length}/
                      {p.signers.length}
                    </div>
                    <div className="font-mono text-xs text-stellar-muted">signed</div>
                  </div>
                  <div className="text-stellar-muted group-hover:text-stellar-accent transition-colors">
                    →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
