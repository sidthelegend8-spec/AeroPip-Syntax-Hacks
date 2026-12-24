import { SiteAnalytics } from "@/components/layout/SiteAnalytics";
import { Toaster } from "@/components/ui/Toaster";
import { OG_BASE, SITE } from "@/lib/seo";
import { fontClasses } from "./fonts";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}: Learn aviation one short lesson at a time`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: OG_BASE,
  twitter: { card: "summary_large_image", images: [OG_BASE.images[0].url] },
};

export const viewport = {
  themeColor: "#151617",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fontClasses} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
        <SiteAnalytics />
      </body>
    </html>
  );
}
