# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Shoppers (fictional):** Filipino customers, mostly on phones (~375 px), buying coffee beans,
  brewing gear and mugs from a neighbourhood coffee shop. They browse, add to cart and check out
  as guests: no account, payment method is a selection only.
- **Store admin:** one person running the shop who manages products, categories and orders on
  desktop or phone.
- **Assessment reviewer (CubeTech Innovations):** evaluates the whole customer → admin flow, the
  calculations, validation, mobile layout and code. They will trace an order through the system.

## Product Purpose

Kapé Kanto is a fictional online store with two connected interfaces, a customer site and an
admin dashboard, built for the CubeTech web development intern assessment. Success means a
shopper can find a product, check out without confusion, and the admin sees and manages that
exact order with correct totals and stock.

## Positioning

A small, local coffee corner rather than a marketplace: few products, chosen with care, and a
checkout that is honest about stock and price before the order is saved.

## Operating Context

- Specification: CubeTech assessment PDF (sections 5–17); the 10 acceptance checks in section 17
  are the definition of done.
- Currency is Philippine Peso, shown as "PHP 1,234.50" / "₱" with two decimals.
- Payment methods: Cash on Delivery, E-Wallet, Bank Transfer (selections only).
- Order status flow: Pending → Confirmed → Preparing → Shipped → Completed; cancel from Pending
  or Confirmed only.

## Capabilities and Constraints

- Customer: home, listing (search, category filter, price sort), product details, cart
  (persistent), checkout, confirmation.
- Admin: login, overview cards, product and category CRUD, orders and status updates, customer
  summary derived from orders.
- Inactive products are hidden; active products with zero stock stay visible as Out of Stock.
- Out of scope: real payments, shipping, tax, refunds, customer accounts.

## Brand Commitments

- Store name: **Kapé Kanto** ("coffee corner"). All store contact details are fictional and
  labelled as such.
- Voice: warm, clear English with light Filipino touches (e.g. "Salamat!" on confirmation).
  Never so much Tagalog that an English-only reviewer is lost.
- Must not use CubeTech branding as the store identity.

## Evidence on Hand

- No real photos, testimonials, reviews or customer data exist. Product images are sample
  images; customers in seed data are fictional (`@example.com`). Do not invent ratings,
  testimonials, press or sales figures.

## Product Principles

1. The required customer → admin flow beats any extra feature.
2. Honest numbers: totals, stock and status are always what the database says.
3. Mobile first: every screen works at 375 px without horizontal scrolling.
4. Clear feedback: every action shows success, a useful error, or an empty state.
5. Safe by default: no secrets or personal data exposed, abuse-resistant forms.

## Accessibility & Inclusion

WCAG 2.2 AA as the target: keyboard-usable controls, visible focus, labelled form fields with
inline errors, sufficient colour contrast, tap targets of at least 44 px.
