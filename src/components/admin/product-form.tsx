"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";

import { type ProductFormState, saveProduct } from "@/app/admin/(console)/products/actions";
import {
  ERROR_NOTE,
  FIELD,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "@/components/admin/styles";
import { centsToInput } from "@/lib/domain/money";
import { PRODUCT_IMAGES } from "@/lib/domain/product-images";
import { fieldErrors, LIMITS, productInputSchema } from "@/lib/domain/validation";

type EditableProduct = {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  categoryId: number;
  priceCents: number;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
};

/** Add (no product) or edit a product. Checked here for quick answers, and on the server. */
export function ProductForm({
  categories,
  product,
}: {
  categories: { id: number; name: string }[];
  product?: EditableProduct;
}) {
  const [state, dispatch, pending] = useActionState<ProductFormState, FormData>(saveProduct, {
    status: "idle",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  // The stock number the admin last saw; moves on when the server reports a newer one.
  const [seenStock, setSeenStock] = useState(product?.stock ?? 0);

  // A new answer from the server replaces the messages (adjusting state while rendering).
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.status === "invalid") setErrors(state.errors);
    if (state.status === "stock-changed") setSeenStock(state.currentStock);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    // Sent by hand: React clears a form after <form action>, which would lose the edits when
    // the server finds a problem.
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = productInputSchema.safeParse(Object.fromEntries(data));
    const found = parsed.success ? {} : fieldErrors(parsed.error);
    setErrors(found);
    if (!parsed.success) {
      const invalid = [...event.currentTarget.elements].find(
        (element) => (element as HTMLInputElement).name in found,
      );
      (invalid as HTMLElement | undefined)?.focus();
      return;
    }
    startTransition(() => dispatch(data));
  }

  /** Editing a field clears its message; the next save checks it again. */
  function onChange(event: React.FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: "" }));
  }

  const invalidProps = (field: string) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });
  const errorText = (field: string) =>
    errors[field] && (
      <p id={`${field}-error`} className="text-paint mt-1.5 text-sm font-bold">
        {errors[field]}
      </p>
    );

  return (
    <form
      onSubmit={onSubmit}
      onChange={onChange}
      noValidate
      className="bg-paper mt-6 max-w-3xl space-y-5 rounded-md px-4 py-5 md:px-6 md:py-6"
    >
      {product && (
        <>
          <input type="hidden" name="id" value={product.id} />
          <input type="hidden" name="seenStock" value={seenStock} />
        </>
      )}

      <div>
        <label htmlFor="name" className={LABEL}>
          Name
        </label>
        <input
          id="name"
          name="name"
          defaultValue={product?.name}
          maxLength={LIMITS.productName}
          autoComplete="off"
          className={FIELD}
          {...invalidProps("name")}
        />
        {errorText("name")}
      </div>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_10rem]">
        <div className="space-y-5">
          <div>
            <label htmlFor="categoryId" className={LABEL}>
              Category
            </label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={product?.categoryId ?? ""}
              className={FIELD}
              {...invalidProps("categoryId")}
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errorText("categoryId")}
          </div>
          <div>
            <label htmlFor="imageUrl" className={LABEL}>
              Image
            </label>
            <select
              id="imageUrl"
              name="imageUrl"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className={FIELD}
              {...invalidProps("imageUrl")}
            >
              <option value="">Choose an image</option>
              {PRODUCT_IMAGES.map((image) => (
                <option key={image.url} value={image.url}>
                  {image.label}
                </option>
              ))}
            </select>
            {errorText("imageUrl")}
          </div>
        </div>
        <div className="border-grille/15 bg-concrete relative aspect-[5/4] w-40 self-end overflow-hidden rounded-md border">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt="Preview of the chosen image"
              fill
              sizes="160px"
              unoptimized={imageUrl.endsWith(".svg")}
              className={imageUrl.endsWith(".svg") ? "object-contain p-2" : "object-cover"}
            />
          ) : (
            <span className="text-muted grid h-full place-items-center text-sm">No image yet</span>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="description" className={LABEL}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={product?.description}
          maxLength={LIMITS.productDescription}
          className={`${FIELD} py-2`}
          {...invalidProps("description")}
        />
        {errorText("description")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="priceCents" className={LABEL}>
            Price (PHP)
          </label>
          <input
            id="priceCents"
            name="priceCents"
            inputMode="decimal"
            placeholder="85.50"
            defaultValue={product && centsToInput(product.priceCents)}
            autoComplete="off"
            className={`${FIELD} tabular placeholder:text-muted/80`}
            {...invalidProps("priceCents")}
          />
          {errorText("priceCents")}
        </div>
        <div>
          <label htmlFor="stock" className={LABEL}>
            Stock quantity
          </label>
          <input
            id="stock"
            name="stock"
            inputMode="numeric"
            defaultValue={product?.stock ?? ""}
            autoComplete="off"
            className={`${FIELD} tabular`}
            {...invalidProps("stock")}
          />
          {errorText("stock")}
        </div>
      </div>

      <fieldset className="space-y-1">
        <legend className={LABEL}>In the store</legend>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={product?.isActive ?? true}
            className="accent-grille size-5 shrink-0"
          />
          <span>
            <strong>Active</strong>: customers can see it. With zero stock it shows as Out of Stock.
          </span>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={product?.isFeatured ?? false}
            className="accent-grille size-5 shrink-0"
          />
          <span>
            <strong>Featured</strong>: can appear in the home page window.
          </span>
        </label>
      </fieldset>

      <div role="alert">
        {state.status === "error" && <p className={ERROR_NOTE}>{state.message}</p>}
        {state.status === "stock-changed" && (
          <p className={ERROR_NOTE}>
            Nothing was saved: stock changed to {state.currentStock} while you were editing, most
            likely from an order. Check the stock quantity and save again.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={PRIMARY_BUTTON}>
          {pending ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        <Link href="/admin/products" className={`${SECONDARY_BUTTON} min-h-12`}>
          Back to products
        </Link>
      </div>
    </form>
  );
}
