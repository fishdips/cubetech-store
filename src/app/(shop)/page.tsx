// Temporary home page. Replaced by the real storefront in Batch 1.4.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-3 px-6 py-24">
      <p className="text-sm tracking-wide text-neutral-500 uppercase">Opening soon</p>
      <h1 className="text-4xl font-semibold tracking-tight">Kapé Kanto</h1>
      <p className="text-neutral-600">
        Your neighbourhood coffee corner, online. A fictional store built for a web development
        assessment.
      </p>
    </main>
  );
}
