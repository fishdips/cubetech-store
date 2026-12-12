// URL slugs: lower-case letters and digits in words joined by single hyphens
// ("batangas-barako-500g"). Checking the shape before a query means malformed URLs never reach
// the database.

export const MAX_SLUG_LENGTH = 140;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSlug(value: string): boolean {
  return value.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(value);
}

/**
 * "Café Barako 500g!" -> "cafe-barako-500g". Accents are dropped and anything else becomes a
 * hyphen. A name with no usable letters or digits falls back to "product". Room is left at the
 * end for a "-2" style suffix when the slug is already taken.
 */
export function slugify(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_SLUG_LENGTH - 10)
    .replace(/^-+|-+$/g, "");
  return slug || "product";
}
