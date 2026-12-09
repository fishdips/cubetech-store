import { Suspense } from "react";

import { Shelves } from "@/components/shop/shelves";
import { StoreWindow, StoreWindowFallback } from "@/components/shop/store-window";
import { getFeaturedProducts, getShelves } from "@/lib/catalog";

async function HomeContent() {
  const featured = await getFeaturedProducts(4);
  const shelves = await getShelves(
    4,
    featured.map((product) => product.id),
  );
  return (
    <>
      <StoreWindow featured={featured} />
      <Shelves shelves={shelves} />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<StoreWindowFallback />}>
      <HomeContent />
    </Suspense>
  );
}
