"use client";

import { ErrorNotice } from "@/components/error-notice";

/** An admin page failed; the admin bar stays. */
export default function AdminError(props: { error: unknown; retry: () => void }) {
  return (
    <main className="flex-1 px-4 py-10">
      <ErrorNotice {...props} />
    </main>
  );
}
