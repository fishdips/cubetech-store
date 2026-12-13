import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { formatDateTimeLong } from "@/lib/domain/dates";
import { formatPrice } from "@/lib/domain/money";
import { firstName, nextSteps, statusNote } from "@/lib/domain/order-receipt";
import { isFinal, STATUS_LABELS } from "@/lib/domain/order-status";
import { PAYMENT_METHOD_LABELS } from "@/lib/domain/validation";
import { getOrderByToken } from "@/lib/orders";

type Props = PageProps<"/orders/[token]">;

// The link is private to the customer: never index it, and don't put the order number in the
// tab title (titles end up in history lists and shared screenshots more often than pages do).
export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

async function OrderReceipt({ params }: { params: Props["params"] }) {
  const order = await getOrderByToken((await params).token);
  if (!order) notFound();

  const open = !isFinal(order.status);
  const steps = nextSteps(order.paymentMethod, order.totalCents);

  return (
    <article className="bg-paper text-ink relative mx-auto w-full max-w-2xl rounded-sm px-5 pt-9 pb-8 md:px-10 md:pt-11">
      <span
        aria-hidden="true"
        className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2"
      />

      <header className="text-center">
        <p
          className={`text-sm font-extrabold tracking-wide uppercase ${
            order.status === "CANCELLED" ? "text-paint" : "text-wall"
          }`}
        >
          {order.status === "PENDING" ? "Order placed" : STATUS_LABELS[order.status]}
        </p>
        <h1 className="font-sign text-grille mt-2 text-2xl md:text-3xl">
          Salamat, {firstName(order.customerName)}!
        </h1>
        <p className="text-muted mx-auto mt-3 max-w-[44ch] leading-relaxed">
          {statusNote(order.status)}
        </p>
      </header>

      <div className="border-grille/25 mt-7 rounded-sm border-2 border-dashed px-4 py-4 text-center">
        <p className="text-muted text-sm font-bold">Your order number</p>
        <p className="tabular text-paint mt-1 text-2xl font-extrabold tracking-wide break-all md:text-3xl">
          {order.orderNumber}
        </p>
        <p className="text-muted mt-1 text-sm">
          Placed {formatDateTimeLong(order.createdAt)}. Keep this number for any questions.
        </p>
      </div>

      <section aria-labelledby="receipt-items-heading" className="mt-8">
        <h2 id="receipt-items-heading" className="font-sign text-grille text-lg">
          What you ordered
        </h2>
        <ul className="divide-grille/10 mt-3 divide-y text-sm">
          {order.items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-3 py-2.5">
              <span className="min-w-0">
                <span className="font-bold">{item.productName}</span>
                <span className="text-muted tabular block sm:inline">
                  <span className="max-sm:hidden"> · </span>
                  {item.quantity} × {formatPrice(item.unitPriceCents)}
                </span>
              </span>
              <span className="tabular shrink-0 font-bold">{formatPrice(item.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <dl className="border-grille/15 mt-1 space-y-2 border-t pt-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Status</dt>
            <dd className="font-bold">{STATUS_LABELS[order.status]}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Payment</dt>
            <dd className="font-bold">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 pt-1">
            <dt className="font-bold">Total</dt>
            <dd className="tabular text-paint text-2xl font-extrabold">
              {formatPrice(order.totalCents)}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="customer-heading" className="mt-8">
        <h2 id="customer-heading" className="font-sign text-grille text-lg">
          Your details
        </h2>
        <dl className="divide-grille/10 mt-3 divide-y text-sm">
          {[
            ["Name", order.customerName],
            ["Email", order.customerEmail],
            ["Contact number", order.customerPhone],
            ["Deliver to", order.deliveryAddress],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-muted shrink-0">{label}</dt>
              <dd className="min-w-0 text-right font-bold break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {open && (
        <section aria-labelledby="next-steps-heading" className="mt-8">
          <h2 id="next-steps-heading" className="font-sign text-grille text-lg">
            What happens next
          </h2>
          <ol className="mt-3 space-y-4">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="bg-grille text-sign font-sign grid size-9 shrink-0 place-items-center rounded-full text-base"
                >
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold">{step.title}</p>
                  <p className="text-muted mt-0.5 text-sm leading-relaxed">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <p className="bg-sign/25 mt-8 rounded-sm px-4 py-3 text-sm leading-relaxed">
        <strong>Bookmark this page.</strong> Its link is the only way to see this order without an
        account. It shows your contact details, so keep it private.
      </p>

      <div className="mt-7 text-center">
        <Link
          href="/products"
          className="bg-grille text-sign hover:bg-wall-deep group inline-flex min-h-12 items-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
        >
          Keep shopping
          <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

/** Shown while the order loads: a blank sheet the same size. */
function ReceiptFallback() {
  return <div aria-hidden="true" className="bg-paper/60 mx-auto h-[36rem] max-w-2xl rounded-sm" />;
}

export default function OrderPage({ params }: Props) {
  return (
    <div className="bg-wall painted flex-1 px-3 py-10 md:px-4 md:py-14">
      <Suspense fallback={<ReceiptFallback />}>
        <OrderReceipt params={params} />
      </Suspense>
    </div>
  );
}
