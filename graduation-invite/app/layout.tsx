import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond, Great_Vibes } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ variable: "--font-serif", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["500"], style: ["normal", "italic"] });
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin", "latin-ext", "vietnamese"], weight: "400" });
const sansVietnamese = Be_Vietnam_Pro({ variable: "--font-outfit", subsets: ["latin", "latin-ext", "vietnamese"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "Thành Nam & Quỳnh Anh | Thiệp cưới",
  description: "Trân trọng kính mời quý khách đến chung vui trong ngày thành hôn của Thành Nam và Quỳnh Anh.",
  openGraph: { type: "website", siteName: "Thành Nam & Quỳnh Anh", title: "Thành Nam & Quỳnh Anh | Thiệp cưới", description: "Trân trọng kính mời quý khách đến chung vui trong ngày thành hôn của chúng tôi." },
  twitter: { card: "summary", title: "Thành Nam & Quỳnh Anh | Thiệp cưới" },
};

// Màu thanh địa chỉ trên trình duyệt điện thoại, khớp với nền ảnh bìa.
export const viewport: Viewport = { themeColor: "#182c23" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" className={`${serif.variable} ${greatVibes.variable} ${sansVietnamese.variable} h-full`}><body className="min-h-full">{children}</body></html>;
}
