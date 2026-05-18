"use client";

import { useWalletStore } from "@/lib/wallet-store";

function truncate(key: string) {
  return `${key.slice(0, 6)}...${key.slice(-4)}`;
}

export function WalletButton() {
  const { publicKey, isConnecting, error, connect, disconnect, network } =
    useWalletStore();

  if (publicKey) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-stellar-card border border-stellar-border rounded-lg px-3 py-2">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span className="font-mono text-xs text-stellar-text">
            {truncate(publicKey)}
          </span>
          <span className="font-mono text-xs text-stellar-muted uppercase">
            {network}
          </span>
        </div>
        <button onClick={disconnect} className="btn-ghost text-sm py-2">
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={connect}
        disabled={isConnecting}
        className="btn-primary text-sm py-2 px-4"
      >
        {isConnecting ? "Connecting…" : "Connect Freighter"}
      </button>
      {error && (
        <span className="text-red-400 text-xs font-mono">{error}</span>
      )}
    </div>
  );
}
