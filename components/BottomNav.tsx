"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Mon Monde", icon: "globe" },
  { href: "/pepites", label: "Pépites", icon: "star" },
  { href: "/respiration", label: "Respiration", icon: "wind" },
  { href: "/sanctuaire", label: "Sanctuaire", icon: "moon" },
  { href: "/profil", label: "Profil", icon: "user" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      <ul className="pointer-events-auto flex w-full max-w-md gap-1 rounded-[28px] border border-outline-soft bg-nav p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.12)]">
        {TABS.map((tab) => {
          const active = isActive(pathname, tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-[22px] px-1 py-1.5 text-[11px] font-bold transition-colors ${
                  active ? "bg-sun text-sun-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Icon name={tab.icon} size={22} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
