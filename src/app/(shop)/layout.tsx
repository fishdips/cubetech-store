import { Suspense } from "react";

import { SachetStrip, SachetStripFallback } from "@/components/shop/sachet-strip";
import { Signboard } from "@/components/shop/signboard";
import { StoreFooter } from "@/components/shop/store-footer";

// Customer-facing layout. The "(shop)" folder is a route group: it does not appear in the URL,
// it only lets every customer page share the store front: signboard, sachet menu, footer.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <a
        href="#main"
        className="bg-sign text-grille sr-only z-50 rounded-md px-4 py-3 font-bold focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Signboard />
      <Suspense fallback={<SachetStripFallback />}>
        <SachetStrip />
      </Suspense>
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <StoreFooter />
    </div>
  );
}
