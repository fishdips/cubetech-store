"use client";

import { useEffect } from "react";

/**
 * Shown when a page fails to load or crashes (database unreachable, connection lost). Details
 * go to the console for developers; people get a plain message and a way to try again.
 * Children add a sentence to the message.
 */
export function ErrorNotice({
  error,
  retry,
  children,
}: {
  error: unknown;
  retry: () => void;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="bg-paper text-ink mx-auto w-full max-w-xl rounded-md px-6 py-10 text-center md:px-10"
    >
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="text-muted mx-auto mt-3 max-w-[42ch] leading-relaxed">
        This page couldn&apos;t load. Check your connection and try again.{children}
      </p>
      <button
        type="button"
        onClick={retry}
        className="bg-grille text-sign hover:bg-wall-deep mt-7 inline-flex min-h-12 items-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
      >
        Try again
      </button>
    </div>
  );
}
