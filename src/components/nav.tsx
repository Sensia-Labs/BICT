"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Bell, History, Settings } from "lucide-react";

const items = [
  { href: "/", label: "Live", icon: Activity },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? path === "/" || path.startsWith("/zones") : path.startsWith(href);
        return (
          <Link key={href} href={href}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:bg-slate-100"}`}>
            <Icon size={16} /> <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
