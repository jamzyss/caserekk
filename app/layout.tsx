import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "caserek — Darmowy symulator skrzynek CS2",
  description:
    "caserek to darmowy symulator otwierania skrzynek Counter-Strike 2. Otwieraj wirtualne skrzynki, zbieraj skiny i sprawdzaj ich wartość — bez ryzyka i bez prawdziwych pieniędzy.",
  keywords: ["CS2", "case opening", "symulator skrzynek", "Counter-Strike 2", "skiny", "caserek", "otwieranie skrzynek"],
  openGraph: {
    title: "caserek — Darmowy symulator skrzynek CS2",
    description: "Otwieraj wirtualne skrzynki CS2 za darmo. Symulator case opening bez prawdziwych pieniędzy.",
    type: "website",
    locale: "pl_PL",
    siteName: "caserek",
  },
  twitter: {
    card: "summary_large_image",
    title: "caserek — Darmowy symulator skrzynek CS2",
    description: "Otwieraj wirtualne skrzynki CS2 za darmo. Symulator case opening.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={inter.variable}>
      <body className="font-sans antialiased">
        <Providers>
          <div className="relative z-10 min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
