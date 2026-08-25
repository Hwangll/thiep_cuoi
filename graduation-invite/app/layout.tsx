import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cinzel, Great_Vibes, Noto_Serif } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"] });
const notoSerif = Noto_Serif({ variable: "--font-noto-serif", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["400", "500", "600", "700"] });
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin", "latin-ext", "vietnamese"], weight: "400" });
const sansVietnamese = Be_Vietnam_Pro({ variable: "--font-outfit", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["300", "400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Thành Nam & Quỳnh Anh | Thiệp cưới",
  description: "Trân trọng kính mời bạn đến chung vui trong ngày thành hôn của Thành Nam và Quỳnh Anh.",
  openGraph: { type: "website", siteName: "Thành Nam & Quỳnh Anh", title: "Thành Nam & Quỳnh Anh | Thiệp cưới", description: "Trân trọng kính mời bạn đến chung vui trong ngày thành hôn của chúng mình." },
  twitter: { card: "summary", title: "Thành Nam & Quỳnh Anh | Thiệp cưới" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" className={`${cinzel.variable} ${notoSerif.variable} ${greatVibes.variable} ${sansVietnamese.variable} h-full`}><body className="min-h-full">{children}</body></html>;
}
