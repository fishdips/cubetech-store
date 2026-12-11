"use server";

// Status changes from the order details page. The admin check runs here again: a server action
// is a public POST endpoint, so it can't rely on the page having checked.
import { refresh, revalidatePath } from "next/cache";

import { changeOrderStatus } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/auth";
import { parseStatusChange } from "@/lib/domain/admin-orders";
import { STATUS_LABELS } from "@/lib/domain/order-status";

export type StatusFormState =
  { status: "idle" } | { status: "saved"; message: string } | { status: "error"; message: string };

export async function updateOrderStatus(
  _previous: StatusFormState,
  formData: FormData,
): Promise<StatusFormState> {
  await requireAdmin();

  const change = parseStatusChange({
    orderNumber: formData.get("orderNumber"),
    from: formData.get("from"),
    to: formData.get("to"),
  });
  if (!change) return { status: "error", message: "That status change isn't valid." };

  try {
    const result = await changeOrderStatus(change);
    // Show the order as it is now, whether the change worked or someone else changed it first.
    refresh();
    revalidatePath("/admin/orders");
    if (!result.ok) return { status: "error", message: result.message };
    return {
      status: "saved",
      message:
        change.to === "CANCELLED"
          ? `Order cancelled.${result.restoredStock ? " Its items are back in stock." : ""}`
          : `Order marked as ${STATUS_LABELS[change.to]}.`,
    };
  } catch (error) {
    console.error("status update failed:", error instanceof Error ? error.message : error);
    return { status: "error", message: "We couldn't save the change. Please try again." };
  }
}
