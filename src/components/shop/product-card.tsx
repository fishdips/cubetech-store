import Image from "next/image";
import Link from "next/link";

import type { ProductCardData } from "@/lib/catalog";
import { formatPrice } from "@/lib/domain/money";
import { stockLabel, stockStatus } from "@/lib/domain/stock";

/**
 * A product standing on a wooden shelf with a paper price tag hanging from the shelf edge.
 * Sold-out goods fade back and their tag says so (they stay visible, but can't be ordered).
 */
export function ProductCard({
  product,
  priority = false,
  compact = false,
}: {
  product: ProductCardData;
  /** Load the image immediately (only for goods visible on first paint). */
  priority?: boolean;
  /** Shorter shelf stage, used in the store window so the headline stays on screen. */
  compact?: boolean;
}) {
  const status = stockStatus(product.stock);
  const soldOut = status === "out";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col outline-offset-4"
      aria-label={`${product.name}, ${formatPrice(product.priceCents)}, ${stockLabel(product.stock)}`}
    >
      {/* the good on its shelf */}
      <div
        className={`border-shelf relative flex ${compact ? "aspect-[4/3] sm:aspect-[3/2]" : "aspect-[5/4]"} items-end justify-center border-b-[10px] px-4 pt-4`}
      >
        <Image
          src={product.imageUrl}
          alt=""
          width={240}
          height={240}
          preload={priority}
          loading={priority ? "eager" : "lazy"}
          unoptimized={product.imageUrl.endsWith(".svg")}
          className={`h-auto max-h-full w-full max-w-[11rem] object-contain object-bottom transition-transform duration-500 ease-(--ease-out-expo) group-hover:-translate-y-1.5 ${
            soldOut ? "opacity-40 grayscale" : ""
          }`}
        />
      </div>

      {/* the paper price tag, hanging from the shelf edge */}
      <div className="bg-paper text-ink relative mx-2 -mt-px flex flex-1 flex-col rounded-b-md px-3 pt-3 pb-3.5">
        <span
          aria-hidden="true"
          className="border-grille/60 bg-concrete absolute top-1.5 left-1/2 size-2 -translate-x-1/2 rounded-full border"
        />
        <span className="text-muted mt-1 text-[0.7rem] font-bold tracking-wider uppercase">
          {product.category.name}
        </span>
        <span className="mt-0.5 text-[0.95rem] leading-snug font-bold group-hover:underline">
          {product.name}
        </span>
        <span className="mt-auto flex flex-col gap-0.5 pt-2">
          <span
            className={`tabular text-lg font-extrabold whitespace-nowrap ${soldOut ? "text-muted" : "text-paint"}`}
          >
            {formatPrice(product.priceCents)}
          </span>
          <span
            className={`text-xs font-bold ${
              status === "out" ? "text-paint" : status === "low" ? "text-low" : "text-wall"
            }`}
          >
            {stockLabel(product.stock)}
          </span>
        </span>
      </div>
    </Link>
  );
}
