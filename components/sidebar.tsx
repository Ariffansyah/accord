"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, Library, FileText, Settings } from "lucide-react";

const NAV = [
  { href: "/", label: "Projects", icon: FolderKanban },
  { href: "/sow", label: "SOW Library", icon: Library },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex shrink-0 flex-col bg-charcoal md:w-64">
      <Link
        href="/"
        className="flex items-center gap-2.5 px-4 pt-4 pb-3 md:gap-3 md:px-6 md:pt-7 md:pb-6"
      >
        <Image
          src="/logo-mark.png"
          alt=""
          width={308}
          height={278}
          priority
          className="h-5 w-auto md:h-6"
        />
        <span className="text-base font-semibold tracking-tight text-white">
          Accord
        </span>
      </Link>

      <nav
        aria-label="Main"
        className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:gap-0.5 md:overflow-visible md:px-3 md:pb-0"
      >
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors md:gap-3 ${
                active
                  ? "bg-white/10 font-medium text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
              }`}
            >
              {active && (
                <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accord md:inset-x-auto md:inset-y-1.5 md:left-0 md:h-auto md:w-0.5" />
              )}
              <Icon className="size-4" strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden px-6 py-6 md:block">
        <p className="text-xs font-medium text-slate-300">Accord</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Change request manager
        </p>
      </div>
    </aside>
  );
}
