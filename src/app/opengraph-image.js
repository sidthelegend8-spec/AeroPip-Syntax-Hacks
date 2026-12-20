import { ImageResponse } from "next/og";

export const alt = "Contrail: learn aviation one short lesson at a time";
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
          justifyContent: "space-between",
          padding: 72,
          background: "#0b1f33",
          backgroundImage:
            "linear-gradient(rgba(244,247,250,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,247,250,0.06) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          color: "#f4f7fa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#ffb547" }} />
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6 }}>CONTRAIL</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, maxWidth: 950 }}>Learn to think like a pilot, one short lesson at a time.</div>
          <div style={{ fontSize: 32, color: "#46b8ff" }}>Free interactive ground school: flight, navigation, airspace and more</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 520, borderRadius: 8, background: "#46b8ff" }} />
      </div>
    ),
    size,
  );
}
