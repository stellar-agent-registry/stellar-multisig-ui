import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-stellar-black relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--stellar-border) 1px, transparent 1px), linear-gradient(90deg, var(--stellar-border) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Radial glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full opacity-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, #00E5FF 0%, #0066CC 40%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-stellar-border/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-stellar-accent/10 border border-stellar-accent/30 flex items-center justify-center">
            <span className="text-stellar-accent text-sm font-mono font-bold">M</span>
          </div>
          <span className="font-display font-semibold text-stellar-text">
            stellar<span className="text-stellar-accent">multisig</span>
          </span>
        </div>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com/stellar-multisig-ui/stellar-multisig-ui"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stellar-muted hover:text-stellar-text transition-colors font-display text-sm"
          >
            GitHub
          </a>
          <a
            href="https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0021.md"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stellar-muted hover:text-stellar-text transition-colors font-display text-sm"
          >
            SEP-0021
          </a>
          <Link href="/dashboard" className="btn-primary text-sm py-2 px-4">
            Launch App
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center pt-24 pb-20 px-4">
        <div className="inline-flex items-center gap-2 bg-stellar-card border border-stellar-border rounded-full px-4 py-2 mb-8">
          <div className="w-1.5 h-1.5 rounded-full bg-stellar-accent animate-pulse" />
          <span className="text-stellar-muted text-xs font-mono">
            SEP-0021 coordination layer — 7 years in the making
          </span>
        </div>

        <h1 className="font-display font-bold text-6xl md:text-7xl text-stellar-text max-w-4xl leading-tight mb-6">
          Multi-sig coordination,{" "}
          <span className="text-stellar-accent">finally open-source</span>
        </h1>

        <p className="text-stellar-muted text-xl max-w-2xl mb-10 font-body leading-relaxed">
          Create a proposal → share a link → co-signers connect Freighter →
          auto-submits when threshold is met. No more manual rounds.
          No more building this yourself.
        </p>

        <div className="flex items-center gap-4">
          <Link href="/create" className="btn-primary">
            Create Proposal
          </Link>
          <Link href="/dashboard" className="btn-secondary">
            View Dashboard
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-3 gap-8 max-w-2xl">
          {[
            { value: "0", label: "Open-source alternatives" },
            { value: "2018", label: "Year SEP-0021 was drafted" },
            { value: "∞", label: "Teams who had to rebuild this" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display font-bold text-4xl text-stellar-accent mb-1">
                {stat.value}
              </div>
              <div className="text-stellar-muted text-sm font-body">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 py-20 px-8 border-t border-stellar-border/40">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display font-bold text-3xl text-stellar-text text-center mb-4">
            How it works
          </h2>
          <p className="text-stellar-muted text-center mb-16 font-body">
            Four steps. One shared link. Zero custom infrastructure.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Build transaction",
                desc: "Paste XDR or use the visual builder to construct your Stellar transaction",
              },
              {
                step: "02",
                title: "Share the link",
                desc: "Get a unique proposal URL. Send it to all required co-signers",
              },
              {
                step: "03",
                title: "Co-signers sign",
                desc: "Each signer connects Freighter and adds their signature",
              },
              {
                step: "04",
                title: "Auto-submit",
                desc: "Once threshold weight is met, the transaction submits automatically",
              },
            ].map((step) => (
              <div key={step.step} className="card p-6 relative">
                <div className="font-mono text-xs text-stellar-accent/50 mb-3">
                  {step.step}
                </div>
                <h3 className="font-display font-semibold text-stellar-text mb-2">
                  {step.title}
                </h3>
                <p className="text-stellar-muted text-sm font-body leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SDK callout */}
      <section className="relative z-10 py-20 px-8 border-t border-stellar-border/40">
        <div className="max-w-3xl mx-auto">
          <div className="card p-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-stellar-accent/10 border border-stellar-accent/30 flex items-center justify-center shrink-0">
                <span className="text-stellar-accent font-mono text-xs">SDK</span>
              </div>
              <div>
                <h3 className="font-display font-semibold text-stellar-text text-xl mb-2">
                  Also ships as a TypeScript SDK
                </h3>
                <p className="text-stellar-muted font-body mb-6">
                  Integrate multi-sig coordination directly into your own wallet or dApp.
                </p>
                <pre className="bg-stellar-dark rounded-lg p-4 font-mono text-sm text-stellar-text/80 overflow-x-auto">
                  <code>{`import { MultisigSDK } from '@stellar-multisig/sdk';

const multisig = new MultisigSDK({ apiUrl: 'https://...' });

const proposal = await multisig.propose({ transactionXdr, description });

if (multisig.isReady(proposal)) {
  const result = await multisig.submit(proposal);
}`}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 px-8 border-t border-stellar-border/40 flex items-center justify-between">
        <span className="font-mono text-xs text-stellar-muted">
          stellar-multisig-ui · MIT License
        </span>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com/stellar-multisig-ui"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stellar-muted hover:text-stellar-text transition-colors font-mono text-xs"
          >
            GitHub org
          </a>
          <a
            href="https://stellar.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stellar-muted hover:text-stellar-text transition-colors font-mono text-xs"
          >
            stellar.org
          </a>
        </div>
      </footer>
    </main>
  );
}
