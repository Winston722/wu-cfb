"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/",          label: "WU" },
  { href: "/underwood", label: "Underwood" },
  { href: "/worster",   label: "Worster" },
  { href: "/upcoming",  label: "Upcoming" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1">
      {navLinks.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`px-3 py-1.5 rounded text-sm transition-colors ${
              active
                ? "text-zinc-100 bg-zinc-800"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
