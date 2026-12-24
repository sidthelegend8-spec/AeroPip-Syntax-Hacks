import { ImageResponse } from "next/og";
import { MARK } from "@/components/brand/mark";

export const alt = "PilotPip: learn aviation one short lesson at a time";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GROUND = "#151617";
const CARD = "#2a2d2f";
const INK = "#f4f2ec";
const SOFT = "#c3c2bc";
const SIGN = "#ffcb1f";

// ImageResponse comes with Geist, the site's font, in one weight. A thin outline makes it as heavy as the site's headings.
const heavy = (width) => ({ WebkitTextStroke: `${width}px ${INK}` });

/** The logo mark. Colors are written out because this picture cannot read the site's CSS. */
function Mark({ width, tile, style }) {
  return (
    <svg width={width} height={width} viewBox="0 0 40 40" style={style}>
      {tile && <rect width="40" height="40" rx="8" fill={CARD} />}
      <path d={MARK.upperTrail} fill="none" stroke={INK} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
      <path d={MARK.lowerTrail} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d={MARK.airplane} fill={SIGN} />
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
          background: GROUND,
          borderBottom: `14px solid ${SIGN}`,
          color: INK,
        }}
      >
        <Mark width={440} style={{ position: "absolute", right: 24, top: 96 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Mark width={92} tile />
          <div style={{ fontSize: 56, letterSpacing: -1.6, ...heavy(1.6) }}>PilotPip</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 700 }}>
          <div style={{ fontSize: 72, lineHeight: 1.08, letterSpacing: -2.6, ...heavy(2) }}>Learn to think like a pilot, one short lesson at a time.</div>
          <div style={{ fontSize: 33, color: SOFT }}>Free ground school in your browser</div>
        </div>
      </div>
    ),
    size,
  );
}
