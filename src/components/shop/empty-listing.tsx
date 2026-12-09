import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { type ListingFilters, listingHref } from "@/lib/domain/listing";

/**
 * No products match: a paper note on the wall that says what was searched for and offers a
 * way back, instead of an empty shelf.
 */
export function EmptyListing({
  filters,
  categoryName,
}: {
  filters: ListingFilters;
  categoryName: string | null;
}) {
  const where = categoryName ? ` in ${categoryName}` : "";
  // Searching inside one category found nothing: the same search across the store may.
  const widen = filters.q && filters.category;

  return (
    <div className="bg-paper text-ink relative mx-auto w-full max-w-xl rounded-sm px-6 py-10 text-center md:px-10">
      <span
        aria-hidden="true"
        className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2"
      />
      <h2 className="font-sign text-grille text-2xl">Wala sa shelf, suki.</h2>
      <p className="text-muted mx-auto mt-3 max-w-[42ch] leading-relaxed">
        {filters.q ? (
          <>
            Nothing{where} matches &ldquo;{filters.q}&rdquo;. Try a shorter word or check the
            spelling.
          </>
        ) : (
          <>There&apos;s nothing{where} on the shelf right now. Check back soon.</>
        )}
      </p>
      <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        {widen && (
          <Link
            href={listingHref({ q: filters.q, sort: filters.sort })}
            className="text-grille border-grille hover:bg-grille/5 inline-flex min-h-12 items-center rounded-md border-2 px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
          >
            Search all categories
          </Link>
        )}
        <Link
          href="/products"
          className="bg-grille text-sign hover:bg-wall-deep group inline-flex min-h-12 items-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
        >
          See all products
          <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
