import type { Metadata } from "next";
import { Inter, Crimson_Text } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });
const crimson = Crimson_Text({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-crimson",
  display: "swap",
});

export const metadata: Metadata = {
  title: "U.S. Department of War — Duty Scheduler",
  description: "Fair duty scheduling for military units",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${crimson.variable} bg-gray-950 text-white min-h-screen`}>

        {/* ── American flag tricolor stripe ── */}
        <div className="h-[4px] bg-[#B22234]" />
        <div className="h-[3px] bg-white" />
        <div className="h-[4px] bg-[#002868]" />

        {/* Official gov-style banner */}
        <div className="bg-[#071320] border-b border-[#1e3050] px-6 py-1.5 flex items-center justify-center gap-3 text-[11px] font-mono tracking-widest uppercase">
          <span className="text-[#B22234] font-bold">★</span>
          <span className="text-white/60">U.S. Department of War</span>
          <span className="text-[#002868] opacity-60">·</span>
          <span className="text-white/40">Official Military Operations System</span>
          <span className="text-[#002868] opacity-60">·</span>
          <span className="text-[#B22234]/80 font-semibold">UNCLASSIFIED</span>
          <span className="text-[#B22234] font-bold">★</span>
        </div>

        <nav className="relative bg-gray-900/90 backdrop-blur-md border-b border-gray-700/60 px-6 py-3 flex items-center justify-between sticky top-0 z-40 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
          {/* Flag-gradient top accent line */}
          <div className="absolute top-0 inset-x-0 h-[2px] flag-stripe opacity-70" />

          <div className="flex items-center gap-3">
            {/* DoD-style seal badge with flag colors */}
            <div className="logo-glow w-10 h-10 rounded-lg overflow-hidden border border-gold-700/50 shrink-0 flex flex-col">
              {/* Red stripe */}
              <div className="h-[3px] bg-[#B22234]" />
              {/* Main content */}
              <div className="flex-1 bg-gradient-to-br from-[#254367] to-[#0e1a2d] flex flex-col items-center justify-center">
                <span className="text-gold-400 text-[10px] font-bold leading-none tracking-widest">DOW</span>
                <span className="text-gold-600 text-[8px] leading-none mt-0.5">★★★</span>
              </div>
              {/* Blue stripe */}
              <div className="h-[3px] bg-[#002868]" />
            </div>
            <div>
              <div className="font-crimson font-bold text-white tracking-wide text-lg leading-tight">
                Military Duty Scheduler
              </div>
              <div className="text-[10px] text-gold-600/80 font-mono tracking-[0.2em] uppercase leading-none mt-0.5">
                Unit Operations
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Link
              href="/"
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800/80 rounded-lg transition-all font-medium"
            >
              Scheduler
            </Link>
            <Link
              href="/history"
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-gray-800/80 rounded-lg transition-all font-medium"
            >
              History
            </Link>
          </div>
        </nav>

        <main className="min-h-[calc(100vh-100px)]">{children}</main>

        {/* ── Footer flag stripe ── */}
        <div className="h-[2px] bg-[#B22234]" />
        <div className="h-[2px] bg-white opacity-30" />
        <div className="h-[2px] bg-[#002868]" />
      </body>
    </html>
  );
}
