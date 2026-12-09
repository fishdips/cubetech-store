"use client";

import type { ComponentProps } from "react";

/**
 * A <select> that applies the filters as soon as the shopper picks an option. Without
 * JavaScript it is a plain select and the form's own button submits it.
 */
export function AutoSubmitSelect(props: Omit<ComponentProps<"select">, "onChange">) {
  return <select {...props} onChange={(event) => event.currentTarget.form?.requestSubmit()} />;
}
