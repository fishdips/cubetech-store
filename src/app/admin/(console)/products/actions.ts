"use server";

// Product changes from the admin. Every action checks the admin session itself and validates
// its input again: a server action can be called without ever opening the page.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createProduct,
  deactivateProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth";
import { parseProductId, type ProductNotice } from "@/lib/domain/admin-products";
import { fieldErrors, productInputSchema } from "@/lib/domain/validation";

export type ProductFormState =
  | { status: "idle" }
  | { status: "invalid"; errors: Record<string, string> }
  | { status: "stock-changed"; currentStock: number }
  | { status: "error"; message: string };

export type DeleteState =
  { status: "idle" } | { status: "in-use" } | { status: "error"; message: string };

const FIELDS = [
  "name",
  "description",
  "imageUrl",
  "categoryId",
  "priceCents",
  "stock",
  "isActive",
  "isFeatured",
] as const;

const SAVE_FAILED = "We couldn't save the product. Please try again.";
const GONE = "This product no longer exists. Go back to the list to see what's there.";

const logFailure = (what: string, error: unknown) =>
  console.error(`${what} failed:`, error instanceof Error ? error.message : error);

/** Drops pages the browser kept, so the store and the list show the change, then goes there. */
function finish(notice: ProductNotice): never {
  revalidatePath("/", "layout");
  redirect(`/admin/products?notice=${notice}`);
}

/** Adds a product, or saves edits when the form carries an id. */
export async function saveProduct(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = productInputSchema.safeParse(
    Object.fromEntries(FIELDS.map((field) => [field, formData.get(field) ?? undefined])),
  );
  if (!parsed.success) return { status: "invalid", errors: fieldErrors(parsed.error) };

  const editing = formData.has("id");
  try {
    let result;
    if (editing) {
      const id = parseProductId(formData.get("id"));
      const seenStock = Number(formData.get("seenStock") || NaN);
      if (id === null || !Number.isSafeInteger(seenStock)) {
        return { status: "error", message: SAVE_FAILED };
      }
      result = await updateProduct(id, parsed.data, seenStock);
    } else {
      result = await createProduct(parsed.data);
    }

    if (!result.ok) {
      switch (result.reason) {
        case "stock-changed":
          return { status: "stock-changed", currentStock: result.currentStock };
        case "category-gone":
          return {
            status: "invalid",
            errors: { categoryId: "That category no longer exists. Please choose another." },
          };
        case "not-found":
          return { status: "error", message: GONE };
      }
    }
  } catch (error) {
    logFailure("saving product", error);
    return { status: "error", message: SAVE_FAILED };
  }
  finish(editing ? "updated" : "created");
}

export async function removeProduct(
  _previous: DeleteState,
  formData: FormData,
): Promise<DeleteState> {
  await requireAdmin();
  const id = parseProductId(formData.get("id"));
  if (id === null) return { status: "error", message: GONE };

  const deactivate = formData.get("intent") === "deactivate";
  try {
    if (deactivate) {
      if (!(await deactivateProduct(id))) return { status: "error", message: GONE };
    } else {
      const result = await deleteProduct(id);
      if (result === "in-use") return { status: "in-use" };
      if (result === "not-found") return { status: "error", message: GONE };
    }
  } catch (error) {
    logFailure("removing product", error);
    return { status: "error", message: "We couldn't do that just now. Please try again." };
  }
  finish(deactivate ? "deactivated" : "deleted");
}
