import type { Metadata, Viewport } from "next";
import { Mukta, Rozha_One } from "next/font/google";
import "./globals.css";

const mukta = Mukta({
  variable: "--font-mukta",
  weight: ["400", "600", "700"],
  subsets: ["latin"],
});

const rozha = Rozha_One({
  variable: "--font-rozha",
  weight: "400",
  subsets: ["latin"],
});

const title = "Dilkhat: turn a photo into a love letter";
const description =
  "Rebuild any photo out of “I love you” in many languages, then send it as a gift link, video or picture.";

export const metadata: Metadata = {
  metadataBase: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    : undefined,
  title,
  description,
  applicationName: "Dilkhat",
  openGraph: { title, description, siteName: "Dilkhat", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#22040f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mukta.variable} ${rozha.variable}`}>
      <body>{children}</body>
    </html>
  );
}
