// URL slugs: lower-case letters and digits in words joined by single hyphens
// ("batangas-barako-500g"). Checking the shape before a query means malformed URLs never reach
// the database.

export const MAX_SLUG_LENGTH = 140;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSlug(value: string): boolean {
  return value.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(value);
}
