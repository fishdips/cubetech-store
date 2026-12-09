// Credits for the bundled product photos (shown on /credits). Licences as published by each
// source when the photos were collected on 2026-12-09. Every photo was cropped to 5:4, resized and
// re-encoded as WebP with metadata removed; nothing else was changed.

export type ImageCredit = {
  file: string;
  product: string;
  title: string;
  author: string;
  sourceUrl: string;
  licence: string;
  licenceUrl?: string;
  /** how our crop differs from the source, when it matters */
  note?: string;
};

export const IMAGE_CREDITS: readonly ImageCredit[] = [
  {
    file: "benguet-highland-arabica-250g.webp",
    product: "Benguet Highland Arabica 250g",
    title: "Coffee beans in a wooden scoop",
    author: "an uncredited Rawpixel photographer",
    sourceUrl: "https://www.rawpixel.com/image/5944452/free-public-domain-cc0-photo",
    licence: "CC0 1.0 (public domain dedication)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    file: "batangas-barako-500g.webp",
    product: "Batangas Barako 500g",
    title: "Liberica coffee beans, roasted.jpg",
    author: "HaztechGuy",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Liberica_coffee_beans,_roasted.jpg",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    file: "sagada-dark-roast-250g.webp",
    product: "Sagada Dark Roast 250g",
    title:
      "A close-up view of a pile of dark roasted coffee beans, showcasing their glossy, rich appearance and varying shapes, set against a dark backdrop.",
    author: "大澤一志",
    sourceUrl: "https://wordpress.org/photos/photo/766958710a/",
    licence: "CC0 1.0 (public domain dedication)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    file: "mt-apo-peaberry-200g.webp",
    product: "Mt. Apo Peaberry 200g",
    title: "2020-03-10_11-56-19_Costa_Rica_-_Doka_Estate_N_JH",
    author: "Juhele_CZ",
    sourceUrl: "https://www.flickr.com/photos/96541566@N06/53659011528",
    licence: "CC0 1.0 (public domain dedication)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    file: "kanto-house-blend-1kg.webp",
    product: "Kanto House Blend 1kg",
    title: "Sack Coffee",
    author: "Ylanite Koppens",
    sourceUrl: "https://stocksnap.io/photo/sack-coffee-VDKZHTBQK0",
    licence: "CC0 1.0 (public domain dedication)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    file: "paper-filters-100.webp",
    product: "Paper Filters (100 pcs)",
    title: "Coffee-filter.jpg",
    author: "Evan-Amos",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Coffee-filter.jpg",
    licence: "Public domain",
  },
  {
    file: "pour-over-dripper.webp",
    product: "Pour-Over Dripper",
    title: "Hario V60 coffee dripper (plastic)",
    author: "Olgierd Pstrykotwórca",
    sourceUrl: "https://www.flickr.com/photos/12896810@N00/31303916930",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    file: "french-press-600ml.webp",
    product: "French Press 600ml",
    title: "Haru in the French Press",
    author: "christybaugh",
    sourceUrl: "https://www.flickr.com/photos/7537280@N04/6346643910",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    file: "gooseneck-kettle-1l.webp",
    product: "Gooseneck Kettle 1L",
    title: "Gooseneck Kettle and Whole Coffee Beans",
    author: "markolaz",
    sourceUrl: "https://www.flickr.com/photos/195403219@N08/52139170224",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    file: "hand-burr-grinder.webp",
    product: "Hand Burr Grinder",
    title: "Manual Coffee Grinder",
    author: "markolaz",
    sourceUrl: "https://www.flickr.com/photos/195403219@N08/52222851888",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    file: "kanto-enamel-mug.webp",
    product: "Kanto Enamel Mug",
    title:
      "A red enamel kettle with a lid and spout, accompanied by two matching red enamel mugs with white interiors, placed on a wooden shelf.",
    author: "Nilo Velez",
    sourceUrl: "https://wordpress.org/photos/photo/631678ba29/",
    licence: "CC0 1.0 (public domain dedication)",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    note: "Cropped to one of the mugs.",
  },
  {
    file: "tasa-ceramic-cup.webp",
    product: "Tasa Ceramic Cup",
    title: "Coffe cup - ND0_4669",
    author: "Nicola since 1972",
    sourceUrl: "https://www.flickr.com/photos/15216811@N06/8564995905",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
];

/** Product images that are original drawings made for this project. */
export const ORIGINAL_ARTWORK = ["canvas-tote-bag.svg", "kanto-sticker-pack.svg"] as const;
