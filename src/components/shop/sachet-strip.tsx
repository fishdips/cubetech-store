import { SachetLink } from "@/components/shop/sachet-link";
import { getCategories } from "@/lib/catalog";

// Packaging colours cycle across categories; text colour is chosen per sachet for contrast.
const SACHET_COLOURS = [
  "bg-sachet-terra text-paper",
  "bg-sachet-teal text-paper",
  "bg-sachet-plum text-paper",
] as const;

function Sachet({
  category,
  label,
  detail,
  colour,
  tilt,
}: {
  category: string | null;
  label: string;
  detail: string;
  colour: string;
  tilt: string;
}) {
  return (
    <li className={`relative shrink-0 snap-start pt-3 ${tilt}`}>
      {/* wooden clothes peg holding the sachet on the string */}
      <span
        aria-hidden="true"
        className="bg-shelf border-grille absolute top-0 left-1/2 h-5 w-3 -translate-x-1/2 rounded-[3px] border-2"
      />
      <SachetLink
        category={category}
        className="group motion-safe:hover:animate-sachet-sway motion-safe:focus-visible:animate-sachet-sway block origin-top transition-[translate] duration-150 active:translate-y-0.5"
      >
        <span
          className={`sachet-crimp flex min-h-[4.5rem] w-[9.25rem] flex-col justify-center px-3 py-3 ${colour}`}
        >
          {/* the sachet for the shelf being browsed is underlined like a ticked item */}
          <span className="text-[0.8rem] leading-tight font-extrabold tracking-wide uppercase decoration-[3px] underline-offset-[5px] group-aria-[current=page]:underline">
            {label}
          </span>
          <span className="tabular mt-0.5 text-xs font-semibold opacity-90">{detail}</span>
        </span>
      </SachetLink>
    </li>
  );
}

const TILTS = ["-rotate-[1.5deg]", "rotate-[1deg]", "-rotate-[0.5deg]", "rotate-[1.5deg]"];

function Strip({ children }: { children: React.ReactNode }) {
  return (
    <nav aria-label="Categories" className="bg-wall painted">
      <div className="relative mx-auto max-w-6xl">
        {/* the string the sachets hang from */}
        <div
          aria-hidden="true"
          className="bg-grille absolute top-[1.1rem] right-0 left-0 h-[3px]"
        />
        <ul className="relative flex snap-x gap-3 overflow-x-auto px-4 pt-1.5 pb-4 sm:px-6">
          {children}
        </ul>
      </div>
    </nav>
  );
}

export async function SachetStrip() {
  const categories = await getCategories();
  const total = categories.reduce((sum, c) => sum + c.productCount, 0);

  return (
    <Strip>
      <Sachet
        category={null}
        label="All products"
        detail={`${total} items`}
        colour="bg-sign text-grille"
        tilt={TILTS[3]}
      />
      {categories.map((category, i) => (
        <Sachet
          key={category.id}
          category={category.slug}
          label={category.name}
          detail={`${category.productCount} ${category.productCount === 1 ? "item" : "items"}`}
          colour={SACHET_COLOURS[i % SACHET_COLOURS.length]}
          tilt={TILTS[i % TILTS.length]}
        />
      ))}
    </Strip>
  );
}

/** Shown while categories load: the same string with blank sachets, so nothing jumps. */
export function SachetStripFallback() {
  return (
    <Strip>
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className={`relative shrink-0 pt-3 ${TILTS[i]}`} aria-hidden="true">
          <span className="bg-shelf border-grille absolute top-0 left-1/2 h-5 w-3 -translate-x-1/2 rounded-[3px] border-2" />
          <span className="sachet-crimp bg-wall-tint/40 block min-h-[4.5rem] w-[9.25rem]" />
        </li>
      ))}
    </Strip>
  );
}
