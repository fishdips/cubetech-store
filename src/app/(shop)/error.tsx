"use client";

import { ErrorNotice } from "@/components/error-notice";

/** A store page failed; the sign, menu and footer stay. */
export default function ShopError(props: { error: unknown; retry: () => void }) {
  return (
    <div className="bg-wall painted flex-1 px-3 py-12 md:py-20">
      <ErrorNotice {...props}> Anything in your cart is still there.</ErrorNotice>
    </div>
  );
}
