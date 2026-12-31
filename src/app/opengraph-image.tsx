import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard, OgEnvelope } from "@/lib/og";

export const alt = "Dilkhat: turn a photo into a love letter";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgCard>
      <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
        <div style={{ fontSize: 112, fontWeight: 700, color: "#ffb3bf" }}>Dilkhat</div>
        <div style={{ fontSize: 50, lineHeight: 1.2, marginTop: 8 }}>
          Turn a photo into a love letter
        </div>
        <div style={{ fontSize: 30, lineHeight: 1.35, marginTop: 28, opacity: 0.8 }}>
          Written with “I love you” in many languages. Send it as a link they open from an envelope.
        </div>
      </div>
      <OgEnvelope width={400} />
    </OgCard>,
    size,
  );
}
