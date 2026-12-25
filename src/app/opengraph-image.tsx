import { ImageResponse } from "next/og";

export const alt = "Saumya Jha — Software Engineer | SaumyaOS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        color: "white",
        backgroundImage: "linear-gradient(35deg, #542d81, #ec0067, #ff4540, #ff9540, #087bc9)",
        padding: "54px 68px",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", fontSize: 32, justifyContent: "space-between" }}>
        <b>SaumyaOS</b>
        <div>saumyajha.xyz</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 38 }}>Software Engineer</div>
        <div style={{ fontSize: 128, letterSpacing: "-6px", fontWeight: 700 }}>Saumya Jha</div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", fontSize: 28 }}>
        Backend · Full-stack · Mobile · Cloud · AI
      </div>
    </div>,
    size,
  );
}
