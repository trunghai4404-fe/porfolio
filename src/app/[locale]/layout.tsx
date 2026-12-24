import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getProfile, getUiDictionary } from "@/core/content/loaders";
import { isLocale, LOCALES } from "@/core/i18n/locales";
import { buildPageMetadata } from "@/core/seo/metadata";
import { Footer } from "@/shared/layout/footer";
import { Header } from "@/shared/layout/header";
import { cn } from "@/shared/lib/cn";
import { MotionProvider } from "@/shared/motion/motion-provider";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import "../globals.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const profile = await getProfile();
  return buildPageMetadata({
    locale,
    pathname: `/${locale}`,
    title: `${profile.name} — ${profile.role}`,
    description: profile.hero[locale],
  });
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const [profile, ui] = await Promise.all([
    getProfile(),
    getUiDictionary(locale),
  ]);

  return (
    <html
      lang={locale}
      className={cn("dark", GeistSans.variable, GeistMono.variable)}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <MotionProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-accent"
            >
              {ui.skipToContent}
            </a>
            <Header locale={locale} brand={profile.brand} ui={ui} />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Footer profile={profile} ui={ui} />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
