import { PRODUCT_STATUS_LABELS, type ProductStatus } from "@/lib/domain/admin-products";

const TONES: Record<ProductStatus, string> = {
  active: "bg-wall/10 text-wall border-wall/35",
  "out-of-stock": "bg-paint/8 text-paint border-paint/35",
  inactive: "bg-grille/8 text-muted border-grille/30",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${TONES[status]}`}
    >
      {PRODUCT_STATUS_LABELS[status]}
    </span>
  );
}
