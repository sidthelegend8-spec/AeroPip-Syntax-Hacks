import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import "./globals.css";

const letters = Geist({ subsets: ["latin"], variable: "--font-geist" });
const digits = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const about = "Load an airplane, talk to the tower out loud, and find out what to practice. The AI runs on your own device. Free, with no account.";

export const metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: { default: "AeroPip: practice the radio call before the real one", template: "%s | AeroPip" },
  description: about,
  openGraph: { siteName: "AeroPip", type: "website", description: about },
};

export const viewport = { themeColor: "#111213" };

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${letters.variable} ${digits.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
