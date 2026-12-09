import Link from "next/link";
import { Suspense } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { SachetStrip, SachetStripFallback } from "@/components/shop/sachet-strip";
import { Signboard } from "@/components/shop/signboard";
import { StoreFooter } from "@/components/shop/store-footer";

// Any unknown URL. It keeps the store front (sign, categories, footer) so the shopper is never
// stranded, and says plainly that the page isn't there rather than guessing why.
export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Signboard />
      <Suspense fallback={<SachetStripFallback />}>
        <SachetStrip />
      </Suspense>
      <main id="main" className="bg-wall painted flex flex-1 items-start px-3 py-12 md:py-20">
        <div className="bg-paper text-ink relative mx-auto w-full max-w-xl rounded-sm px-6 py-10 text-center md:px-10">
          <span
            aria-hidden="true"
            className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2"
          />
          <p className="font-sign text-paint text-5xl md:text-6xl">404</p>
          <h1 className="font-sign text-grille mt-3 text-2xl">Wala dito, suki.</h1>
          <p className="text-muted mx-auto mt-3 max-w-[42ch] leading-relaxed">
            That page isn&apos;t on our shelves. It may have moved, or that part of the store
            isn&apos;t open yet.
          </p>
          <Link
            href="/"
            className="bg-grille text-sign hover:bg-wall-deep group mt-7 inline-flex min-h-12 items-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
          >
            Back to the store front
            <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
