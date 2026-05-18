"use client";

import { create } from "zustand";

interface WalletState {
  publicKey: string | null;
  network: "testnet" | "mainnet";
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  setNetwork: (network: "testnet" | "mainnet") => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  publicKey: null,
  network: "testnet",
  isConnecting: false,
  error: null,

  connect: async () => {
    set({ isConnecting: true, error: null });
    try {
      // Dynamic import to avoid SSR issues
      const freighter = await import("@stellar/freighter-api");

      const isConnected = await freighter.isConnected();
      if (!isConnected.isConnected) {
        throw new Error(
          "Freighter is not installed. Please install the Freighter extension."
        );
      }

      const access = await freighter.requestAccess();
      if (access.error) {
        throw new Error(access.error);
      }

      const networkDetails = await freighter.getNetworkDetails();
      const network =
        networkDetails.networkPassphrase ===
        "Public Global Stellar Network ; September 2015"
          ? "mainnet"
          : "testnet";

      set({
        publicKey: access.address,
        network,
        isConnecting: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to connect";
      set({ error: message, isConnecting: false });
    }
  },

  disconnect: () => {
    set({ publicKey: null, error: null });
  },

  setNetwork: (network) => {
    set({ network });
  },
}));
