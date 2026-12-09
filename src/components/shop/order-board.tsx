// The chalkboard by the counter: how ordering works, in three honest steps. Every line here
// describes what checkout actually does (guest checkout, the fields it asks for, the three
// payment choices, the order number on confirmation); nothing promised that the store can't keep.
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from "@/lib/domain/validation";

const paymentList = PAYMENT_METHODS.map((m) => PAYMENT_METHOD_LABELS[m].toLowerCase()).join(", ");

const STEPS = [
  {
    title: "Pick from the shelves",
    body: "Add what you like to your basket. We check stock and prices again before your order is saved.",
  },
  {
    title: "Check out as a guest",
    body: "Just your name, email, contact number and delivery address. No account needed.",
  },
  {
    title: "Choose how to pay",
    body: `Pick ${paymentList.replace(/, ([^,]*)$/, " or $1")}. Your order number appears as soon as you place it.`,
  },
];

export function OrderBoard() {
  return (
    <section
      aria-labelledby="order-board-heading"
      className="bg-wall painted px-2 pb-16 md:px-4 md:pb-20"
    >
      {/* oak frame around a slate-green chalkboard */}
      <div className="border-shelf bg-board mx-auto max-w-6xl rounded-md border-[8px] px-5 py-8 md:border-[12px] md:px-10 md:py-10">
        <h2 id="order-board-heading" className="font-sign text-chalk text-2xl md:text-3xl">
          How ordering works
        </h2>
        <ol className="mt-7 grid gap-7 md:mt-8 md:grid-cols-3 md:gap-0">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="border-chalk/25 flex gap-4 md:flex-col md:gap-3 md:border-l md:border-dashed md:px-7 md:first:border-l-0 md:first:pl-0"
            >
              <span
                aria-hidden="true"
                className="font-sign text-sign text-4xl leading-none md:text-5xl"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-chalk text-lg font-extrabold">{step.title}</h3>
                <p className="text-chalk-dim mt-1.5 max-w-[34ch] leading-relaxed">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
