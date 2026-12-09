// Customer-facing layout. The "(shop)" folder is a route group: it does not
// appear in the URL, it only lets every customer page share this layout.
// The header, navigation and footer are added in Batch 1.4.
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return <div className="flex min-h-full flex-1 flex-col">{children}</div>;
}
