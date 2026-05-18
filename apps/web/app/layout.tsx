import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Stellar MultiSig — Coordinate multi-signature transactions",
  description:
    "Open-source, self-hostable UI for coordinating multi-signature transactions on Stellar. Built for DAOs, treasuries, and institutional wallets.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    title: "Stellar MultiSig Coordinator",
    description:
      "The missing piece for Stellar multi-sig coordination. Finally.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stellar MultiSig Coordinator",
    description: "Coordinate multi-sig transactions on Stellar — no more manual rounds.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
