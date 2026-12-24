import type { Metadata } from "next";
import { Suspense } from "react";
import { GiftViewer } from "@/components/gift-viewer";

const title = "Someone made something for you";
const description = "Tap to open the envelope.";

// The preview in WhatsApp stays a surprise: no name, no photo.
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, siteName: "Dilkhat", type: "website" },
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
