import { sharePage } from '@/lib/shareMetadata';
import '@fontsource-variable/outfit';
import RunAnalytics from '@/components/RunAnalytics';
import Script from 'next/script';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import JsonLd from '@/components/JsonLd';
import {
    GA_MEASUREMENT_ID,
    ORGANIZATION_ID,
    SITE_NAME,
    SITE_URL,
    SOCIAL_LINKS,
    absoluteUrl,
} from '@/lib/site';
import './globals.css';

const siteTitle = 'HINODE｜東京・千葉の朝ランコミュニティ';
const siteDescription = '東京・千葉で一緒に走る仲間を探している方へ。水曜は皇居、木曜は目黒川、日曜は代々木公園・駒沢公園・流山おおたかの森で朝ランを開催。ひとりでの初参加も歓迎です。参加無料、予約不要。';

export const metadata = sharePage('/', {
    title: siteTitle,
    description: siteDescription,
    metadataBase: new URL(SITE_URL),
    // './' はmetadataBase + 現在のルートパスに解決されるため、
    // 個別に指定しないページにもページ自身のcanonicalが付く
    alternates: {
        canonical: './',
    },
    icons: {
        icon: '/favicon.png',
        apple: '/favicon.png',
    },
}, {
    alt: '駒沢公園の朝焼け。HINODE「日の出とともに、走る。」',
    description: '参加無料、予約不要。皇居、目黒川、代々木公園、駒沢公園、流山おおたかの森で、ひとりでも気軽に参加できる朝ランを開催しています。',
});

// 各ページの構造化データから @id で参照される、サイト全体の組織情報
const ORGANIZATION_JSON_LD = {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: ['日の出ラン', 'HINODE Running Club', 'HINODE Tokyo'],
    description: siteDescription,
    url: `${SITE_URL}/`,
    logo: absoluteUrl('/assets/logo-black.png'),
    foundingDate: '2025-11',
    areaServed: ['Tokyo', 'Chiba'],
    sport: 'Running',
    sameAs: SOCIAL_LINKS.map((link) => link.href),
};

export default function RootLayout({ children }) {
    return (
        <html lang="ja" data-scroll-behavior="smooth">
            <head>
                <JsonLd data={ORGANIZATION_JSON_LD} />
            </head>
            <body>
                <Header />
                <main>{children}</main>
                <Footer />
                <Script
                    src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                    strategy="afterInteractive"
                />
                <Script id="google-analytics" strategy="afterInteractive">
                    {`
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', '${GA_MEASUREMENT_ID}');
                    `}
                </Script>
                <RunAnalytics />
            </body>
        </html>
    );
}
