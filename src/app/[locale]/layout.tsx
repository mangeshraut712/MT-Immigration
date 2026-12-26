import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Inter, DM_Serif_Display } from "next/font/google";
import clsx from "clsx";

import { withBasePath } from "@/config/paths";
import { getTextDirection } from "@/i18n/text-direction";
import { routing } from "@/i18n/routing";
import { getLocaleTranslationNotice } from "@/i18n/locale-status";
import "../globals.css";

import Providers from "../providers";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { SiteStructuredData } from "@/components/seo/SiteStructuredData";
import { DeferredAppChrome } from "@/components/ui/deferred-app-chrome";

// SF Pro alternative - Inter is the closest Google Font
const inter = Inter({
    variable: "--font-sans-loaded",
    subsets: ["latin"],
    display: "swap",
    preload: true,
});

// Elegant Serif for headings - Apple-like premium feel
const dmSerif = DM_Serif_Display({
    variable: "--font-serif-loaded",
    weight: ["400"],
    subsets: ["latin"],
    display: "optional",
    preload: false,
});

// Ensure static params for all locales
export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export const dynamic = "force-static";

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    // Ensure that the incoming `locale` is valid
    const validLocale = routing.locales.includes(locale as typeof routing.locales[number]);
    if (!validLocale) {
        notFound();
    }
    setRequestLocale(locale);
    const translationNotice = getLocaleTranslationNotice(locale);

    // Providing all messages to the client
    // side is the easiest way to get started
    const messages = await getMessages({ locale });

    return (
        <html
            lang={locale}
            dir={getTextDirection(locale)}
            className={clsx(inter.variable, dmSerif.variable, "scroll-smooth")}
            data-scroll-behavior="smooth"
            suppressHydrationWarning
        >
            <head>
                {/* Performance optimizations */}
                <link rel="dns-prefetch" href="//vitals.vercel-insights.com" />
                <link rel="dns-prefetch" href="//vitals.vercel-analytics.com" />

                {/* PWA */}
                <link rel="manifest" href={withBasePath("/manifest.json")} />
                <meta name="theme-color" content="#000000" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-status-bar-style" content="default" />
                <meta name="apple-mobile-web-app-title" content="M&T Immigration" />
                <link rel="apple-touch-icon" href={withBasePath("/brand/mtlogo.png")} />

                {/* Performance meta tags */}
                <meta name="referrer" content="strict-origin-when-cross-origin" />
                <meta name="format-detection" content="telephone=no" />
                <meta name="mobile-web-app-capable" content="yes" />
                <meta name="msapplication-TileColor" content="#000000" />
                <meta name="msapplication-config" content={withBasePath("/browserconfig.xml")} />
            </head>
            <body
                className="antialiased bg-background text-foreground font-sans"
                suppressHydrationWarning
            >
                <NextIntlClientProvider locale={locale} messages={messages}>
                    <Providers>
                        <SiteStructuredData />
                        <a
                            id="skip-to-content"
                            href="#main-content"
                            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-100 focus-visible:rounded-md focus-visible:bg-background focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:shadow-md focus-ring"
                        >
                            Skip to content
                        </a>
                        <Navbar locale={locale} />
                        {translationNotice ? (
                            <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-sm text-amber-900 backdrop-blur-xs">
                                {translationNotice}
                            </div>
                        ) : null}
                        <main id="main-content" tabIndex={-1} className="min-h-screen w-full min-w-0">
                            <ErrorBoundary>{children}</ErrorBoundary>
                        </main>
                        <Footer locale={locale} />
                        <DeferredAppChrome />
                    </Providers>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
