"use client";

import Link from "next/link";
import { startTransition, useActionState, useId, useState } from "react";

import {
  type CategoryFormState,
  type DeleteCategoryState,
  removeCategory,
  saveCategory,
} from "@/app/admin/(console)/categories/actions";
import {
  DANGER_BUTTON,
  ERROR_NOTE,
  FIELD,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "@/components/admin/styles";
import { useDialog } from "@/components/admin/use-dialog";
import { LIMITS } from "@/lib/domain/validation";

type Category = { id: number; name: string; slug: string };

const ROW_LINK =
  "hover:bg-grille/8 inline-flex min-h-11 items-center rounded-md px-3 text-sm font-bold underline underline-offset-2";

/** Name field plus save button, for adding (no category) and renaming. */
export function CategoryForm({
  category,
  onCancel,
}: {
  category?: Category;
  onCancel?: () => void;
}) {
  const [state, dispatch, pending] = useActionState<CategoryFormState, FormData>(saveCategory, {
    status: "idle",
  });
  const id = useId();
  const failed = state.status === "error";

  return (
    <form
      noValidate
      onSubmit={(event) => {
        // Sent by hand so React doesn't clear the typed name when the server refuses it.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      {category && <input type="hidden" name="id" value={category.id} />}
      <label htmlFor={id} className={LABEL}>
        {category ? `New name for ${category.name}` : "New category name"}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          name="name"
          defaultValue={category?.name}
          maxLength={LIMITS.categoryName}
          autoComplete="off"
          autoFocus={Boolean(category)}
          aria-invalid={failed || undefined}
          aria-describedby={failed ? `${id}-error` : undefined}
          className={`${FIELD} min-w-48 flex-1`}
        />
        <button type="submit" disabled={pending} className={`${PRIMARY_BUTTON} min-h-11`}>
          {pending ? "Saving…" : category ? "Save name" : "Add category"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={SECONDARY_BUTTON}>
            Cancel
          </button>
        )}
      </div>
      <div role="alert">
        {failed && (
          <p id={`${id}-error`} className="text-paint mt-1.5 text-sm font-bold">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

/** Delete with a confirmation. While products use the category, it explains why it can't go. */
function DeleteCategory({ category }: { category: Category }) {
  const [state, dispatch, pending] = useActionState<DeleteCategoryState, FormData>(removeCategory, {
    status: "idle",
  });
  const dialogRef = useDialog();
  const titleId = useId();
  const inUse = state.status === "in-use";

  function send() {
    const data = new FormData();
    data.set("id", String(category.id));
    startTransition(() => dispatch(data));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={`${ROW_LINK} text-paint`}
      >
        Delete<span className="sr-only"> {category.name}</span>
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="bg-paper text-ink backdrop:bg-ink/50 m-auto w-[calc(100%-2rem)] max-w-md rounded-md p-6"
      >
        <h2 id={titleId} className="text-lg font-extrabold break-words">
          {inUse ? `${category.name} can't be deleted` : `Delete ${category.name}?`}
        </h2>
        <div aria-live="polite" className="mt-2 text-sm leading-relaxed">
          {inUse ? (
            <p>
              {state.productCount === 1
                ? "1 product is still in this category"
                : `${state.productCount} products are still in this category`}
              , counting inactive ones, and every product needs a category. Move or delete them
              first.
            </p>
          ) : (
            <p>It disappears from the store menu. This can&apos;t be undone.</p>
          )}
          {state.status === "error" && <p className={`${ERROR_NOTE} mt-3`}>{state.message}</p>}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {inUse ? (
            <Link
              href={`/admin/products?category=${category.slug}`}
              className={`${PRIMARY_BUTTON} min-h-11`}
            >
              See its products
            </Link>
          ) : (
            <button type="button" disabled={pending} onClick={send} className={DANGER_BUTTON}>
              {pending ? "Deleting…" : "Yes, delete"}
            </button>
          )}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={SECONDARY_BUTTON}
          >
            Keep category
          </button>
        </div>
      </dialog>
    </>
  );
}

export function CategoryRow({
  category,
  productCount,
}: {
  category: Category;
  productCount: number;
}) {
  const [renaming, setRenaming] = useState(false);
  if (renaming) {
    return <CategoryForm category={category} onCancel={() => setRenaming(false)} />;
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <div className="min-w-0">
        <h2 className="font-bold break-words">{category.name}</h2>
        <Link
          href={`/admin/products?category=${category.slug}`}
          className="text-muted text-sm underline underline-offset-2"
        >
          {productCount} {productCount === 1 ? "product" : "products"}
        </Link>
      </div>
      <div className="-mx-3 flex">
        <button type="button" onClick={() => setRenaming(true)} className={ROW_LINK}>
          Rename<span className="sr-only"> {category.name}</span>
        </button>
        <DeleteCategory category={category} />
      </div>
    </div>
  );
}
