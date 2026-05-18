"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/ui/AppHeader";
import { useWalletStore } from "@/lib/wallet-store";
import { MultisigSDK } from "@stellar-multisig/sdk";

const NETWORKS = ["testnet", "mainnet"] as const;

export default function CreatePage() {
  const router = useRouter();
  const { publicKey, network } = useWalletStore();

  const [form, setForm] = useState({
    transactionXdr: "",
    description: "",
    network: network,
    expiresIn: "604800", // 7 days
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.transactionXdr.trim()) {
      setError("Transaction XDR is required");
      return;
    }
    if (!form.description.trim()) {
      setError("Description is required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const sdk = new MultisigSDK({
        apiUrl: `${window.location.origin}/api`,
        network: form.network,
      });

      const proposal = await sdk.propose({
        transactionXdr: form.transactionXdr.trim(),
        description: form.description.trim(),
        network: form.network,
        expiresIn: parseInt(form.expiresIn),
      });

      router.push(`/proposal/${proposal.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create proposal");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stellar-black">
      <AppHeader />
      <main className="max-w-2xl mx-auto px-8 py-12">
        <div className="mb-8">
          <h1 className="font-display font-bold text-3xl text-stellar-text mb-2">
            New Proposal
          </h1>
          <p className="text-stellar-muted font-body">
            Create a multi-sig proposal that co-signers can review and sign.
          </p>
        </div>

        {!publicKey && (
          <div className="card p-4 mb-6 border-yellow-500/20 bg-yellow-500/5">
            <p className="text-yellow-400 text-sm font-body">
              Connect Freighter to auto-detect signers from your account.
              You can still create a proposal without connecting.
            </p>
          </div>
        )}

        <form onSubmit={submit} className="space-y-6">
          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <input
              id="description"
              type="text"
              className="input"
              placeholder="Q1 treasury distribution — 10,000 USDC to ops wallet"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={200}
            />
          </div>

          <div>
            <label className="label" htmlFor="xdr">
              Transaction XDR
            </label>
            <textarea
              id="xdr"
              className="input h-32 resize-none font-mono text-xs"
              placeholder="AAAAAgAAAAA... (base64-encoded Stellar transaction envelope)"
              value={form.transactionXdr}
              onChange={(e) =>
                setForm({ ...form, transactionXdr: e.target.value })
              }
            />
            <p className="text-stellar-muted text-xs mt-1 font-body">
              Build your transaction with the{" "}
              <a
                href="https://laboratory.stellar.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-stellar-accent hover:underline"
              >
                Stellar Laboratory
              </a>{" "}
              and paste the XDR here.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Network</label>
              <select
                className="input"
                value={form.network}
                onChange={(e) =>
                  setForm({
                    ...form,
                    network: e.target.value as "testnet" | "mainnet",
                  })
                }
              >
                {NETWORKS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Expires in</label>
              <select
                className="input"
                value={form.expiresIn}
                onChange={(e) =>
                  setForm({ ...form, expiresIn: e.target.value })
                }
              >
                <option value="86400">1 day</option>
                <option value="259200">3 days</option>
                <option value="604800">7 days (default)</option>
                <option value="2592000">30 days</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
              <p className="text-red-400 text-sm font-mono">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Creating proposal…" : "Create Proposal"}
          </button>
        </form>
      </main>
    </div>
  );
}
