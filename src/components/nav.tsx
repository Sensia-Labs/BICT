"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Bell, CircleUserRound, Cpu, LineChart, Map, Settings } from "lucide-react";

const items = [
  { href: "/dashboard", label: "Live", icon: Activity },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/map", label: "Map", icon: Map },
  { href: "/history", label: "History", icon: LineChart },
  { href: "/devices", label: "Devices", icon: Cpu },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Nav({ alerts = 0 }: { alerts?: number }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 lg:flex-col">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/dashboard" ? path === href || path.startsWith("/zones") : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active ? "bg-white text-ink shadow-[0_1px_0_#dce5e3,0_0_0_1px_#dce5e3]" : "text-ink-soft hover:text-ink"}`}>
            <Icon size={17} strokeWidth={active ? 2.25 : 1.75} />
            <span className="hidden sm:inline">{label}</span>
            {label === "Alerts" && alerts > 0 && (
              <span className="ml-auto rounded-full bg-hot px-1.5 text-xs font-semibold text-white tnum">{alerts}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
