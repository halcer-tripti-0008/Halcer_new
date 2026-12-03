"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type AdminIconName } from "./Icon";

export interface NavItem {
  href: string;
  label: string;
  icon: AdminIconName;
  count?: number;
}

export function AdminNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav className="adm-nav" aria-label="Admin">
      {items.map((i) => {
        const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link prefetch={false} key={i.href} href={i.href} className={`adm-nav__item${active ? " is-active" : ""}`} aria-current={active ? "page" : undefined}>
            <Icon name={i.icon} />
            <span className="adm-nav__label">{i.label}</span>
            {i.count !== undefined && <span className="adm-nav__count">{i.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
