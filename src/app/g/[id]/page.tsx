import type { Metadata } from "next";
import { Suspense } from "react";
import { GiftViewer } from "@/components/gift-viewer";
import { OG_SIZE } from "@/lib/og";
import { alt } from "../opengraph-image";

const title = "Someone made something for you";
const description = "Tap to open the envelope.";
// A page that sets its own preview text has to name its picture too.
const images = [{ url: "/g/opengraph-image", ...OG_SIZE, alt }];

// The preview in WhatsApp stays a surprise: no name, no photo.
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, siteName: "Dilkhat", type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-svh bg-night" />}>
      {params.then(({ id }) => (
        <GiftViewer id={id} />
      ))}
    </Suspense>
  );
}
