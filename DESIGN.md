---
name: Kapé Kanto
description: A neighbourhood sari-sari coffee store, online. You buy through the grille, from shelves you can see.
colors:
  wall: "#1f5843"
  wall-deep: "#163e30"
  wall-tint: "#cfe0d4"
  sign: "#f0c14b"
  paint: "#b3341f"
  grille: "#162131"
  shelf: "#dbb47c"
  kraft: "#c99a5b"
  concrete: "#efefe8"
  paper: "#fdf9f1"
  ink: "#1a2230"
  muted: "#4d5a54"
  low: "#9a4a12"
  chalk: "#f3efe4"
  chalk-dim: "#cdc6b6"
  board: "#1b2a25"
  sachet-terra: "#a8472a"
  sachet-teal: "#245f66"
  sachet-plum: "#6a3656"
typography:
  wordmark:
    fontFamily: "Bungee, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  display:
    fontFamily: "Bungee, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 400
    lineHeight: 1.05
  headline:
    fontFamily: "Bungee, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1.2
  shelf-sign:
    fontFamily: "Bungee, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  price:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
    fontFeature: "tnum"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.55
  button:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1.5
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-small:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.375
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.025em"
rounded:
  frame: "2px"
  sm: "0.25rem"
  md: "0.375rem"
  full: "9999px"
spacing:
  gutter-sm: "0.5rem"
  gutter-md: "1rem"
  section-bottom-sm: "4rem"
  section-bottom-md: "5rem"
  window-bottom-sm: "2.5rem"
  window-bottom-md: "3.5rem"
  container: "72rem"
  tap-min: "2.75rem"
components:
  button-primary:
    backgroundColor: "{colors.grille}"
    textColor: "{colors.sign}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 1.25rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.wall-deep}"
    textColor: "{colors.sign}"
  button-cart:
    backgroundColor: "{colors.grille}"
    textColor: "{colors.paper}"
    typography: "{typography.body-small}"
    rounded: "{rounded.md}"
    padding: "0 0.875rem"
    height: "2.75rem"
  button-cart-hover:
    backgroundColor: "{colors.wall-deep}"
  price-tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.625rem 0.75rem 0.75rem"
  print-frame:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.frame}"
    padding: "0.25rem"
  shelf-sign:
    backgroundColor: "{colors.grille}"
    textColor: "{colors.sign}"
    typography: "{typography.shelf-sign}"
    rounded: "{rounded.md}"
    padding: "0.5rem 1rem 0.375rem"
  sachet:
    backgroundColor: "{colors.sachet-terra}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    padding: "0.75rem"
    width: "9.25rem"
    height: "4.5rem"
  sachet-all:
    backgroundColor: "{colors.sign}"
    textColor: "{colors.grille}"
  kraft-sign:
    backgroundColor: "{colors.kraft}"
    textColor: "{colors.grille}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 1.25rem"
  paper-notice:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "3rem"
  chalkboard:
    backgroundColor: "{colors.board}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
    padding: "2.5rem"
  footer-chip:
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.75rem"
---

# Design System: Kapé Kanto

## Overview

**Creative North Star: "The Sari-sari Store Window"**

Kapé Kanto is the corner store on your street, seen from the pavement. The page ground is bottle-green painted plywood; the header is a marigold hand-painted signboard with brick-red lettering; the goods sit on oak shelves inside a deep-navy window behind an iron grille; categories hang from a string as crimped coffee sachets; ordering is explained on a framed chalkboard. Every surface is a physical thing a shopper would recognise in a Filipino neighbourhood, and every component is named for what it is in the store (signboard, sachet, shelf, price tag, cardboard sign, notice, chalkboard), not for its UI role.

The system is warm and committed: big regions are painted colour, not white space. Depth comes only from overlap, painted edges, thick frame borders and a faint paint grain. It reads as friendly and trustworthy rather than rustic: lettering is crisp, prices are tabular and large, and real product photos are framed like prints so the goods look like goods. Copy is warm, clear English with light Filipino touches ("Bayad pagdating!", "Wala dito, suki."), never so much Tagalog that an English-only reader is lost, and never a claim the store cannot keep: no invented ratings, discounts, testimonials or promos.

Density is medium: product grids are two columns on phones and four from 768px, inside a single 72rem container on the green wall. Motion is small and physical: things that hang swing from their top edge, the shutter lifts once, the sign condenses as you scroll. All of it stands down under reduced motion; that is a standing rule, not a nicety.

**Key Characteristics:**

- Bottle-green wall as the page ground on every storefront page; content sits on painted, paper or board surfaces placed on it.
- Two voices: Bungee for sign lettering only, Figtree for everything else.
- Real photos in paper print frames standing on oak shelf boards, each with a paper price tag hanging below.
- Category navigation as crimped sachets on a string, in packaging colours.
- No gradients for colour, no glass, no drop shadows; depth from overlap and borders.
- Brick-red prices, two-decimal PHP, tabular numerals.
- One exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`) for every reveal.

## Colors

A committed, saturated store-front palette: painted green, marigold and brick red outside; navy, oak and paper inside.

### Primary

- **Bottle-green Wall** (wall): the page ground under every storefront page, and the colour of the iron grille bars. Also the "in stock" text colour on paper tags and the link colour on paper notices (7.89:1 on paper).
- **Wall in Shade** (wall-deep): the footer ground and the hover/pressed state of navy buttons.
- **Wall Tint** (wall-tint): secondary text on the green wall (6.02:1 on wall, 8.65:1 on wall-deep) and hairline borders at 50% on the footer.

### Secondary

- **Marigold Signboard** (sign): the signboard, the "All products" sachet, section headings on the wall, shelf-sign lettering, the primary button label, chalkboard step numbers, tape strips, text selection and the focus ring. On the wall it measures 4.90:1; the system still reserves it there for headings and display lettering. On navy it is 9.59:1 and usable at any size.
- **Brick-red Paint** (paint): sign lettering (the wordmark), prices, the painted inner border of the signboard, the underline on the cardboard sign, and "Out of stock" text. 5.83:1 on paper, so prices and stock text may be any size there. On the marigold sign it is only 3.63:1: brick red on marigold is for large lettering only (the wordmark at 1.65rem and up).

### Tertiary

- **Window Navy** (grille): the window interior, shelf signs, primary and cart buttons, the sachet string, the "View" chip at 90%, headings on paper, and the outer halo of the focus ring. Paper on navy is 15.43:1.
- **Oak Shelf** (shelf): shelf boards (10px bottom border under every shelf stretch), window and chalkboard frames, the window ledge, sachet pegs. Navy on oak is 8.36:1. Marigold on oak is 1.15:1: never put sign-coloured text on oak.
- **Cardboard Kraft** (kraft): hand-lettered cardboard signs taped to the window. Navy on kraft is 6.37:1.
- **Sachet Terra / Teal / Plum** (sachet-terra, sachet-teal, sachet-plum): packaging colours for category sachets, cycled in that order. Paper text on them is 5.56, 6.89 and 8.79:1.
- **Slate Board** (board) with **Chalk** (chalk, 13.01:1) and **Chalk Dim** (chalk-dim, 8.79:1): the chalkboard only.

### Neutral

- **Price-tag Paper** (paper): price tags, print frames, paper notices (credits, 404), and light text on navy, green and sachets.
- **Ink** (ink): body text on paper (15.2:1).
- **Muted** (muted): secondary text on paper (6.88:1) and the price colour of sold-out goods.
- **Low Stock** (low): the "Only N left" stock line on paper tags, shown at 5 or fewer (5.95:1).
- **Painted Concrete** (concrete): the admin ground only (ink on concrete 13.82:1). Not a storefront surface.

### Named Rules

**The Painted Ground Rule.** Every storefront page sits on the bottle-green wall with the paint grain. Readable content goes on a surface placed on the wall (paper notice, navy window, chalkboard, oak ledge), never on a white page.

**The Large Lettering Rule.** Brick red on marigold (3.63:1) is for sign lettering at 24px and up. Any small text on the signboard is navy.

**The Packaging Colour Rule.** Sachet colours belong to category sachets. Do not use terra, teal or plum as general accents, buttons or backgrounds.

## Typography

**Display Font:** Bungee (with sans-serif fallback), loaded through next/font and self-hosted.
**Body Font:** Figtree (with ui-sans-serif, system-ui, sans-serif), loaded through next/font.

**Character:** Bungee is the sign painter: chunky, all-caps-by-design lettering for the wordmark, page headlines, section and shelf signs, and big numerals. Figtree is the shopkeeper writing the tags: friendly, round and very legible at 12–20px, carrying every price, name, label and paragraph.

### Hierarchy

- **Wordmark** (Bungee 400, 1.65rem on phones / 2.4rem from 640px, line-height 1, tight tracking): "Kapé Kanto" on the signboard only; condenses to 1.45rem on scroll.
- **Display** (Bungee 400, 1.6rem / 2.6rem from 768px, line-height 1.05): the home page headline (h1) on the window ledge. Paper notices use smaller Bungee headlines in navy: 1.875rem on credits, 1.5rem on the 404, where a brick-red "404" numeral (3rem, 3.75rem from 768px) sits above it.
- **Headline** (Bungee 400, 1.5rem / 1.875rem from 768px): section signs on the wall ("Inside the store") in marigold, and the chalkboard title in chalk. The footer wordmark is Bungee 1.5rem in marigold.
- **Shelf sign** (Bungee 400, 1rem / 1.125rem): category names on navy shelf-sign tabs, in marigold.
- **Price** (Figtree 800, 1.125rem / 1.25rem from 640px, tabular numerals, no wrap): the first line of every price tag, in brick red.
- **Title** (Figtree 800, 1.125rem): chalkboard step titles.
- **Button** (Figtree 800, 1rem): primary button labels ("Browse the shelves", "Back to the store front").
- **Body** (Figtree 400, 1rem, line-height 1.625, max 34–65ch): paragraphs on paper, ledge and wall.
- **Body small** (Figtree 700, 0.875rem): product names on tags (two-line clamp), nav links and the Cart button. Footer contact lines and the footer blurb are the same size at regular weight (400).
- **Label** (Figtree 800, 0.8rem, tracking 0.025em, uppercase): sachet labels. Footer column headings use Figtree 800 at 0.875rem with 0.05em tracking, uppercase, in marigold; the footer's "We accept" list label is Figtree 700 at 0.75rem, same tracking, uppercase, in wall tint. Stock lines are Figtree 700 at 0.75rem with a coloured dot.

### Named Rules

**The Two Voices Rule.** Bungee is sign lettering: wordmark, headlines, section and shelf signs, large numerals. Never body text, prices, buttons, form labels or anything under 1rem. Everything else is Figtree.

**The Tabular Price Rule.** Every price, sachet item count and phone number uses tabular numerals and the shared `formatPrice` output ("PHP 420.00"). Prices are never rounded, abbreviated or shown without two decimals.

## Layout

One centred container (72rem) sits on the full-bleed green wall. Outer gutters are 0.5rem on phones and 1rem from 768px; frames inside carry their own padding, so painted frames come close to the screen edge on phones the way a store front fills the street. Paper notices (credits, 404) sit inside 0.75rem gutters. Sections stack vertically with bottom padding of 4rem (5rem from 768px); the store window is tighter at 2.5rem (3.5rem from 768px) so the shelves start close beneath it. There are no gaps of plain colour between sections.

- **Header:** the signboard is sticky at the top on a navy band (z-index 40). The document sets `scroll-padding-top: 6rem` so in-page targets clear it. On scroll, the board's padding shrinks to 0.7rem, the wordmark to 1.45rem over the first 160px of scroll, and the tagline fades and collapses over the first 100px (scroll-driven CSS, no JavaScript; browsers without scroll timelines keep the full sign).
- **Category strip:** a horizontally scrolling row with scroll snapping, under the sign on every storefront page including 404. It may run off the right edge on phones; that is the affordance.
- **Product grids:** 2 columns below 768px, 4 from 768px; no column gap (each cell's shelf board joins the next into one continuous board), 1.25rem row gap. Short rows are padded with empty shelf stretches so the board always runs the full width; padding counts are computed for 2 and 4 columns separately.
- **Home window:** on phones the ledge (headline, paragraph, primary action) comes first and the goods follow; from 768px the goods come first and the ledge sits below them, with frames at 3:2 so "Browse the shelves" stays above the fold at 1280x800.
- **Breakpoints:** Tailwind defaults; 640px (sm) and 768px (md) are the ones used. Every screen must work at 375px without horizontal page scroll.
- **Tap targets:** every interactive control is at least 44px tall (2.75rem); primary actions are 48px.

## Elevation & Depth

The system is flat in the shadow sense: there are no drop shadows anywhere. Depth is physical and comes from four devices: overlap (the cardboard sign hangs over the grille band; tape strips overhang the paper's top edge; pegs sit over the sachet string), thick frame borders (oak frames of 6–12px around the window and chalkboard; a 10px shelf board under every product), the paint grain (a faint 180px fractal-noise tile at 13% alpha, applied only to painted surfaces: wall, signboard, ledge, kraft, footer), and small tilts (sachets at -1.5 to 1.5 degrees, the cardboard sign at 2 degrees, tape at 2–3 degrees).

The only box-shadow in the system is the focus halo (below).

### Named Rules

**The No Shadow Rule.** Nothing floats. Things hang, stand on boards or are taped down. If a new surface needs separation, give it a frame border, a board or an overlap, not a shadow.

**The Grain on Paint Only Rule.** The paint grain goes on painted surfaces. Never on photos, paper tags, paper notices or the chalkboard.

**The Painted Gradient Exception.** Colour gradients are banned. The two repeating-linear-gradient patterns in the system are texture, not colour: the iron grille bars (5px wall-coloured bars every 27px) and the corrugated shutter. The sachet crimp is a mask, not a fill.

## Shapes

Corners are gently softened, never pill-round on surfaces: 2px for print frames, 4px (0.25rem) for paper notices, the cardboard sign and the product link focus area, 6px (0.375rem) for buttons, frames, the signboard's top corners and the bottom corners of price tags. Fully round shapes are reserved for footer payment chips and the stock dot.

Recurring silhouettes carry the world:

- **Crimped sachet edges:** a 6px zig-zag top and bottom made with a conic-gradient mask, like a heat-sealed stick pack.
- **Shelf-sign tab:** a navy tab with only its top corners rounded, sitting directly on the navy shelf so the tab and the shelf read as one piece (the shelf's own top-left corner is square).
- **Price tag:** square top edge tucked under the board, rounded bottom corners, hanging from its top edge.
- **Tape strip:** a translucent marigold rectangle (80% alpha) about 3.5–5rem wide, slightly rotated, overhanging the top edge of paper or cardboard.
- **Clothes peg:** a 12x20px oak block with a 2px navy border and 3px corners.

## Components

### Signboard (site header)

Marigold board with paint grain, brick-red wordmark, a 2px brick-red inner border at 80% inset 6–8px, on a navy band. Left: wordmark plus the "Sari-sari coffee store" tagline (Figtree 700, 0.7–0.75rem, 0.14em tracking, uppercase, navy) linking home. Right: "Shop all" text link (from 640px; underline in brick red on hover) and the navy **Cart** button with the basket icon. Pinned and condensing on scroll. Use it unchanged on every storefront page.

### Buttons

- **Shape:** gently rounded (0.375rem).
- **Primary:** navy with a marigold label, Figtree 800, 48px tall, 1.25rem side padding, trailing arrow icon. Used for the main action on a surface ("Browse the shelves", "Back to the store front"). One per surface.
- **Cart / compact:** navy with a paper label, Figtree 700 at 0.875rem, 44px tall.
- **Hover:** background darkens to wall-deep over 150ms on the standard ease (`cubic-bezier(0.4, 0, 0.2, 1)`); the trailing arrow nudges 4px right over 300ms with the expo ease.
- **Active:** the button presses down 1px.
- **Focus:** the system focus ring (below).
- **Text links on dark grounds:** paper, bold, 0.875rem, underline on hover, minimum 44px tall ("See all 5").

### Product on a shelf (card)

The core commerce pattern; reuse it on the listing page and anywhere a product appears in a grid.

- **Shelf stage:** a 10px oak board along the bottom, 0.625–0.75rem side padding, on the navy window.
- **Print frame:** paper mat with 4px padding and 2px corners around the photo; 5:4 everywhere, 3:2 from 768px in the home window only. Photos use cover; the two drawings use contain with 0.5rem inset.
- **Price tag:** paper, hanging below the board with 0.5rem side inset, rounded bottom corners. Price first (brick red, tabular), then the name (bold, two-line clamp, underlined on hover), then the stock line pinned to the tag's bottom with a coloured dot: wall-green "N in stock", low-amber "Only N left" (5 or fewer), brick-red "Out of stock".
- **Sold out:** the photo drops to 45% opacity and greyscale; the price turns muted. The product stays visible and linkable.
- **Hover set (one per card):** photo zooms to 1.06 over 700ms; a navy "View" chip with arrow slides up in the photo's bottom-right corner over 300ms; the price tag swings from its top edge once (0.9s). The View chip also appears on keyboard focus.
- **Accessible name:** the photo and price tag are one link labelled "Name, PHP price, stock status"; the image alt is empty because the label carries it.
- **Order slip:** a second paper piece 0.375rem under the tag, outside the link (a button can't sit inside a link): a compact − / number / + picker (36px controls) and a navy "Add" button with the basket icon. Side by side from 1024px, stacked below. The picker never goes below 1 or above the stock (at most 10 per order). Sold-out goods show a disabled "Out of stock" bar of the same height. Buttons are named per product ("Add Hand Burr Grinder to cart"). The compact store-window cards have no slip, to keep the headline and its button on screen.

### Category sachets (navigation)

- **Style:** 9.25rem wide, at least 4.5rem tall, crimped edges, uppercase label plus a tabular item count. "All products" is marigold with navy text; categories cycle terra, teal, plum with paper text.
- **Hanging:** each sachet hangs from an oak peg on a 3px navy string, with a fixed small tilt.
- **States:** on hover or keyboard focus a sachet sways from its top (1.1s) under motion-safe; it presses 2px on active. The focus ring follows the sachet's rectangle (the crimp mask is on an inner layer so the ring is not clipped).
- **Loading:** the same string with blank wall-tint sachets at 40%, so nothing jumps.

### Shelf sign and shelf

A navy tab with marigold Bungee lettering sits on top of a navy shelf panel holding a product grid; a "See all N" link sits to the right of the tab. Use this to head any grouped product list (category sections, related products).

### Store window

The home page's first screen: an oak-framed navy window with the grille band across its top, a cardboard sign overlapping the grille, a shelf of featured goods, and the oak ledge carrying the h1, a short paragraph and the primary action. A roll-up corrugated shutter covers it on first load and lifts once (1.1s after a 0.25s delay), once per visit.

### Cardboard sign

Kraft with paint grain, navy text, a marigold tape strip at its top, tilted 2 degrees. Headline in Bungee with a 3px brick-red underline, then a short bold line and an arrow. It straightens on hover. Use it only for a true fact about the store (cash on delivery, no account needed), never an invented promotion.

### Paper notice

A paper sheet (0.25rem corners) taped to the wall with a marigold tape strip, holding page-level content: credits, the 404 message, and the natural home for confirmation, empty states and form pages. Headline in navy Bungee, body in muted Figtree, links in wall-green underlined. Max width 36–48rem.

### Chalkboard

Slate board in an oak frame (8px, 12px from 768px). Chalk headline in Bungee, numbered steps with large marigold Bungee numerals, chalk titles and chalk-dim body, separated by dashed chalk rules at 25% from 768px. Use it for explanations, not for data entry.

### Footer

Wall-deep with paint grain, paper text. Wordmark in marigold Bungee; column headings in uppercase marigold Figtree; contact lines with marigold icons, under a visible "Fictional details for this demo store" note; outlined payment chips; 44px social buttons that fill wall-green with marigold border and icon on hover. A bottom bar states the store is fictional and links to Photo credits and Store admin.

### Icons

An authored set on a 24px grid, 2px rounded stroke, `currentColor`, always `aria-hidden`: basket (bayong) for the cart, arrow right, pin, phone, mail, and three social marks. Add new icons in the same file and style; no icon packages, no emoji, no text glyphs as icons.

### Focus

Every focusable element shows a two-tone ring: a 3px marigold outline at 2px offset plus an 8px navy halo (`box-shadow: 0 0 0 8px` window navy). It reads on green, navy, paper, concrete and marigold. Do not remove or restyle it per component; give the focusable element the right corner radius instead.

### Admin (separate tool)

The admin is an operating tool, not the store front: a plain painted-concrete ground with ink text in the same Figtree face. It is a placeholder today (one dashboard page). The storefront world (wall, signboard, sachets, shelves, motion) does not apply there yet. When it is designed, keep paper and concrete as surfaces, navy for primary buttons, brick red for prices and destructive status, and the same focus ring.

## Do's and Don'ts

### Do:

- **Do** put every storefront page on the bottle-green wall with the paint grain, inside the shop layout (signboard, sachet strip, footer).
- **Do** show products as print-framed photos on an oak shelf board with a paper price tag; pad short rows with empty board, and when a shelf must be filled, put featured goods last rather than leave bare board.
- **Do** use only openly licensed photos or original drawings. Record source, author, licence and licence link in `src/lib/image-credits.ts` so they appear on /credits; crop to 5:4, resize, re-encode as WebP and strip all metadata; change nothing else.
- **Do** use brick red for prices, `formatPrice` for every amount, and tabular numerals.
- **Do** give every control at least a 44px target and keep the system focus ring.
- **Do** gate every movement behind reduced motion: swings, sways, zooms, slides, nudges and tilts run only under `motion-safe:`, and the shutter is hidden under reduced motion.
- **Do** use the single expo ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`) for every reveal and nudge: 300ms for chips, arrows and the cardboard sign, 700ms for photo zoom, 0.9–1.1s for swings and the shutter. Colour changes and presses are 150ms on the standard ease.
- **Do** make hanging things (tags, sachets) move from their top edge, and nothing else swing.
- **Do** write warm, plain English with a light Filipino touch, state only true facts about the store, and label all contact details as fictional.

### Don't:

- **Don't** use Bungee for body copy, prices, buttons, form labels or anything under 1rem.
- **Don't** put small text in brick red on marigold, or marigold text on oak (1.15:1).
- **Don't** add drop shadows, colour gradients, backdrop blur or frosted glass panels. Translucency is limited to physical pieces: tape strips (marigold at 80%), the painted inner border (brick red at 80%) and the View chip (navy at 90%).
- **Don't** use sachet colours outside category sachets.
- **Don't** invent ratings, reviews, testimonials, discounts, sales counts or promo badges; the cardboard sign states a true fact or is left out.
- **Don't** add small uppercase labels above headings. Small uppercase text exists only as the signboard tagline, the sachet labels, the footer column headings and the footer's "We accept" list label.
- **Don't** use stock illustration, icon packages, emoji or text glyphs as icons.
- **Don't** add a second hover effect to the product card; the photo zoom, View chip and tag swing are the whole set.
- **Don't** use stock photos without a recorded licence, or ship images with camera metadata.
- **Don't** carry the storefront world into admin screens until admin is designed on its own terms.
