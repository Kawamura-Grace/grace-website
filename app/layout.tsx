import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/react'
import Script from 'next/script'
import { SITE_URL, SITE_NAME, OG_IMAGES, HOME_TITLE } from '@/lib/seo'
import { getRegularHours } from '@/lib/businessHours'
import { BusinessHoursProvider } from '@/components/BusinessHoursProvider'
// 書体の読み込みと --font-xxx の定義（詳細は styles/fonts.css）
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/300-italic.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource/noto-serif-jp/200.css'
import '@fontsource/noto-serif-jp/300.css'
import '@fontsource/noto-serif-jp/400.css'
import '@fontsource/noto-sans-jp/400.css'
import '@fontsource/noto-sans-jp/500.css'
import '@fontsource/shippori-mincho/400.css'
import '@fontsource/shippori-mincho/500.css'
import '../styles/fonts.css'
import '../styles/globals.css'

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: '美しい暮らしには、お菓子がある。愛知・春日井のパティスリー、営業中。',
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: HOME_TITLE,
    description: '美しい暮らしには、お菓子がある。愛知・春日井のパティスリー、営業中。',
    type: 'website',
    // 相対パスで指定し metadataBase で解決させる。ここはトップページ自身のURL。
    url: '/',
    siteName: SITE_NAME,
    images: [{ url: OG_IMAGES.home }],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: '美しい暮らしには、お菓子がある。愛知・春日井のパティスリー、営業中。',
    images: [OG_IMAGES.home],
  },
  icons: {
    icon: [{ url: '/favicon-32.png', sizes: '32x32', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png' }],
    other: [{ rel: 'icon', url: '/icon-192.png', sizes: '192x192' }],
  },
  verification: {
    google: 'OSsOhnDrzCCf891qRWKkzn3OJ7IZxs754JID1oUS7M8',
  },
  alternates: {
    // ルートレイアウトの canonical はトップページ自身を指す。
    // 各下層ページは buildPageMetadata() で自ページのパスに上書きする。
    canonical: '/',
  },
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

// 営業時間は日付で切り替わるため、静的なページも1時間ごとに作り直す（lib/businessHours.ts）
export const revalidate = 3600

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" data-phase="day">
      <body>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
        <BusinessHoursProvider initial={getRegularHours()}>{children}</BusinessHoursProvider>
        <Analytics />
      </body>
    </html>
  )
}
