import Link from "next/link";

import { PRIMARY_BUTTON } from "@/components/admin/styles";

/** A product id that doesn't exist (deleted, or a mistyped address). */
export default function ProductNotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <div className="bg-paper rounded-md px-6 py-10 text-center">
        <h1 className="text-xl font-extrabold">Product not found</h1>
        <p className="text-muted mx-auto mt-2 max-w-[44ch]">It may have been deleted.</p>
        <Link href="/admin/products" className={`${PRIMARY_BUTTON} mt-6`}>
          See all products
        </Link>
      </div>
    </main>
  );
}
