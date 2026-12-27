import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "StockSage AI — Understand Stocks. Decode Financials. Research Smarter.",
  description:
    "Institutional-grade, evidence-backed AI stock research and financial statement analysis for India (NSE/BSE) and United States (NYSE/NASDAQ) equities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#06090F] text-slate-100 antialiased min-h-screen font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
