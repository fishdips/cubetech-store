// Kapé Kanto sample catalogue. All products and details are fictional.
//
// Prices are in centavos (PHP 420.00 = 42000).
// Images are bundled with the app under /public/images/products: openly licensed photos
// (<slug>.webp, credited on /credits via src/lib/image-credits.ts) and two authored drawings
// where no clean photo existed (imageFile below).
//
// Required demo cases (assessment section 3):
// - "mt-apo-peaberry-200g" is ACTIVE with ZERO stock  -> shows "Out of Stock"
// - "tasa-ceramic-cup"     is INACTIVE                -> hidden from the shop
// - "paper-filters-100" (120.00) and "kanto-sticker-pack" (85.50) reproduce the cart
//   example: 2 x 120.00 + 1 x 85.50 = PHP 325.50

export type SeedCategory = { slug: string; name: string };

export type SeedProduct = {
  slug: string;
  name: string;
  category: string; // category slug
  description: string;
  priceCents: number;
  stock: number;
  isActive?: boolean;
  isFeatured?: boolean;
  /** file in /public/images/products; defaults to "<slug>.webp" */
  imageFile?: string;
};

export const categories: SeedCategory[] = [
  { slug: "coffee-beans", name: "Coffee Beans" },
  { slug: "brewing-gear", name: "Brewing Gear" },
  { slug: "mugs-and-merch", name: "Mugs & Merch" },
];

export const products: SeedProduct[] = [
  // Coffee Beans
  {
    slug: "benguet-highland-arabica-250g",
    name: "Benguet Highland Arabica 250g",
    category: "coffee-beans",
    description:
      "Grown on the cool slopes of the Cordillera. A clean, bright cup with notes of citrus and brown sugar. Medium roast, whole beans.",
    priceCents: 42000,
    stock: 25,
    isFeatured: true,
  },
  {
    slug: "batangas-barako-500g",
    name: "Batangas Barako 500g",
    category: "coffee-beans",
    description:
      "The bold, smoky Liberica that Batangas is famous for. Strong enough for your lola's morning kape, smooth enough to drink black.",
    priceCents: 52000,
    stock: 30,
    isFeatured: true,
  },
  {
    slug: "sagada-dark-roast-250g",
    name: "Sagada Dark Roast 250g",
    category: "coffee-beans",
    description:
      "Mountain-grown Arabica roasted dark for a rich, chocolatey body with a hint of spice. Great for French press and moka pot.",
    priceCents: 45000,
    stock: 18,
  },
  {
    slug: "mt-apo-peaberry-200g",
    name: "Mt. Apo Peaberry 200g",
    category: "coffee-beans",
    description:
      "A small-lot peaberry from the foothills of Mt. Apo. Sweet and juicy with a honeyed finish. Limited harvest, back soon.",
    priceCents: 56000,
    stock: 0,
  },
  {
    slug: "kanto-house-blend-1kg",
    name: "Kanto House Blend 1kg",
    category: "coffee-beans",
    description:
      "Our everyday blend of Benguet Arabica and Batangas Barako. Balanced, nutty and forgiving: the bag we brew behind the counter.",
    priceCents: 98000,
    stock: 12,
  },

  // Brewing Gear
  {
    slug: "paper-filters-100",
    name: "Paper Filters (100 pcs)",
    category: "brewing-gear",
    description:
      "White basket filters for flat-bottom drippers and drip machines. Rinse once with hot water before brewing.",
    priceCents: 12000,
    stock: 50,
  },
  {
    slug: "pour-over-dripper",
    name: "Pour-Over Dripper",
    category: "brewing-gear",
    description:
      "A clear cone dripper with spiral ribs for an even extraction. Brews one to two cups at a time.",
    priceCents: 65000,
    stock: 15,
  },
  {
    slug: "french-press-600ml",
    name: "French Press 600ml",
    category: "brewing-gear",
    description:
      "Borosilicate glass and a stainless steel mesh filter. Four minutes, one press, three generous cups.",
    priceCents: 89000,
    stock: 10,
    isFeatured: true,
  },
  {
    slug: "gooseneck-kettle-1l",
    name: "Gooseneck Kettle 1L",
    category: "brewing-gear",
    description:
      "A slim spout for a slow, steady pour. Brushed stainless steel; works on gas and induction stoves.",
    priceCents: 145000,
    stock: 8,
  },
  {
    slug: "hand-burr-grinder",
    name: "Hand Burr Grinder",
    category: "brewing-gear",
    description:
      "Stainless steel conical burrs with adjustable grind size, from espresso-fine to French-press coarse. Fits in a travel bag.",
    priceCents: 185000,
    stock: 6,
  },

  // Mugs & Merch
  {
    slug: "kanto-sticker-pack",
    name: "Kanto Sticker Pack",
    category: "mugs-and-merch",
    description:
      "Five waterproof vinyl stickers: the Kapé Kanto logo, a jeepney, a sari-sari store, a moka pot and a sleepy cat.",
    priceCents: 8550,
    stock: 40,
    imageFile: "kanto-sticker-pack.svg",
  },
  {
    slug: "kanto-enamel-mug",
    name: "Kanto Enamel Mug",
    category: "mugs-and-merch",
    description:
      "A 350ml red enamel mug with a black rim. Light, chip-resistant and made for camping trips and long mornings.",
    priceCents: 35000,
    stock: 20,
    isFeatured: true,
  },
  {
    slug: "canvas-tote-bag",
    name: "Canvas Tote Bag",
    category: "mugs-and-merch",
    description:
      "Heavy cotton canvas with an inside pocket. Fits two bags of beans, a dripper and your laptop.",
    priceCents: 29900,
    stock: 14,
    imageFile: "canvas-tote-bag.svg",
  },
  {
    slug: "tasa-ceramic-cup",
    name: "Tasa Ceramic Cup",
    category: "mugs-and-merch",
    description:
      "A small handmade ceramic cup for espresso and tsokolate. Discontinued: kept in the catalogue for order history.",
    priceCents: 28000,
    stock: 5,
    isActive: false,
  },
];
