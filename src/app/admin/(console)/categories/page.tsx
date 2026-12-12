import type { Metadata } from "next";
import { Suspense } from "react";

import { CategoryForm, CategoryRow } from "@/components/admin/category-forms";
import { OK_NOTE } from "@/components/admin/styles";
import { listAdminCategories } from "@/lib/admin-categories";
import { requireAdmin } from "@/lib/auth";
import { CATEGORY_NOTICES } from "@/lib/domain/admin-categories";
import { readNotice } from "@/lib/domain/notices";

export const metadata: Metadata = { title: "Categories" };

type Props = PageProps<"/admin/categories">;

async function Categories({ searchParams }: { searchParams: Props["searchParams"] }) {
  await requireAdmin();
  const notice = readNotice(CATEGORY_NOTICES, await searchParams);
  const categories = await listAdminCategories();

  return (
    <>
      {notice && (
        <p role="status" className={`${OK_NOTE} mt-5`}>
          {notice}
        </p>
      )}
      {/* The keys give each form a fresh start once its change is saved. */}
      <div className="bg-paper mt-6 rounded-md px-4 py-4 md:px-5">
        <CategoryForm key={categories.map((category) => category.id).join()} />
      </div>
      {categories.length === 0 ? (
        <p className="bg-paper text-muted mt-4 rounded-md px-6 py-10 text-center">
          No categories yet. Add one, then assign products to it.
        </p>
      ) : (
        <ul className="bg-paper divide-grille/10 mt-4 divide-y rounded-md">
          {categories.map(({ _count, ...category }) => (
            <li key={`${category.id}:${category.name}`} className="px-4 py-3 md:px-5">
              <CategoryRow category={category} productCount={_count.products} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function AdminCategoriesPage({ searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <div className="max-w-3xl">
        <h1 className="text-2xl font-extrabold">Categories</h1>
        <Suspense
          fallback={<div aria-hidden="true" className="bg-paper/60 mt-6 h-72 rounded-md" />}
        >
          <Categories searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
