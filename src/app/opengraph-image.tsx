import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "88px",
          backgroundColor: "#0b0b0e",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            color: "#818cf8",
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          {site.role}
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 84,
            fontWeight: 600,
            color: "#f4f4f5",
          }}
        >
          {site.name}
        </div>
        <div
          style={{
            marginTop: 28,
            maxWidth: 920,
            fontSize: 34,
            lineHeight: 1.4,
            color: "#a1a1aa",
          }}
        >
          {site.tagline}
        </div>
      </div>
    ),
    { ...size }
  );
}
