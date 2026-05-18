import Link from "next/link";
import { WalletButton } from "@/components/wallet/WalletButton";

export function AppHeader() {
  return (
    <header className="border-b border-stellar-border/40 bg-stellar-black/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-stellar-accent/10 border border-stellar-accent/30 flex items-center justify-center">
              <span className="text-stellar-accent text-xs font-mono font-bold">M</span>
            </div>
            <span className="font-display font-semibold text-stellar-text text-sm">
              stellar<span className="text-stellar-accent">multisig</span>
            </span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-stellar-muted hover:text-stellar-text transition-colors font-display text-sm"
            >
              Dashboard
            </Link>
            <Link
              href="/create"
              className="text-stellar-muted hover:text-stellar-text transition-colors font-display text-sm"
            >
              New Proposal
            </Link>
          </nav>
        </div>
        <WalletButton />
      </div>
    </header>
  );
}
