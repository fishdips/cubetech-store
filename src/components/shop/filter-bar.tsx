import Form from "next/form";

import { AutoSubmitSelect } from "@/components/shop/auto-submit-select";
import {
  type ListingFilters,
  MAX_SEARCH_LENGTH,
  SORT_LABELS,
  SORT_OPTIONS,
} from "@/lib/domain/listing";

type CategoryOption = { slug: string; name: string };

const FIELD =
  "bg-paper text-ink border-grille/35 hover:border-grille/60 min-h-11 w-full rounded-md border-2 px-3 transition-colors duration-150";
const LABEL = "text-grille mb-1 block text-sm font-bold";

/**
 * Search, category and sort in one GET form, so the filters live in the URL: the back button,
 * shared links and no-JavaScript browsers all work. next/form turns the submit into a client-side
 * navigation when JavaScript is available.
 */
export function FilterBar({
  filters,
  categories,
}: {
  filters: ListingFilters;
  categories: CategoryOption[];
}) {
  return (
    <Form
      action="/products"
      role="search"
      aria-label="Filter products"
      // a new key per filter set resets the fields when a sachet link changes the URL
      key={`${filters.q}|${filters.category}|${filters.sort}`}
      className="bg-paper painted relative grid grid-cols-2 gap-4 rounded-sm px-4 pt-6 pb-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-end md:px-6"
    >
      {/* tape holding the order slip to the wall */}
      <span aria-hidden="true" className="bg-sign/80 absolute -top-2.5 left-8 h-5 w-16 -rotate-2" />
      <div className="col-span-2 md:col-span-1">
        <label htmlFor="filter-q" className={LABEL}>
          Search products
        </label>
        <div className="flex gap-2">
          <input
            id="filter-q"
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={MAX_SEARCH_LENGTH}
            placeholder="Barako, dripper, mug…"
            autoComplete="off"
            enterKeyHint="search"
            className={`${FIELD} placeholder:text-muted/80 min-w-0`}
          />
          <button
            type="submit"
            className="bg-grille text-sign hover:bg-wall-deep min-h-11 shrink-0 rounded-md px-4 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px md:px-5"
          >
            Search
          </button>
        </div>
      </div>
      <div>
        <label htmlFor="filter-category" className={LABEL}>
          Category
        </label>
        <AutoSubmitSelect
          id="filter-category"
          name="category"
          defaultValue={filters.category ?? ""}
          className={FIELD}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </AutoSubmitSelect>
      </div>
      <div>
        <label htmlFor="filter-sort" className={LABEL}>
          Sort by
        </label>
        <AutoSubmitSelect
          id="filter-sort"
          name="sort"
          defaultValue={filters.sort}
          className={FIELD}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {SORT_LABELS[option]}
            </option>
          ))}
        </AutoSubmitSelect>
      </div>
    </Form>
  );
}
