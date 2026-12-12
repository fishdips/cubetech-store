"use client";

import { ErrorNotice } from "@/components/error-notice";

/** Last resort, when a layout itself fails. */
export default function RootError(props: { error: unknown; retry: () => void }) {
  return (
    <main className="bg-concrete flex flex-1 items-center px-4 py-16">
      <ErrorNotice {...props} />
    </main>
  );
}
