"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/orders", label: "Orders", exact: false },
  { href: "/admin/products", label: "Products", exact: false },
  { href: "/admin/categories", label: "Categories", exact: false },
  { href: "/admin/customers", label: "Customers", exact: false },
] as const;

/** The admin's sections; the current one is marked for screen readers too (aria-current). */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-wrap max-sm:-mx-2 sm:gap-1">
        {LINKS.map(({ href, label, exact }) => {
          const current = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-md px-1.5 text-[0.8125rem] font-bold transition-colors duration-150 sm:px-2.5 sm:text-sm lg:px-3 ${
                  current ? "bg-grille text-paper" : "text-ink hover:bg-grille/8"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
