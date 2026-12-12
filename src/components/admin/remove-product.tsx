"use client";

import { startTransition, useActionState, useId } from "react";

import { type DeleteState, removeProduct } from "@/app/admin/(console)/products/actions";
import { DANGER_BUTTON, ERROR_NOTE, SECONDARY_BUTTON } from "@/components/admin/styles";
import { useDialog } from "@/components/admin/use-dialog";

/**
 * Delete button with a confirmation dialog. If the product is part of an order the server
 * refuses, and the same dialog offers to mark it inactive instead, which hides it from the
 * store and keeps the order history intact.
 */
export function RemoveProduct({
  id,
  name,
  isActive,
}: {
  id: number;
  name: string;
  isActive: boolean;
}) {
  const [state, dispatch, pending] = useActionState<DeleteState, FormData>(removeProduct, {
    status: "idle",
  });
  const dialogRef = useDialog();
  const titleId = useId();
  const inUse = state.status === "in-use";

  function send(intent: "delete" | "deactivate") {
    const data = new FormData();
    data.set("id", String(id));
    data.set("intent", intent);
    startTransition(() => dispatch(data));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="text-paint hover:bg-paint/5 inline-flex min-h-11 items-center rounded-md px-3 text-sm font-bold underline underline-offset-2"
      >
        Delete<span className="sr-only"> {name}</span>
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="bg-paper text-ink backdrop:bg-ink/50 m-auto w-[calc(100%-2rem)] max-w-md rounded-md p-6 text-left whitespace-normal"
      >
        <h2 id={titleId} className="text-lg font-extrabold break-words">
          {inUse ? `${name} can't be deleted` : `Delete ${name}?`}
        </h2>
        <div aria-live="polite" className="mt-2 text-sm leading-relaxed">
          {inUse ? (
            <p>
              It&apos;s part of at least one order, and order history has to stay complete.{" "}
              {isActive
                ? "You can mark it inactive instead: it disappears from the store and can't be ordered."
                : "It's already inactive, so customers can't see or order it."}
            </p>
          ) : (
            <p>This removes it from the store for good and can&apos;t be undone.</p>
          )}
          {state.status === "error" && <p className={`${ERROR_NOTE} mt-3`}>{state.message}</p>}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {inUse ? (
            isActive && (
              <button
                type="button"
                disabled={pending}
                onClick={() => send("deactivate")}
                className="bg-grille text-sign hover:bg-wall-deep inline-flex min-h-11 items-center rounded-md px-4 font-bold disabled:opacity-60"
              >
                {pending ? "Saving…" : "Mark inactive"}
              </button>
            )
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => send("delete")}
              className={DANGER_BUTTON}
            >
              {pending ? "Deleting…" : "Yes, delete"}
            </button>
          )}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={SECONDARY_BUTTON}
          >
            {inUse && !isActive ? "Close" : "Keep product"}
          </button>
        </div>
      </dialog>
    </>
  );
}
