import type { Metadata } from "next";

import { IMAGE_CREDITS, ORIGINAL_ARTWORK } from "@/lib/image-credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Credits and licences for the product photos used in this demo store.",
};

/** A paper notice pinned to the store wall, listing who took each product photo. */
export default function CreditsPage() {
  return (
    <div className="painted bg-wall flex-1 px-3 py-10 md:py-16">
      <article className="bg-paper text-ink relative mx-auto w-full max-w-3xl rounded-sm px-5 py-10 md:px-12 md:py-12">
        {/* tape holding the notice to the wall */}
        <span
          aria-hidden="true"
          className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2"
        />
        <h1 className="font-sign text-grille text-3xl">Photo credits</h1>
        <p className="text-muted mt-4 max-w-[65ch] leading-relaxed">
          Kapé Kanto is a fictional store. Our product photos are openly licensed work by the
          photographers below. They show generic items, not products the photographers made or
          endorse. Each photo was cropped, resized and re-encoded; nothing else was changed.
        </p>

        <ul className="divide-grille/15 border-grille/15 mt-10 divide-y border-y">
          {IMAGE_CREDITS.map((credit) => (
            <li key={credit.file} className="py-4">
              <p className="font-bold">{credit.product}</p>
              <p className="text-muted mt-1 max-w-[65ch] text-sm leading-relaxed">
                <a
                  href={credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-wall underline"
                >
                  {credit.title}
                </a>{" "}
                by {credit.author},{" "}
                {credit.licenceUrl ? (
                  <a
                    href={credit.licenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-wall underline"
                  >
                    {credit.licence}
                  </a>
                ) : (
                  credit.licence
                )}
                {credit.note && <> {credit.note}</>}
              </p>
            </li>
          ))}
        </ul>

        <p className="text-muted mt-6 max-w-[65ch] text-sm">
          The {ORIGINAL_ARTWORK.length} other product images are original drawings made for this
          project.
        </p>
      </article>
    </div>
  );
}
