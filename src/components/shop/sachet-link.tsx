"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { parseListingParams } from "@/lib/domain/listing";

/**
 * A category sachet's link. It marks itself as the current page (aria-current) when the
 * listing is showing its category, or, for "All products", no category; the sachet's label
 * styles itself from that attribute.
 */
export function SachetLink({
  category,
  className,
  children,
}: {
  /** category slug, or null for "All products" */
  category: string | null;
  className: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current =
    pathname === "/products" &&
    parseListingParams(Object.fromEntries(searchParams)).category === category;

  return (
    <Link
      href={category ? `/products?category=${category}` : "/products"}
      aria-current={current ? "page" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}
