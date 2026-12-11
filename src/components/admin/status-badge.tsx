import { type OrderStatus, STATUS_LABELS } from "@/lib/domain/order-status";

// Colour follows meaning: amber waits on the store, navy is in progress, green is done, brick red
// is cancelled. The label is always written out, so colour is never the only signal.
const TONES: Record<OrderStatus, string> = {
  PENDING: "bg-low/12 text-low border-low/40",
  CONFIRMED: "bg-grille/8 text-grille border-grille/30",
  PREPARING: "bg-grille/8 text-grille border-grille/30",
  SHIPPED: "bg-wall/10 text-wall border-wall/35",
  COMPLETED: "bg-wall text-paper border-wall",
  CANCELLED: "bg-paint/8 text-paint border-paint/35",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${TONES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
