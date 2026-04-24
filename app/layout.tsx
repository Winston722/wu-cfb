import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Worster-Underwood CFB",
  description: "College football power ratings and résumé rankings by Worster & Underwood.",
};

const navLinks = [
  { href: "/",          label: "WU" },
  { href: "/underwood", label: "Underwood" },
  { href: "/worster",   label: "Worster" },
  { href: "/upcoming",  label: "Upcoming" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <header className="border-b border-zinc-800 sticky top-0 z-10 bg-zinc-950/90 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-8 h-14">
            <span className="font-semibold tracking-tight text-amber-400 text-lg">WU CFB</span>
            <nav className="flex gap-1">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="px-3 py-1.5 rounded text-sm text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
          {children}
        </main>
        <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-600">
          Worster-Underwood CFB — updated daily during the season
        </footer>
      </body>
    </html>
  );
}
