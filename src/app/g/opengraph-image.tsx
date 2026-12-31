import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard, OgEnvelope } from "@/lib/og";

// The same picture for every gift, so the preview never gives the surprise away.
export const alt = "A sealed envelope: someone made something for you";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgCard column>
      <OgEnvelope width={420} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 58, fontWeight: 700 }}>Someone made something for you</div>
        <div style={{ fontSize: 34, marginTop: 10, color: "#ffb3bf" }}>Tap to open it</div>
      </div>
    </OgCard>,
    size,
  );
}
