import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK } from "@/components/brand/mark";

export const alt = "PilotPip: learn aviation one short lesson at a time";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#0b1f33";
const CLOUD = "#f4f7fa";
const SKY = "#46b8ff";
const AMBER = "#ffb547";

// Read while the file loads, not inside the function, so the picture is made once at build time.
const font = (file) => readFile(join(process.cwd(), "src/assets/fonts", file));
const [semiBold, medium] = await Promise.all([font("Barlow-SemiBold.ttf"), font("Barlow-Medium.ttf")]);

/** The logo mark. Colors are written out because this picture cannot read the site's CSS. */
function Mark({ width, tile, style }) {
  return (
    <svg width={width} height={width} viewBox="0 0 40 40" style={style}>
      {tile && <rect width="40" height="40" rx="11" fill={CLOUD} fillOpacity="0.08" />}
      <path d={MARK.upperTrail} fill="none" stroke={CLOUD} strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
      <path d={MARK.lowerTrail} fill="none" stroke={SKY} strokeWidth="2.2" strokeLinecap="round" />
      <path d={MARK.airplane} fill={AMBER} />
    </svg>
  );
}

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
          padding: "60px 64px 64px",
          position: "relative",
          background: NAVY,
          backgroundImage:
            "linear-gradient(rgba(244,247,250,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(244,247,250,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          color: CLOUD,
          fontFamily: "Barlow",
        }}
      >
        <Mark width={500} style={{ position: "absolute", right: 24, top: 66 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Mark width={92} tile />
          <div style={{ fontSize: 58, fontWeight: 600, letterSpacing: -0.5 }}>PilotPip</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 700 }}>
          <div style={{ fontSize: 78, fontWeight: 600, lineHeight: 1.04, letterSpacing: -1.5 }}>Learn to think like a pilot, one short lesson at a time.</div>
          <div style={{ fontSize: 35, fontWeight: 500, color: SKY }}>Free ground school in your browser</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Barlow", data: semiBold, weight: 600 },
        { name: "Barlow", data: medium, weight: 500 },
      ],
    },
  );
}
