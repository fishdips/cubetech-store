import Image from "next/image";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { QuickAdd } from "@/components/shop/quick-add";

import type { ProductCardData } from "@/lib/catalog";
import { formatPrice } from "@/lib/domain/money";
import { stockLabel, stockStatus } from "@/lib/domain/stock";

// Grid cells are ~25% of the 72rem container on desktop and ~50% of the screen on phones.
const IMAGE_SIZES = "(min-width: 1152px) 280px, (min-width: 768px) 25vw, 50vw";

/**
 * A product on a store shelf: its photo framed like a print standing on the wooden board, and
 * a paper price tag hanging from the board's edge. Sold-out goods fade back; their tag says so.
 */
export function ProductCard({
  product,
  priority = false,
  compact = false,
  quickAdd = !compact,
}: {
  product: ProductCardData;
  /** Load the image immediately (only for goods visible on first paint). */
  priority?: boolean;
  /** Shorter frame from md up (the store window), so the headline and button stay on screen. */
  compact?: boolean;
  /** Show the quantity picker and Add button under the tag (off in the compact store window). */
  quickAdd?: boolean;
}) {
  const status = stockStatus(product.stock);
  const soldOut = status === "out";
  const isDrawing = product.imageUrl.endsWith(".svg");

  return (
    <div className="flex h-full flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="group flex flex-1 flex-col rounded-sm"
        aria-label={`${product.name}, ${formatPrice(product.priceCents)}, ${stockLabel(product.stock)}`}
      >
        {/* the framed photo standing on its stretch of shelf board */}
        <ShelfStage>
          <div
            className={`bg-paper relative ${frameAspect(compact)} overflow-hidden rounded-[2px] p-1`}
          >
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src={product.imageUrl}
                alt=""
                fill
                sizes={IMAGE_SIZES}
                preload={priority}
                loading={priority ? "eager" : "lazy"}
                unoptimized={isDrawing}
                className={`transition-[scale] duration-700 ease-(--ease-out-expo) motion-safe:group-hover:scale-[1.06] ${
                  isDrawing ? "object-contain p-2" : "object-cover"
                } ${soldOut ? "opacity-45 grayscale" : ""}`}
              />
              {/* appears on hover / keyboard focus: says what clicking does */}
              <span
                aria-hidden="true"
                className="bg-grille/90 text-paper absolute right-1.5 bottom-1.5 flex translate-y-1 items-center gap-1 rounded-sm px-2 py-1 text-xs font-bold opacity-0 transition-[opacity,translate] duration-300 ease-(--ease-out-expo) group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
              >
                View
                <ArrowRightIcon className="size-3.5" />
              </span>
            </div>
          </div>
        </ShelfStage>

        {/* the paper price tag, hanging from the board's edge */}
        <div className="bg-paper text-ink motion-safe:group-hover:animate-tag-swing relative mx-2 flex flex-1 origin-top flex-col rounded-b-md px-3 pt-2.5 pb-3">
          <span
            className={`tabular text-lg leading-tight font-extrabold whitespace-nowrap sm:text-xl ${
              soldOut ? "text-muted" : "text-paint"
            }`}
          >
            {formatPrice(product.priceCents)}
          </span>
          <span className="mt-1 line-clamp-2 text-sm leading-snug font-bold group-hover:underline">
            {product.name}
          </span>
          <span
            className={`mt-auto flex items-center gap-1.5 pt-2 text-xs font-bold ${
              status === "out" ? "text-paint" : status === "low" ? "text-low" : "text-wall"
            }`}
          >
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
            {stockLabel(product.stock)}
          </span>
        </div>
      </Link>
      {quickAdd && (
        // the order slip: a separate piece of paper under the tag, outside the link
        <div className="bg-paper mx-2 mt-1.5 rounded-md px-2.5 py-2.5 lg:px-3">
          <QuickAdd
            productId={product.id}
            productName={product.name}
            unitPriceCents={product.priceCents}
            stock={product.stock}
          />
        </div>
      )}
    </div>
  );
}

function frameAspect(compact: boolean) {
  return compact ? "aspect-[5/4] md:aspect-[3/2]" : "aspect-[5/4]";
}

/** One stretch of shelf: goods stand on a wooden board. Empty stretches keep the board whole. */
export function ShelfStage({
  children,
  compact = false,
}: {
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="border-shelf -mx-px border-b-[10px] px-2.5 pt-3 sm:px-3">
      {children ?? <div aria-hidden="true" className={frameAspect(compact)} />}
    </div>
  );
}

/**
 * Pads a short shelf with empty board so the board runs the full width of the row. Phones show
 * 2 columns and wider screens 4, so slots needed only for the 4-column row are hidden on phones.
 */
export function EmptyShelfSlots({ count, compact = false }: { count: number; compact?: boolean }) {
  const forFour = (4 - (count % 4)) % 4;
  const forTwo = (2 - (count % 2)) % 2;
  return Array.from({ length: forFour }, (_, i) => (
    <li key={`empty-${i}`} aria-hidden="true" className={i < forTwo ? undefined : "max-md:hidden"}>
      <ShelfStage compact={compact} />
    </li>
  ));
}
