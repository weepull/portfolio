import { ImageResponse } from "next/og";
import { PROFILE } from "@/data/portfolio";

export const runtime = "edge";
export const alt = `${PROFILE.name}. ${PROFILE.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", backgroundColor: "#AB1509", padding: "80px", color: "#FFF7D3" }}>
        <div style={{ display: "flex", fontSize: 220, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.85 }}>VIPUL</div>
        <div style={{ display: "flex", fontSize: 64, fontStyle: "italic", marginTop: 8 }}>Parmar</div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 30, lineHeight: 1.35, maxWidth: 900 }}>{PROFILE.headline}</div>
      </div>
    ),
    { ...size }
  );
}
