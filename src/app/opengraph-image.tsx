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
          padding: "96px",
          backgroundColor: "#f5f6f4",
          color: "#18201c",
          borderTop: "16px solid #1f5c45",
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 600, color: "#1f5c45" }}>
          {`${site.name}, ${site.role}`}
        </div>
        <div style={{ marginTop: 28, fontSize: 68, fontWeight: 600, lineHeight: 1.12, maxWidth: 960 }}>
          I build data pipelines, and the platforms that serve ML and LLMs in the cloud.
        </div>
      </div>
    ),
    { ...size }
  );
}
