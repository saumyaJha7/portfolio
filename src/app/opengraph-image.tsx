import { ImageResponse } from "next/og";

export const alt = "Saumya Jha — Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          borderTop: "6px solid #f59e0b",
          padding: "66px 72px 60px",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "#f59e0b",
                color: "#111111",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              SJ
            </div>
            <div style={{ fontSize: 26, letterSpacing: -0.5 }}>
              saumyajha.xyz
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 20,
              color: "#fbbf24",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: "#fbbf24",
              }}
            />
            Open to opportunities
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 74,
              lineHeight: 1.04,
              letterSpacing: -3,
              fontWeight: 600,
              maxWidth: 1000,
            }}
          >
            Building software products. Engineering the systems behind them.
          </div>
          <div style={{ fontSize: 28, color: "#a3a3a3" }}>
            Saumya Jha · Software Engineer
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 20,
            color: "#d4d4d4",
          }}
        >
          {["Backend", "Full-stack", "Mobile", "Cloud", "AI"].map(
            (item, index) => (
              <div
                key={item}
                style={{ display: "flex", alignItems: "center", gap: 12 }}
              >
                {index > 0 ? (
                  <div style={{ color: "#525252" }}>·</div>
                ) : null}
                <div>{item}</div>
              </div>
            ),
          )}
        </div>
      </div>
    ),
    { ...size },
  );
}
