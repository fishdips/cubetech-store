"use server";

// Category changes from the admin. Each action checks the session and its input itself.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createCategory, deleteCategory, renameCategory } from "@/lib/admin-categories";
import { requireAdmin } from "@/lib/auth";
import type { CategoryNotice } from "@/lib/domain/admin-categories";
import { parseId } from "@/lib/domain/admin-products";
import { categoryInputSchema, fieldErrors } from "@/lib/domain/validation";

export type CategoryFormState = { status: "idle" } | { status: "error"; message: string };
export type DeleteCategoryState = CategoryFormState | { status: "in-use"; productCount: number };

const GONE = "This category no longer exists. Refresh the page to see the current list.";

const logFailure = (what: string, error: unknown) =>
  console.error(`${what} failed:`, error instanceof Error ? error.message : error);

/** Drops pages the browser kept, so the store menu shows the change, then shows the list. */
function finish(notice: CategoryNotice): never {
  revalidatePath("/", "layout");
  redirect(`/admin/categories?notice=${notice}`);
}

/** Adds a category, or renames one when the form carries an id. */
export async function saveCategory(
  _previous: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();
  const parsed = categoryInputSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { status: "error", message: fieldErrors(parsed.error).name };
  const { name } = parsed.data;

  const renaming = formData.has("id");
  try {
    let result;
    if (renaming) {
      const id = parseId(formData.get("id"));
      if (id === null) return { status: "error", message: GONE };
      result = await renameCategory(id, name);
    } else {
      result = await createCategory(name);
    }
    if (result === "not-found") return { status: "error", message: GONE };
    if (result === "duplicate") {
      return { status: "error", message: `There's already a category called "${name}".` };
    }
  } catch (error) {
    logFailure("saving category", error);
    return { status: "error", message: "We couldn't save the category. Please try again." };
  }
  finish(renaming ? "renamed" : "created");
}

export async function removeCategory(
  _previous: DeleteCategoryState,
  formData: FormData,
): Promise<DeleteCategoryState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { status: "error", message: GONE };
  try {
    const outcome = await deleteCategory(id);
    if (outcome.result === "in-use") {
      return { status: "in-use", productCount: outcome.productCount };
    }
    if (outcome.result === "not-found") return { status: "error", message: GONE };
  } catch (error) {
    logFailure("deleting category", error);
    return { status: "error", message: "We couldn't delete the category. Please try again." };
  }
  finish("deleted");
}
