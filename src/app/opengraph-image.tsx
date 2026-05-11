import { ImageResponse } from "next/og";

export const alt = "Northstar — Monthly Closing for small business";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Programmatic OG image. Renders Triptych-style mockup at link-preview
// time. No web font loading (edge runtime constraint without explicit
// font fetch) — system serif/sans fallbacks read close enough at 1200×630.
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#FAF8F2",
          color: "#2F3340",
          padding: "80px",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Top row: brand mark + tagline */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            paddingBottom: "24px",
            borderBottom: "1px solid #D9D4C6",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "16px",
            }}
          >
            <span style={{ fontSize: "56px", letterSpacing: "-0.02em" }}>
              Northstar
            </span>
            <span
              style={{
                fontSize: "18px",
                color: "#6E7080",
                fontFamily: "ui-sans-serif, system-ui, sans-serif",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              v0.1 · 2026
            </span>
          </div>
          <span
            style={{
              fontSize: "16px",
              color: "#6E7080",
              fontFamily: "ui-monospace, monospace",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Monthly Closing
          </span>
        </div>

        {/* Triptych preview */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "32px",
            paddingTop: "64px",
          }}
        >
          <TriptychCell label="Net Profit" value="245,800" />
          <TriptychCell label="Cash Balance" value="612,140" />
          <TriptychCell
            label="Closing Readiness"
            value="100"
            unit="%"
            tone="#2D6F66"
          />
        </div>

        {/* Footer tagline */}
        <div
          style={{
            display: "flex",
            fontSize: "20px",
            color: "#6E7080",
            paddingTop: "32px",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            letterSpacing: "-0.005em",
          }}
        >
          Finance ERP dashboard for small business · CSV-based closing,
          AI-ready, dummy data only
        </div>
      </div>
    ),
    size,
  );
}

function TriptychCell({
  label,
  value,
  unit,
  tone,
}: {
  label: string;
  value: string;
  unit?: string;
  tone?: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <span
        style={{
          fontSize: "14px",
          color: "#6E7080",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
      <span
        style={{
          display: "flex",
          alignItems: "flex-start",
          fontSize: "112px",
          fontWeight: 300,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          color: tone ?? "#2F3340",
        }}
      >
        {value}
        {unit && (
          <span
            style={{
              fontSize: "56px",
              marginLeft: "8px",
              color: "#6E7080",
            }}
          >
            {unit}
          </span>
        )}
      </span>
    </div>
  );
}
