import Link from "next/link";

import {
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  TikTokIcon,
} from "@/components/icons";
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from "@/lib/domain/validation";

// All contact details are fictional (assessment section 5). The phone number uses a
// placeholder pattern and the email uses the reserved example.com domain.
const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/", Icon: FacebookIcon },
  { label: "Instagram", href: "https://www.instagram.com/", Icon: InstagramIcon },
  { label: "TikTok", href: "https://www.tiktok.com/", Icon: TikTokIcon },
];

export function StoreFooter() {
  return (
    <footer className="bg-wall-deep painted text-paper mt-auto">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-[1.3fr_1fr_1fr] sm:px-6">
        <div>
          <p className="font-sign text-sign text-2xl">Kapé Kanto</p>
          <p className="text-wall-tint mt-3 max-w-xs text-sm leading-relaxed">
            Your corner coffee store, online. Beans from Benguet to Mt. Apo, the gear to brew them,
            and a mug to drink from.
          </p>
          <p className="text-wall-tint mt-5 text-xs font-bold tracking-wider uppercase">
            We accept
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((method) => (
              <li
                key={method}
                className="border-wall-tint/50 rounded-full border px-3 py-1 text-xs font-semibold"
              >
                {PAYMENT_METHOD_LABELS[method]}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sign text-sm font-extrabold tracking-wider uppercase">
            Visit the store
          </h2>
          <p className="text-wall-tint mt-1 text-xs">Fictional details for this demo store</p>
          <address className="not-italic">
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-2.5">
                <PinIcon className="text-sign mt-0.5 size-4.5 shrink-0" />
                <span>12 Mabini Street, Barangay San Roque, Cebu City 6000</span>
              </li>
              <li className="flex gap-2.5">
                <PhoneIcon className="text-sign mt-0.5 size-4.5 shrink-0" />
                <span className="tabular">+63 900 000 0000</span>
              </li>
              <li className="flex gap-2.5">
                <MailIcon className="text-sign mt-0.5 size-4.5 shrink-0" />
                <span>hello@kapekanto.example</span>
              </li>
            </ul>
          </address>
        </div>

        <div>
          <h2 className="text-sign text-sm font-extrabold tracking-wider uppercase">Follow us</h2>
          <p className="text-wall-tint mt-1 text-xs">
            Demo links to each platform&apos;s home page
          </p>
          <ul className="mt-4 flex gap-2">
            {SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (demo link, opens in a new tab)`}
                  className="hover:bg-wall hover:border-sign hover:text-sign border-wall-tint/50 flex size-11 items-center justify-center rounded-md border transition-[background-color,border-color,color,translate] duration-150 active:translate-y-px"
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-wall/80 border-t">
        <div className="text-wall-tint mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Kapé Kanto is a fictional store built for a web development assessment. No real orders
            or payments.
          </p>
          <div className="flex gap-5">
            <Link
              href="/credits"
              className="text-paper inline-flex min-h-11 items-center font-semibold underline"
            >
              Photo credits
            </Link>
            <Link
              href="/admin"
              className="text-paper inline-flex min-h-11 items-center font-semibold underline"
            >
              Store admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
