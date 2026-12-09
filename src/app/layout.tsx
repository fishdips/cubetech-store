import type { Metadata } from "next";
import { Bungee, Figtree } from "next/font/google";
import "./globals.css";

// Sign lettering (store name, section signs) and the workhorse UI face. next/font downloads
// both at build time and serves them from our own domain: no requests to Google at runtime.
const bungee = Bungee({ variable: "--font-bungee", weight: "400", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Kapé Kanto", template: "%s · Kapé Kanto" },
  description:
    "Kapé Kanto is a fictional neighbourhood coffee shop, built as a demo e-commerce store.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bungee.variable} ${figtree.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
