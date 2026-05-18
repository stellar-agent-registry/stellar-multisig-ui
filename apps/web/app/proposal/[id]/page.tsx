"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { AppHeader } from "@/components/ui/AppHeader";
import { StatusBadge } from "@/components/proposal/StatusBadge";
import { SignerList } from "@/components/proposal/SignerList";
import { ShareLink } from "@/components/proposal/ShareLink";
import { useWalletStore } from "@/lib/wallet-store";
import { MultisigSDK } from "@stellar-multisig/sdk";
import type { MultisigProposal } from "@stellar-multisig/sdk";

export default function ProposalPage() {
  const { id } = useParams<{ id: string }>();
  const { publicKey } = useWalletStore();

  const [proposal, setProposal] = useState<MultisigProposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const fetchProposal = useCallback(async () => {
    try {
      const res = await fetch(`/api/proposals/${id}`);
      if (!res.ok) throw new Error("Proposal not found");
      const data: MultisigProposal = await res.json();
      setProposal(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load proposal");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProposal();
    // Poll every 5 seconds for updates from other signers
    const interval = setInterval(fetchProposal, 5000);
    return () => clearInterval(interval);
  }, [fetchProposal]);

  const canSign =
    publicKey &&
    proposal &&
    !proposal.signers.find((s) => s.publicKey === publicKey)?.hasSigned &&
    proposal.signers.some((s) => s.publicKey === publicKey);

  const sign = async () => {
    if (!publicKey || !proposal) return;
    setSigning(true);
    setError(null);

    try {
      const freighter = await import("@stellar/freighter-api");
      const result = await freighter.signTransaction(
        proposal.transactionXdr,
        {
          networkPassphrase:
            proposal.network === "mainnet"
              ? "Public Global Stellar Network ; September 2015"
              : "Test SDF Network ; September 2015",
          address: publicKey,
        }
      );

      if (result.error) throw new Error(result.error);

      const sdk = new MultisigSDK({ apiUrl: `${window.location.origin}/api` });
      const updated = await sdk.collectSignature({
        proposalId: proposal.id,
        signerPublicKey: publicKey,
        signedTransactionXdr: result.signedTxXdr,
      });

      setProposal(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Signing failed");
    } finally {
      setSigning(false);
    }
  };

  const submit = async () => {
    if (!proposal) return;
    setSubmitting(true);
    setError(null);

    try {
      const sdk = new MultisigSDK({
        apiUrl: `${window.location.origin}/api`,
        network: proposal.network,
      });
      const result = await sdk.submit(proposal);
      if (result.success && result.txHash) {
        setTxHash(result.txHash);
        fetchProposal();
      } else {
        throw new Error(result.error ?? "Submission failed");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submit failed");
    } finally {
      setSubmitting(false);
    }
  };

  const horizonBase =
    proposal?.network === "mainnet"
      ? "https://stellar.expert/explorer/public"
      : "https://stellar.expert/explorer/testnet";

  if (loading) {
    return (
      <div className="min-h-screen bg-stellar-black">
        <AppHeader />
        <div className="flex items-center justify-center pt-40">
          <div className="text-stellar-muted font-mono text-sm animate-pulse">
            Loading proposal…
          </div>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-stellar-black">
        <AppHeader />
        <div className="flex items-center justify-center pt-40">
          <div className="text-red-400 font-mono text-sm">
            {error ?? "Proposal not found"}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stellar-black">
      <AppHeader />
      <main className="max-w-3xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <StatusBadge status={proposal.status} />
            <span className="font-mono text-xs text-stellar-muted">
              {proposal.network.toUpperCase()}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl text-stellar-text mb-2">
            {proposal.description}
          </h1>
          <p className="font-mono text-xs text-stellar-muted">
            ID: {proposal.id}
          </p>
        </div>

        <div className="grid gap-6">
          {/* Signers */}
          <div className="card p-6">
            <SignerList
              signers={proposal.signers}
              threshold={proposal.threshold}
              currentWeight={proposal.currentWeight}
            />
          </div>

          {/* Share */}
          <div className="card p-6">
            <ShareLink proposalId={proposal.id} />
          </div>

          {/* Transaction XDR */}
          <div className="card p-6">
            <span className="label">Transaction XDR</span>
            <div className="bg-stellar-dark rounded-lg p-4 overflow-x-auto">
              <p className="font-mono text-xs text-stellar-muted break-all">
                {proposal.transactionXdr}
              </p>
            </div>
            <a
              href={`https://laboratory.stellar.org/#xdr-viewer?input=${encodeURIComponent(
                proposal.transactionXdr
              )}&type=TransactionEnvelope`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stellar-accent text-xs font-mono hover:underline mt-3 inline-block"
            >
              View in Stellar Laboratory →
            </a>
          </div>

          {/* Actions */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
              <p className="text-red-400 text-sm font-mono">{error}</p>
            </div>
          )}

          {txHash && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
              <p className="text-green-400 text-sm font-body mb-2">
                Transaction submitted successfully!
              </p>
              <a
                href={`${horizonBase}/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-stellar-accent text-xs font-mono hover:underline"
              >
                View on Stellar Expert: {txHash.slice(0, 16)}…
              </a>
            </div>
          )}

          <div className="flex gap-3">
            {canSign && (
              <button
                onClick={sign}
                disabled={signing}
                className="btn-primary flex-1"
              >
                {signing ? "Waiting for Freighter…" : "Sign with Freighter"}
              </button>
            )}

            {proposal.status === "ready" && !txHash && (
              <button
                onClick={submit}
                disabled={submitting}
                className="btn-primary flex-1"
              >
                {submitting ? "Submitting…" : "Submit to Stellar"}
              </button>
            )}

            {!publicKey && (
              <div className="card p-4 flex-1 text-center">
                <p className="text-stellar-muted text-sm font-body">
                  Connect Freighter to sign this proposal
                </p>
              </div>
            )}
          </div>

          {/* Metadata */}
          <div className="card p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="font-mono text-xs text-stellar-muted mb-1">Created</div>
                <div className="text-xs text-stellar-text">
                  {new Date(proposal.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div>
                <div className="font-mono text-xs text-stellar-muted mb-1">Expires</div>
                <div className="text-xs text-stellar-text">
                  {proposal.expiresAt
                    ? new Date(proposal.expiresAt).toLocaleDateString()
                    : "Never"}
                </div>
              </div>
              <div>
                <div className="font-mono text-xs text-stellar-muted mb-1">Source</div>
                <div className="text-xs text-stellar-text font-mono">
                  {proposal.sourceAccount.slice(0, 8)}…
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
