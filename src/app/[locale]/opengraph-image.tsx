import { ImageResponse } from "next/og";
import { isLocale } from "@/core/i18n/locales";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

interface OgImageProps {
  params: Promise<{ locale: string }>;
}

export default async function OpenGraphImage({ params }: OgImageProps) {
  const { locale } = await params;
  const subtitle =
    isLocale(locale) && locale === "vi"
      ? "Kỹ sư phần mềm · Frontend & Hệ thống Web"
      : "Software Engineer · Frontend & Web Systems";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#08090B",
          color: "#F5F5F7",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          <span>TrungHai</span>
          <span style={{ color: "#638BFF" }}>.</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
            }}
          >
            Lê Hồng Trung Hải
          </div>
          <div style={{ fontSize: 30, color: "#A1A1AA" }}>{subtitle}</div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
