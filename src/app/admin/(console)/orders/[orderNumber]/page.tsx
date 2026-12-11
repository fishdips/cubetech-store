import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { StatusBadge } from "@/components/admin/status-badge";
import { StatusControl } from "@/components/admin/status-control";
import { getAdminOrder } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/auth";
import { STATUS_STEPS } from "@/lib/domain/admin-orders";
import { formatDateTime, formatDateTimeLong } from "@/lib/domain/dates";
import { formatPrice } from "@/lib/domain/money";
import { type OrderStatus, STATUS_LABELS } from "@/lib/domain/order-status";
import { PAYMENT_METHOD_LABELS } from "@/lib/domain/validation";

type Props = PageProps<"/admin/orders/[orderNumber]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Order ${orderNumber.slice(0, 32)}` };
}

const card = "bg-paper rounded-md px-4 py-4 md:px-5";
const cardHeading = "text-muted text-xs font-extrabold tracking-wide uppercase";

/** Where the order is on the normal path. A cancelled order shows its own line instead. */
function StatusSteps({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") return null;
  const reached = STATUS_STEPS.indexOf(status);
  return (
    <ol className="mt-3 space-y-1.5 text-sm" aria-label="Order progress">
      {STATUS_STEPS.map((step, i) => (
        <li
          key={step}
          aria-current={i === reached ? "step" : undefined}
          className={`flex items-center gap-2.5 ${
            i === reached ? "text-ink font-extrabold" : i < reached ? "text-ink" : "text-muted"
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-2.5 shrink-0 rounded-full ${
              i <= reached ? "bg-wall" : "border-grille/30 border-2"
            }`}
          />
          {STATUS_LABELS[step]}
          <span className="sr-only">
            {i < reached ? " (done)" : i === reached ? " (current)" : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}

async function OrderDetails({ params }: { params: Props["params"] }) {
  await requireAdmin();
  const order = await getAdminOrder((await params).orderNumber);
  if (!order) notFound();

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="tabular text-2xl font-extrabold break-all">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-muted mt-1 text-sm">Placed {formatDateTimeLong(order.createdAt)}</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-4">
          <section aria-labelledby="items-heading" className={card}>
            <h2 id="items-heading" className={cardHeading}>
              Items ({itemCount})
            </h2>
            <table className="mt-2 w-full text-sm">
              <thead className="text-muted text-left text-xs max-sm:sr-only">
                <tr>
                  <th scope="col" className="py-2 font-bold">
                    Product
                  </th>
                  <th scope="col" className="py-2 text-right font-bold">
                    Unit price
                  </th>
                  <th scope="col" className="py-2 text-right font-bold">
                    Qty
                  </th>
                  <th scope="col" className="py-2 text-right font-bold">
                    Line total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-grille/8 divide-y">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="py-2.5 pr-3 font-bold">
                      {item.productName}
                      <span className="text-muted tabular block font-normal sm:hidden">
                        {item.quantity} × {formatPrice(item.unitPriceCents)}
                      </span>
                    </td>
                    <td className="tabular py-2.5 text-right whitespace-nowrap max-sm:hidden">
                      {formatPrice(item.unitPriceCents)}
                    </td>
                    <td className="tabular py-2.5 text-right max-sm:hidden">{item.quantity}</td>
                    <td className="tabular py-2.5 pl-3 text-right font-bold whitespace-nowrap">
                      {formatPrice(item.lineTotalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="border-grille/15 mt-1 space-y-1.5 border-t pt-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular font-bold">{formatPrice(order.totalCents)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-bold">Total</dt>
                <dd className="tabular text-paint text-xl font-extrabold">
                  {formatPrice(order.totalCents)}
                </dd>
              </div>
            </dl>
            <p className="text-muted mt-3 text-xs">
              Names and prices are as they were at checkout; later product edits don&apos;t change
              them.
            </p>
          </section>

          <section aria-labelledby="customer-heading" className={card}>
            <h2 id="customer-heading" className={cardHeading}>
              Customer
            </h2>
            <dl className="mt-2 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Name</dt>
                <dd className="font-bold break-words">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-muted">Payment method</dt>
                <dd className="font-bold">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
              </div>
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="font-bold break-all">
                  <a
                    href={`mailto:${order.customerEmail}`}
                    className="text-grille underline underline-offset-2"
                  >
                    {order.customerEmail}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-muted">Contact number</dt>
                <dd className="font-bold">
                  <a
                    href={`tel:${order.customerPhone.replace(/[^\d+]/g, "")}`}
                    className="text-grille underline underline-offset-2"
                  >
                    {order.customerPhone}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted">Delivery address</dt>
                <dd className="font-bold break-words">{order.deliveryAddress}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted">Notes</dt>
                <dd className="break-words whitespace-pre-line">
                  {order.notes ?? <span className="text-muted">None</span>}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section
          aria-labelledby="status-heading"
          className={`${card} max-lg:order-first lg:sticky lg:top-6`}
        >
          <h2 id="status-heading" className={cardHeading}>
            Status
          </h2>
          <p className="mt-1 text-lg font-extrabold">{STATUS_LABELS[order.status]}</p>
          <StatusSteps status={order.status} />
          {order.stockRestoredAt && (
            <p className="text-muted mt-3 text-sm">
              Stock returned {formatDateTime(order.stockRestoredAt)}.
            </p>
          )}
          <p className="text-muted mt-1 text-xs">Last updated {formatDateTime(order.updatedAt)}</p>
          <div className="border-grille/10 mt-4 border-t pt-4">
            <StatusControl
              orderNumber={order.orderNumber}
              status={order.status}
              itemCount={itemCount}
            />
          </div>
        </section>
      </div>
    </>
  );
}

export default function AdminOrderPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <Link
        href="/admin/orders"
        className="text-muted hover:text-ink inline-flex min-h-11 items-center text-sm font-bold underline-offset-4 hover:underline"
      >
        All orders
      </Link>
      <Suspense fallback={<div aria-hidden="true" className="bg-paper/60 mt-4 h-96 rounded-md" />}>
        <OrderDetails params={params} />
      </Suspense>
    </main>
  );
}
