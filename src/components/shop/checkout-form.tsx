"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";

import { type CheckoutState, submitCheckout } from "@/app/(shop)/checkout/actions";
import type { CartItem } from "@/lib/domain/cart";
import {
  CHECKOUT_FIELDS,
  type CheckoutField,
  type CheckoutValues,
  checkAllFields,
  checkFieldValue,
  EMPTY_CHECKOUT_VALUES,
} from "@/lib/domain/checkout-form";
import { LIMITS, PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from "@/lib/domain/validation";

const LABELS: Record<CheckoutField, string> = {
  customerName: "Full name",
  email: "Email",
  phone: "Contact number",
  address: "Delivery address",
  paymentMethod: "Payment method",
  notes: "Notes for the store",
};

const PAYMENT_HINTS: Record<(typeof PAYMENT_METHODS)[number], string> = {
  CASH_ON_DELIVERY: "Pay the rider in cash when your order arrives.",
  E_WALLET: "We email you the e-wallet details after you order.",
  BANK_TRANSFER: "We email you our bank details after you order.",
};

const FIELD =
  "bg-paper text-ink border-grille/35 hover:border-grille/60 w-full rounded-md border-2 px-3 transition-colors duration-150 aria-invalid:border-paint";

type Errors = Partial<Record<string, string>>;

/** submitCheckout, but a lost connection becomes a message instead of crashing the page. */
async function submitOrder(previous: CheckoutState, data: FormData): Promise<CheckoutState> {
  try {
    return await submitCheckout(previous, data);
  } catch {
    return { status: "unreachable" };
  }
}

/**
 * The checkout form. Each field is checked when the shopper leaves it (and re-checked as they fix
 * it); submitting checks them all, lists the problems and moves focus to the first one. The
 * server then checks everything again and may return its own messages.
 */
export function CheckoutForm({
  items,
  disabled,
  onPlaced,
}: {
  items: CartItem[];
  disabled: boolean;
  /** called once when the order is saved; the page then shows the confirmation */
  onPlaced: (order: { orderNumber: string; publicToken: string }) => void;
}) {
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(submitOrder, {
    status: "idle",
  });
  const [values, setValues] = useState<CheckoutValues>(EMPTY_CHECKOUT_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [showSummary, setShowSummary] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();
  const idFor = (field: string) => `${uid}-${field}`;

  useEffect(() => {
    if (state.status === "placed") {
      onPlaced({ orderNumber: state.orderNumber, publicToken: state.publicToken });
    }
  }, [state, onPlaced]);

  // A new answer from the server replaces the messages (adjusting state while rendering).
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.status === "invalid") {
      setErrors(state.errors);
      setShowSummary(true);
    }
  }

  function update(field: CheckoutField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    // once a field shows a message, it updates as the shopper types the fix
    if (errors[field])
      setErrors((previous) => ({
        ...previous,
        [field]: checkFieldValue(field, value) ?? undefined,
      }));
  }

  function leave(field: CheckoutField) {
    setErrors((previous) => ({
      ...previous,
      [field]: checkFieldValue(field, values[field]) ?? undefined,
    }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    // Submit by hand rather than through <form action>: React resets a form after its action
    // runs, which would wipe the shopper's details (and the chosen payment method) on screen.
    event.preventDefault();
    const found = checkAllFields(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setShowSummary(true);
      const first = CHECKOUT_FIELDS.find((field) => found[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const listed = Object.entries(errors).filter((entry): entry is [string, string] =>
    Boolean(entry[1]),
  );
  const fieldProblems = listed.filter(([key]) => key in LABELS);
  const otherProblems = listed.filter(([key]) => !(key in LABELS)).map(([, message]) => message);

  const describedBy = (field: CheckoutField, hint?: boolean) =>
    [hint ? `${idFor(field)}-hint` : null, errors[field] ? `${idFor(field)}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const errorText = (field: CheckoutField) =>
    errors[field] ? (
      <p id={`${idFor(field)}-error`} className="text-paint mt-1.5 flex gap-1.5 text-sm font-bold">
        <span aria-hidden="true">!</span>
        {errors[field]}
      </p>
    ) : null;

  const textField = (
    field: Exclude<CheckoutField, "paymentMethod" | "address" | "notes">,
    props: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <div>
      <label htmlFor={idFor(field)} className="text-grille block text-sm font-bold">
        {LABELS[field]}
      </label>
      <input
        id={idFor(field)}
        name={field}
        value={values[field]}
        onChange={(event) => update(field, event.target.value)}
        onBlur={() => leave(field)}
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={describedBy(field)}
        className={`${FIELD} mt-1.5 min-h-11`}
        {...props}
      />
      {errorText(field)}
    </div>
  );

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="bg-paper text-ink relative rounded-sm px-5 pt-8 pb-6 md:px-8"
    >
      <span aria-hidden="true" className="bg-sign/80 absolute -top-2.5 left-8 h-5 w-16 -rotate-2" />
      <h2 className="font-sign text-grille text-xl">Your details</h2>
      <p className="text-muted mt-1 text-sm">
        No account needed. All fields are required unless marked optional.
      </p>

      <div role="alert">
        {showSummary && (fieldProblems.length > 0 || otherProblems.length > 0) && (
          <div className="border-paint bg-paint/5 mt-5 rounded-sm border-l-4 px-4 py-3 text-sm">
            {fieldProblems.length > 0 && (
              <>
                <p className="font-bold">
                  Please check{" "}
                  {fieldProblems.length === 1 ? "1 field" : `${fieldProblems.length} fields`}:
                </p>
                <ul className="mt-1 list-disc pl-5">
                  {fieldProblems.map(([field]) => (
                    <li key={field}>
                      <a
                        href={`#${idFor(field)}`}
                        className="text-paint underline underline-offset-2"
                      >
                        {LABELS[field as CheckoutField]}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {otherProblems.map((message) => (
              <p key={message} className="font-bold">
                {message}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {textField("customerName", { autoComplete: "name", maxLength: LIMITS.customerName })}
        </div>
        {textField("email", {
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          maxLength: LIMITS.email,
          spellCheck: false,
        })}
        {textField("phone", {
          type: "tel",
          autoComplete: "tel",
          inputMode: "tel",
          maxLength: LIMITS.phone,
          placeholder: "0917 123 4567",
        })}
        <div className="sm:col-span-2">
          <label htmlFor={idFor("address")} className="text-grille block text-sm font-bold">
            {LABELS.address}
          </label>
          <p id={`${idFor("address")}-hint`} className="text-muted text-sm">
            House number, street, barangay and city
          </p>
          <textarea
            id={idFor("address")}
            name="address"
            rows={3}
            value={values.address}
            onChange={(event) => update("address", event.target.value)}
            onBlur={() => leave("address")}
            autoComplete="street-address"
            maxLength={LIMITS.address}
            aria-invalid={errors.address ? true : undefined}
            aria-describedby={describedBy("address", true)}
            className={`${FIELD} mt-1.5 py-2.5`}
          />
          {errorText("address")}
        </div>
      </div>

      <fieldset
        className="mt-6"
        aria-invalid={errors.paymentMethod ? true : undefined}
        aria-describedby={errors.paymentMethod ? `${idFor("paymentMethod")}-error` : undefined}
      >
        <legend className="text-grille text-sm font-bold">{LABELS.paymentMethod}</legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
          {PAYMENT_METHODS.map((method, i) => (
            <label
              key={method}
              className={`has-checked:border-grille has-checked:bg-grille/5 border-grille/25 hover:border-grille/60 flex cursor-pointer gap-3 rounded-md border-2 p-3 transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--color-sign) ${
                errors.paymentMethod ? "border-paint/70" : ""
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method}
                id={i === 0 ? idFor("paymentMethod") : undefined}
                checked={values.paymentMethod === method}
                onChange={() => {
                  setValues((previous) => ({ ...previous, paymentMethod: method }));
                  setErrors((previous) => ({ ...previous, paymentMethod: undefined }));
                }}
                className="accent-grille mt-0.5 size-4 shrink-0 focus-visible:outline-none"
              />
              <span>
                <span className="block font-bold">{PAYMENT_METHOD_LABELS[method]}</span>
                <span className="text-muted mt-0.5 block text-xs leading-snug">
                  {PAYMENT_HINTS[method]}
                </span>
              </span>
            </label>
          ))}
        </div>
        {errorText("paymentMethod")}
      </fieldset>

      <div className="mt-6">
        <label htmlFor={idFor("notes")} className="text-grille block text-sm font-bold">
          {LABELS.notes} <span className="text-muted font-normal">(optional)</span>
        </label>
        <textarea
          id={idFor("notes")}
          name="notes"
          rows={2}
          value={values.notes}
          onChange={(event) => update("notes", event.target.value)}
          onBlur={() => leave("notes")}
          maxLength={LIMITS.notes}
          placeholder="Landmarks, gate code, best time to deliver"
          aria-invalid={errors.notes ? true : undefined}
          aria-describedby={describedBy("notes")}
          className={`${FIELD} mt-1.5 py-2.5`}
        />
        {errorText("notes")}
      </div>

      {/* Honeypot: hidden from people; simple bots fill every field and get refused. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      {state.status === "changed" && (
        <div
          role="alert"
          className="border-paint bg-paint/5 mt-6 rounded-sm border-l-4 px-4 py-3 text-sm"
        >
          <p className="font-bold">
            Something in your cart changed, so we didn&apos;t place the order:
          </p>
          <ul className="mt-1 list-disc pl-5">
            {state.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
          <Link
            href="/cart"
            className="text-paint mt-2 inline-block font-bold underline underline-offset-2"
          >
            Review your cart
          </Link>
        </div>
      )}
      {state.status === "limited" && (
        <p
          role="alert"
          className="border-paint bg-paint/5 mt-6 rounded-sm border-l-4 px-4 py-3 text-sm font-bold"
        >
          You&apos;ve placed several orders in a short time. Please try again in {state.wait}.
        </p>
      )}
      {state.status === "unreachable" && (
        <p
          role="alert"
          className="border-paint bg-paint/5 mt-6 rounded-sm border-l-4 px-4 py-3 text-sm font-bold"
        >
          The connection dropped before the store could answer, so we can&apos;t confirm your order.
          Your cart and details are still here. Check your connection, then try again.
        </p>
      )}
      {state.status === "failed" && (
        <p
          role="alert"
          className="border-paint bg-paint/5 mt-6 rounded-sm border-l-4 px-4 py-3 text-sm font-bold"
        >
          We couldn&apos;t place your order just now. Nothing was charged. Please try again in a
          moment.
        </p>
      )}

      <button
        type="submit"
        disabled={disabled || pending}
        className="bg-grille text-sign hover:bg-wall-deep mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Placing your order…" : "Place order"}
      </button>
    </form>
  );
}
