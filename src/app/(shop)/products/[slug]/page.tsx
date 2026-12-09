import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { AddToCart } from "@/components/shop/add-to-cart";
import { EmptyShelfSlots, ProductCard } from "@/components/shop/product-card";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/domain/money";
import { stockLabel, stockStatus } from "@/lib/domain/stock";

type Props = PageProps<"/products/[slug]">;

/** Search snippets want ~155 characters; cut at a word boundary. */
function snippet(text: string, max = 155) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, flat.lastIndexOf(" ", max - 1))}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Product not found" };
  if (!product.isActive) {
    return { title: `${product.name} (no longer available)`, robots: { index: false } };
  }
  return {
    title: product.name,
    description: snippet(product.description),
  };
}

function Breadcrumbs({
  category,
  name,
}: {
  category: { name: string; slug: string };
  name: string;
}) {
  const link = "text-wall-tint hover:text-paper underline-offset-4 hover:underline";
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold">
        <li>
          <Link href="/products" className={link}>
            Shop all
          </Link>
        </li>
        <li aria-hidden="true" className="text-wall-tint/70">
          /
        </li>
        <li>
          <Link href={`/products?category=${category.slug}`} className={link}>
            {category.name}
          </Link>
        </li>
        <li aria-hidden="true" className="text-wall-tint/70">
          /
        </li>
        <li aria-current="page" className="text-paper line-clamp-1">
          {name}
        </li>
      </ol>
    </nav>
  );
}

type CardProducts = Awaited<ReturnType<typeof getRelatedProducts>>;

/** A shelf of other goods from the same category. */
function RelatedShelf({ heading, products }: { heading: string; products: CardProducts }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="related-heading" className="mt-14 md:mt-16">
      <div className="flex items-end justify-between gap-4">
        <h2
          id="related-heading"
          className="bg-grille text-sign font-sign rounded-t-md px-4 pt-2 pb-1.5 text-base md:text-lg"
        >
          {heading}
        </h2>
      </div>
      <ul className="bg-grille grid grid-cols-2 gap-y-5 rounded-tr-md rounded-b-md px-2 pt-2 pb-5 md:grid-cols-4 md:px-5 md:pt-3">
        {products.map((item) => (
          <li key={item.id}>
            <ProductCard product={item} />
          </li>
        ))}
        <EmptyShelfSlots count={products.length} />
      </ul>
    </section>
  );
}

/**
 * A product the store has stopped selling. Old links and bookmarks land here: say so plainly,
 * show no price and no way to buy it, and point to the rest of its shelf.
 */
function Unavailable({
  product,
  related,
}: {
  product: { name: string; category: { name: string; slug: string } };
  related: CardProducts;
}) {
  return (
    <>
      <Breadcrumbs category={product.category} name={product.name} />
      <div className="bg-paper text-ink relative mx-auto mt-8 w-full max-w-xl rounded-sm px-6 py-10 text-center md:px-10">
        <span
          aria-hidden="true"
          className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2"
        />
        <p className="text-paint text-sm font-extrabold tracking-wide uppercase">
          No longer available
        </p>
        <h1 className="font-sign text-grille mt-2 text-2xl">{product.name}</h1>
        <p className="text-muted mx-auto mt-3 max-w-[42ch] leading-relaxed">
          We&apos;ve stopped selling this item, so it can&apos;t be ordered. Have a look at
          what&apos;s still on the {product.category.name} shelf.
        </p>
        <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href={`/products?category=${product.category.slug}`}
            className="bg-grille text-sign hover:bg-wall-deep group inline-flex min-h-12 items-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
          >
            Browse {product.category.name}
            <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
          </Link>
          <Link
            href="/products"
            className="text-grille border-grille hover:bg-grille/5 inline-flex min-h-12 items-center rounded-md border-2 px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
          >
            See all products
          </Link>
        </div>
      </div>
      <RelatedShelf heading={`Still on the ${product.category.name} shelf`} products={related} />
    </>
  );
}

async function ProductDetail({ params }: { params: Props["params"] }) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category.id, product.id);
  if (!product.isActive) {
    return <Unavailable product={product} related={related} />;
  }

  const status = stockStatus(product.stock);
  const isDrawing = product.imageUrl.endsWith(".svg");

  return (
    <>
      <Breadcrumbs category={product.category} name={product.name} />

      <article className="mt-6 grid gap-8 md:mt-8 md:grid-cols-2 md:gap-10 lg:gap-14">
        {/* the photo framed like a print, standing on a stretch of shelf */}
        <div className="border-shelf border-b-[12px] md:self-start">
          <div className="bg-paper relative aspect-[5/4] rounded-[2px] p-1.5">
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw"
                preload
                loading="eager"
                unoptimized={isDrawing}
                className={`${isDrawing ? "object-contain p-4" : "object-cover"} ${
                  status === "out" ? "opacity-45 grayscale" : ""
                }`}
              />
            </div>
          </div>
        </div>

        {/* the paper tag, grown into the product's own notice */}
        <div className="bg-paper text-ink relative rounded-sm px-5 pt-7 pb-6 md:px-8 md:pt-9">
          <span
            aria-hidden="true"
            className="bg-sign/80 absolute -top-2.5 left-8 h-5 w-16 rotate-2"
          />
          <h1 className="font-sign text-grille text-2xl leading-tight md:text-3xl">
            {product.name}
          </h1>
          <p
            className={`tabular mt-3 text-2xl font-extrabold md:text-3xl ${
              status === "out" ? "text-muted" : "text-paint"
            }`}
          >
            {formatPrice(product.priceCents)}
          </p>
          <p
            className={`mt-2 flex items-center gap-2 text-sm font-bold ${
              status === "out" ? "text-paint" : status === "low" ? "text-low" : "text-wall"
            }`}
          >
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-current" />
            {stockLabel(product.stock)}
          </p>

          <div className="mt-6">
            <AddToCart
              productId={product.id}
              unitPriceCents={product.priceCents}
              stock={product.stock}
            />
          </div>

          <div className="border-grille/15 mt-4 space-y-3 border-t pt-5 leading-relaxed">
            {product.description.split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i} className="max-w-[60ch]">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>

      <RelatedShelf heading={`More from ${product.category.name}`} products={related} />
    </>
  );
}

/** Shown while the product loads: the same two columns, blank. */
function DetailFallback() {
  return (
    <div aria-hidden="true">
      <div className="bg-wall-tint/20 h-5 w-64 rounded-sm" />
      <div className="mt-6 grid gap-8 md:mt-8 md:grid-cols-2 md:gap-10 lg:gap-14">
        <div className="border-shelf border-b-[12px]">
          <div className="bg-paper/60 aspect-[5/4] rounded-[2px]" />
        </div>
        <div className="bg-paper/60 h-80 rounded-sm" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="bg-wall painted flex-1 px-3 py-8 md:px-4 md:py-12">
      <div className="mx-auto max-w-6xl">
        <Suspense fallback={<DetailFallback />}>
          <ProductDetail params={params} />
        </Suspense>
      </div>
    </div>
  );
}
