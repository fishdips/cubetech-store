/** Messages after an action that ends on the category list (see notices.ts). */
export const CATEGORY_NOTICES = {
  created: "Category added.",
  renamed: "Category renamed.",
  deleted: "Category deleted.",
} as const;
export type CategoryNotice = keyof typeof CATEGORY_NOTICES;
