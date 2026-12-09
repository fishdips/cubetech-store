import { Suspense } from "react";

import { OrderBoard } from "@/components/shop/order-board";
import { Shelves } from "@/components/shop/shelves";
import { StoreWindow, StoreWindowFallback } from "@/components/shop/store-window";
import { getFeaturedProducts, getShelves } from "@/lib/catalog";

async function HomeContent() {
  const [featured, shelves] = await Promise.all([getFeaturedProducts(4), getShelves(4)]);
  return (
    <>
      <StoreWindow featured={featured} />
      <Shelves shelves={shelves} />
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<StoreWindowFallback />}>
        <HomeContent />
      </Suspense>
      {/* static: ships in the prerendered shell while the shelves stream in */}
      <OrderBoard />
    </>
  );
}
