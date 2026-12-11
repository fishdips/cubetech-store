import Link from "next/link";

/** An order number that doesn't exist (mistyped, or an old link). */
export default function OrderNotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <div className="bg-paper rounded-md px-6 py-10 text-center">
        <h1 className="text-xl font-extrabold">Order not found</h1>
        <p className="text-muted mx-auto mt-2 max-w-[44ch]">
          There&apos;s no order with that number. Check the number, or find it in the list.
        </p>
        <Link
          href="/admin/orders"
          className="bg-grille text-sign hover:bg-wall-deep mt-6 inline-flex min-h-12 items-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
        >
          See all orders
        </Link>
      </div>
    </main>
  );
}
