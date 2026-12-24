import type { Locale } from "@/core/i18n/locales";
import { cn } from "@/shared/lib/cn";

interface SystemDiagramProps {
  slug: string;
  locale: Locale;
  illustrationLabel: string;
  className?: string;
}

interface DiagramCopy {
  ariaLabel: string;
  caption: string;
}

function getDiagramCopy(slug: string, locale: Locale): DiagramCopy {
  switch (slug) {
    case "smart-ev-charging":
      return locale === "vi"
        ? {
            ariaLabel:
              "Sơ đồ kiến trúc Smart EV: Mobile và CMS kết nối REST API, SignalR; API giao tiếp MQTT với ESP32 giả lập và lưu PostgreSQL.",
            caption:
              "Mobile và CMS giao tiếp qua REST API và nhận luồng trạng thái SignalR; API điều khiển trạm sạc ESP32 giả lập qua MQTT Broker và ghi mẫu vào PostgreSQL.",
          }
        : {
            ariaLabel:
              "Smart EV architecture: Mobile and CMS connect to REST API and SignalR; API communicates via MQTT with simulated ESP32 chargers and persists to PostgreSQL.",
            caption:
              "Mobile and CMS clients talk to the .NET REST API and receive live SignalR updates; the API exchanges MQTT commands with simulated ESP32 chargers and stores samples in PostgreSQL.",
          };
    case "multi-tenant-saas":
      return locale === "vi"
        ? {
            ariaLabel:
              "Sơ đồ phân tầng frontend SaaS: core đến shared, domain và app.",
            caption:
              "Kiến trúc phân lớp một chiều từ core và shared lên domain và app, giữ form kiểm chứng và phân quyền đồng bộ theo tenant.",
          }
        : {
            ariaLabel:
              "Multi-tenant SaaS frontend layers: core to shared, domain, and app.",
            caption:
              "One-way layered frontend from core and shared primitives to tenant-aware domain modules and app routes.",
          };
    case "mebifarm-mebieco":
      return locale === "vi"
        ? {
            ariaLabel:
              "Sơ đồ luồng SSR và cache thương mại điện tử: Next.js SSR tới trình duyệt, TanStack Query Cache tới REST API.",
            caption:
              "Trang sản phẩm render HTML ban đầu bằng Next.js SSR; thao tác phân trang trên trình duyệt được cache qua TanStack Query trước khi gọi REST API.",
          }
        : {
            ariaLabel:
              "E-commerce SSR and cache flow: Next.js SSR to Browser, TanStack Query Cache to REST API.",
            caption:
              "Product pages render indexable HTML via Next.js SSR while paginated catalog browsing reuses cached REST responses in TanStack Query.",
          };
    case "mebisoft-website":
    default:
      return locale === "vi"
        ? {
            ariaLabel:
              "Sơ đồ luồng SEO doanh nghiệp: HTML song ngữ và JSON-LD qua Nginx Cache tới trình duyệt và bot tìm kiếm.",
            caption:
              "HTML song ngữ EN/VI kèm JSON-LD, hreflang và sitemap được phục vụ qua Nginx Cache cho người dùng và công cụ tìm kiếm.",
          }
        : {
            ariaLabel:
              "Corporate SEO delivery flow: bilingual HTML with JSON-LD and hreflang served through Nginx Cache.",
            caption:
              "Bilingual EN/VI HTML with JSON-LD, hreflang, and XML sitemaps served through Nginx caching to users and search crawlers.",
          };
  }
}

function DiagramNode({
  x,
  y,
  w,
  h,
  title,
  sub,
  accent = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="10"
        fill="var(--card)"
        stroke={accent ? "var(--accent)" : "var(--border-control)"}
        strokeWidth={accent ? "1.5" : "1"}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 5 : y + h / 2 + 4}
        textAnchor="middle"
        fill="var(--foreground)"
        fontFamily="var(--font-mono)"
        fontSize="12"
        fontWeight="600"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          fill="var(--muted-foreground)"
          fontFamily="var(--font-sans)"
          fontSize="11"
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function renderSvgBody(slug: string) {
  switch (slug) {
    case "smart-ev-charging":
      return (
        <>
          <DiagramNode x={20} y={40} w={130} h={56} title="Mobile / CMS" sub="Expo · React" />
          <DiagramNode x={210} y={40} w={150} h={56} title="REST API" sub="ASP.NET Core" accent />
          <DiagramNode x={420} y={40} w={140} h={56} title="MQTT Broker" sub="Commands / Ack" />
          <DiagramNode x={620} y={40} w={140} h={56} title="ESP32 Sim" sub="Wokwi Chargers" />
          <DiagramNode x={210} y={145} w={150} h={52} title="PostgreSQL" sub="30s Samples" />
          <DiagramNode x={20} y={145} w={130} h={52} title="SignalR Hub" sub="3s Live Stream" />

          <line x1="150" y1="68" x2="210" y2="68" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="360" y1="68" x2="420" y2="68" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="560" y1="68" x2="620" y2="68" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="285" y1="96" x2="285" y2="145" stroke="var(--border-control)" strokeWidth="1.5" />
          <line x1="210" y1="171" x2="150" y2="171" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="85" y1="145" x2="85" y2="96" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 3" />

          <text x="180" y="58" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">
            ⇄
          </text>
          <text x="390" y="58" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">
            ⇄
          </text>
          <text x="590" y="58" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">
            ⇄
          </text>
          <text x="302" y="124" fill="var(--muted-foreground)" fontSize="10" fontFamily="var(--font-mono)">
            ⇄
          </text>
        </>
      );
    case "multi-tenant-saas":
      return (
        <>
          <DiagramNode x={30} y={85} w={150} h={58} title="core" sub="Schemas · Guards" />
          <DiagramNode x={220} y={85} w={150} h={58} title="shared" sub="Forms · Radix UI" />
          <DiagramNode x={410} y={85} w={150} h={58} title="domain" sub="RBAC · Tenant URL" accent />
          <DiagramNode x={600} y={85} w={150} h={58} title="app" sub="Next.js Routes" />
          <line x1="180" y1="114" x2="220" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="370" y1="114" x2="410" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="560" y1="114" x2="600" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
        </>
      );
    case "mebifarm-mebieco":
      return (
        <>
          <DiagramNode x={30} y={85} w={155} h={58} title="Next.js SSR" sub="Indexable HTML" accent />
          <DiagramNode x={225} y={85} w={155} h={58} title="Browser UI" sub="Storefront · Admin" />
          <DiagramNode x={420} y={85} w={155} h={58} title="TanStack Query" sub="Paginated Cache" />
          <DiagramNode x={615} y={85} w={140} h={58} title="REST API" sub="Catalog · Orders" />
          <line x1="185" y1="114" x2="225" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="380" y1="114" x2="420" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="575" y1="114" x2="615" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
        </>
      );
    case "mebisoft-website":
    default:
      return (
        <>
          <DiagramNode x={40} y={85} w={210} h={58} title="Bilingual HTML + SEO" sub="JSON-LD · hreflang · Sitemap" accent />
          <DiagramNode x={300} y={85} w={180} h={58} title="Nginx Cache" sub="Static & Assets" />
          <DiagramNode x={530} y={85} w={210} h={58} title="Crawlers & Users" sub="Mobile · Desktop" />
          <line x1="250" y1="114" x2="300" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="480" y1="114" x2="530" y2="114" stroke="var(--accent)" strokeWidth="1.5" />
        </>
      );
  }
}

/**
 * Accessible inline SVG architecture illustration with readable figcaption.
 */
export function SystemDiagram({
  slug,
  locale,
  illustrationLabel,
  className,
}: SystemDiagramProps) {
  const copy = getDiagramCopy(slug, locale);

  return (
    <figure
      className={cn(
        "space-y-3 rounded-preview border border-border bg-surface p-4 sm:p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          {illustrationLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 780 225"
        role="img"
        aria-label={copy.ariaLabel}
        className="h-auto w-full"
      >
        {renderSvgBody(slug)}
      </svg>

      <figcaption className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
        {copy.caption}
      </figcaption>
    </figure>
  );
}
