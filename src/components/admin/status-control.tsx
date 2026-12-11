"use client";

import { useActionState, useState } from "react";

import { type StatusFormState, updateOrderStatus } from "@/app/admin/(console)/orders/actions";
import { STATUS_ACTION_LABELS } from "@/lib/domain/admin-orders";
import { nextStatuses, type OrderStatus, STATUS_LABELS } from "@/lib/domain/order-status";

/**
 * The buttons that move an order on. Only the allowed next statuses are offered (the server
 * checks again). Cancelling asks for a second click, because it can't be undone.
 */
export function StatusControl({
  orderNumber,
  status,
  itemCount,
}: {
  orderNumber: string;
  status: OrderStatus;
  itemCount: number;
}) {
  const [state, formAction, pending] = useActionState<StatusFormState, FormData>(
    updateOrderStatus,
    { status: "idle" },
  );
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const next = nextStatuses(status);
  const forward = next.filter((s) => s !== "CANCELLED");
  const canCancel = next.includes("CANCELLED");

  return (
    <div>
      <div aria-live="polite">
        {state.status !== "idle" && (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={`mb-4 rounded-sm border-l-4 px-3 py-2 text-sm font-bold ${
              state.status === "error"
                ? "border-paint bg-paint/5 text-ink"
                : "border-wall bg-wall/8 text-ink"
            }`}
          >
            {state.message}
          </p>
        )}
      </div>

      {next.length === 0 ? (
        <p className="text-muted text-sm">
          This order is {STATUS_LABELS[status]}. Its status can no longer change.
        </p>
      ) : (
        <form action={formAction} onSubmit={() => setConfirmingCancel(false)}>
          <input type="hidden" name="orderNumber" value={orderNumber} />
          <input type="hidden" name="from" value={status} />

          {forward.map((to) => (
            <button
              key={to}
              type="submit"
              name="to"
              value={to}
              disabled={pending}
              className="bg-grille text-sign hover:bg-wall-deep inline-flex min-h-12 w-full items-center justify-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "Saving…" : STATUS_ACTION_LABELS[to]}
            </button>
          ))}

          {canCancel &&
            (confirmingCancel ? (
              <div className="border-paint/40 bg-paint/5 mt-3 rounded-md border p-3">
                <p className="text-sm font-bold">Cancel this order?</p>
                <p className="text-muted mt-1 text-sm">
                  This can&apos;t be undone. {itemCount === 1 ? "Its item goes" : "Its items go"}{" "}
                  back into stock.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    name="to"
                    value="CANCELLED"
                    disabled={pending}
                    className="bg-paint text-paper inline-flex min-h-11 items-center rounded-md px-4 font-bold transition-[opacity,translate] duration-150 hover:opacity-90 active:translate-y-px disabled:cursor-wait disabled:opacity-60"
                  >
                    {pending ? "Cancelling…" : "Yes, cancel order"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(false)}
                    className="border-grille/30 hover:bg-grille/5 inline-flex min-h-11 items-center rounded-md border-2 px-4 font-bold transition-colors duration-150"
                  >
                    Keep order
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingCancel(true)}
                disabled={pending}
                className="text-paint border-paint/40 hover:bg-paint/5 mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-md border-2 px-4 font-bold transition-colors duration-150 disabled:opacity-60"
              >
                {STATUS_ACTION_LABELS.CANCELLED}
              </button>
            ))}
        </form>
      )}
    </div>
  );
}
