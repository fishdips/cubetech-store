// The product images bundled with the app (public/images/products). The admin picks one of these
// instead of typing a URL: every choice is known to exist, is licensed (see image-credits.ts),
// and the site never loads pictures from hosts we don't control. A test checks this list against
// the folder, so adding a file there means adding it here.

const IMAGE_FOLDER = "/images/products/";

const FILES = [
  ["batangas-barako-500g.webp", "Batangas Barako beans"],
  ["benguet-highland-arabica-250g.webp", "Benguet Arabica beans"],
  ["canvas-tote-bag.svg", "Canvas tote bag (drawing)"],
  ["french-press-600ml.webp", "French press"],
  ["gooseneck-kettle-1l.webp", "Gooseneck kettle"],
  ["hand-burr-grinder.webp", "Hand burr grinder"],
  ["kanto-enamel-mug.webp", "Enamel mug"],
  ["kanto-house-blend-1kg.webp", "House blend beans"],
  ["kanto-sticker-pack.svg", "Sticker pack (drawing)"],
  ["mt-apo-peaberry-200g.webp", "Mt. Apo peaberry beans"],
  ["paper-filters-100.webp", "Paper filters"],
  ["pour-over-dripper.webp", "Pour-over dripper"],
  ["sagada-dark-roast-250g.webp", "Sagada dark roast beans"],
  ["tasa-ceramic-cup.webp", "Ceramic cup"],
] as const;

export const PRODUCT_IMAGES: readonly { url: string; label: string }[] = FILES.map(
  ([file, label]) => ({ url: `${IMAGE_FOLDER}${file}`, label }),
);

export function isBundledImage(url: string): boolean {
  return PRODUCT_IMAGES.some((image) => image.url === url);
}
