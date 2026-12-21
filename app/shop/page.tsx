// 店舗情報ページ — 静的コンテンツのみ（Notion依存なし）
import type { Metadata } from 'next'
import Image from 'next/image'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import Link from 'next/link'
import { buildPageMetadata, pageTitle, SITE_URL, OG_IMAGES } from '@/lib/seo'
import { SHOW_HALLCAKE_RESERVE, RESERVATION_ENTRY_URL, RESERVATION_LABEL, RESERVATION_NOTE } from '@/lib/reservation'
import { ONLINE_SHOP_LABEL, ONLINE_SHOP_URL } from '@/lib/onlineShop'
import { getRegularHours } from '@/lib/businessHours'

// サーバーコンポーネント — イベントハンドラなし・Notion呼び出しなし
// Vercelランタイムエラー(Digest: 257512637)の根本原因だったonMouseEnter/onMouseLeaveを除去

// 営業時間が日付で切り替わるため、アクセスのたびに作る（ビルド時の日付で固定しない）
export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  const { openLabel, closeLabel } = getRegularHours()
  return buildPageMetadata({
    path: '/shop',
    title: pageTitle('店舗案内・営業時間・アクセス'),
    description: `愛知県春日井市朝宮町1-2-6。${openLabel}-${closeLabel}。テイクアウト専門のグレイスパティスリーの店舗情報です。`,
  })
}

// LocalBusiness（Bakery）の構造化データ。店名・住所・座標はGoogleビジネスプロフィールと地図埋め込みに合わせる。
// 電話番号は載せない（方針）。年末年始など特別な営業時間は、お知らせで別に案内するためここには入れない。
// opens・closes は「09:30」の形にそろえる
const buildLocalBusinessJsonLd = (opens: string, closes: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Bakery',
  name: 'Grace PÂTISSERIE グレイス',
  url: `${SITE_URL}/shop`,
  image: `${SITE_URL}${OG_IMAGES.home}`,
  address: {
    '@type': 'PostalAddress',
    postalCode: '486-0846',
    addressCountry: 'JP',
    addressRegion: '愛知県',
    addressLocality: '春日井市',
    streetAddress: '朝宮町1丁目2-6',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 35.2505894,
    longitude: 136.9587987,
  },
  // 通常営業は毎日（元日のみ休業）。時刻は lib/businessHours.ts
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens,
      closes,
    },
  ],
  sameAs: ['https://www.instagram.com/patisserie_grace_/'],
})

export default function ShopPage() {
  const { openLabel, closeLabel } = getRegularHours()
  const localBusinessJsonLd = buildLocalBusinessJsonLd(
    openLabel.padStart(5, '0'),
    closeLabel.padStart(5, '0'),
  )
  return (
    <>
      <script
        type="application/ld+json"
        // "<" をエスケープして、文字列中の "</script>" でタグが閉じられるのを防ぐ
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <Header />
      <main>

        {/* ─── ページヘッダー ─── */}
        <section
          style={{
            minHeight: '56svh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(70px,10vw,130px) 24px clamp(50px,7vw,90px)',
            textAlign: 'center',
            borderBottom: '1px solid color-mix(in srgb, var(--ink) 10%, var(--bg))',
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-cormorant), Georgia, serif",
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: '13px',
              letterSpacing: '0.42em',
              color: '#B8956A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
            }}
          >
            <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />
            Shop
            <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />
          </p>
          <h1
            style={{
              fontFamily: "var(--font-cormorant), Georgia, serif",
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: 'clamp(38px,6vw,64px)',
              letterSpacing: '0.08em',
              marginTop: '24px',
              lineHeight: 1.15,
            }}
          >
            店舗のご案内
          </h1>
        </section>

        {/* ─── 店舗写真 + 基本情報グリッド ─── */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
          }}
          className="shop-info-grid"
        >
          {/* 左: 店舗写真 */}
          <div style={{ position: 'relative', overflow: 'hidden', minHeight: '460px' }}>
            <Image
              src="/photos/own_exterior_olive.jpg"
              alt="グレイスパティスリー 店舗イメージ"
              fill
              sizes="(max-width: 880px) 100vw, 50vw"
              style={{ objectFit: 'cover', filter: 'saturate(.95) contrast(.99)' }}
            />
          </div>

          {/* 右: 基本情報 */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: 'clamp(48px,8vw,110px)',
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-cormorant), Georgia, serif",
                fontStyle: 'italic',
                fontWeight: 300,
                fontSize: '13px',
                letterSpacing: '0.42em',
                color: '#B8956A',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />
              Shop Info
            </p>

            <h2
              style={{
                fontFamily: "var(--font-shippori), 'Hiragino Mincho ProN', 'Yu Mincho', serif",
                fontSize: 'clamp(22px,3.4vw,30px)',
                fontWeight: 500,
                letterSpacing: '0.18em',
                marginTop: '18px',
                lineHeight: 1.9,
              }}
            >
              {/* 「ス」だけが次の行に落ちないよう、カナはひとかたまりにする（英字側は狭い画面で折り返せるようにして横スクロールを防ぐ） */}
              <span>Grace PÂTISSERIE</span>{' '}
              <span style={{ whiteSpace: 'nowrap' }}>グレイス</span>
            </h2>

            {/* 店舗情報テーブル */}
            <dl
              style={{
                marginTop: '32px',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '13px 30px',
                fontSize: '13.5px',
              }}
            >
              {([
                ['住所', '愛知県春日井市朝宮町1-2-6'],
                ['営業時間', `${openLabel} - ${closeLabel}`],
                ['営業日', '元日を除き毎日営業（臨時休業はお知らせでご案内）'],
                ['ご利用', 'テイクアウト専門（イートインはございません）'],
                ['お支払い方法', '現金、クレジットカード、電子マネー（交通系IC・iD・QUICPay）、QRコード決済'],
                ['駐車場', '台数に限りがあります'],
              ] as [string, string][]).map(([dt, dd]) => (
                <>
                  <dt key={`dt-${dt}`} style={{ color: '#B8956A', letterSpacing: '0.22em', whiteSpace: 'nowrap' }}>{dt}</dt>
                  <dd key={`dd-${dt}`}>{dd}</dd>
                </>
              ))}
            </dl>

            {/* Instagram */}
            <p style={{ marginTop: '22px', fontSize: '12px', color: '#7B8B6F', letterSpacing: '0.12em' }}>
              最新の営業情報はInstagramをご覧ください。
            </p>
            <a
              href="https://www.instagram.com/patisserie_grace_/"
              target="_blank"
              rel="noopener noreferrer"
              className="shop-link-gold"
              style={{
                display: 'inline-block',
                marginTop: '8px',
                fontSize: '12.5px',
                letterSpacing: '0.18em',
                color: '#B8956A',
                borderBottom: '1px solid rgba(184,149,106,.4)',
                paddingBottom: '2px',
              }}
            >
              @patisserie_grace_
            </a>
            <p style={{ marginTop: '14px', fontSize: '12px', color: '#7B8B6F', letterSpacing: '0.12em' }}>
              お問い合わせは公式LINEでも承ります。
            </p>
            <a
              href="https://lin.ee/SHBoDiLI"
              target="_blank"
              rel="noopener noreferrer"
              className="shop-link-gold"
              style={{
                display: 'inline-block',
                marginTop: '8px',
                fontSize: '12.5px',
                letterSpacing: '0.18em',
                color: '#B8956A',
                borderBottom: '1px solid rgba(184,149,106,.4)',
                paddingBottom: '2px',
              }}
            >
              公式LINE 友だち追加
            </a>
            <p style={{ marginTop: '14px', fontSize: '12px', color: '#7B8B6F', letterSpacing: '0.12em' }}>
              {/* 狭い画面では読点の位置で改行させる */}
              <span style={{ display: 'inline-block' }}>焼き菓子の配送は、</span>
              <span style={{ display: 'inline-block' }}>オンラインショップで承ります。</span>
            </p>
            <a
              href={ONLINE_SHOP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shop-link-gold"
              style={{
                display: 'inline-block',
                marginTop: '8px',
                fontSize: '12.5px',
                letterSpacing: '0.18em',
                color: '#B8956A',
                borderBottom: '1px solid rgba(184,149,106,.4)',
                paddingBottom: '2px',
              }}
            >
              {ONLINE_SHOP_LABEL}
            </a>

            {/* ホールケーキ予約（予約サイト公開後に環境変数で表示） */}
            {SHOW_HALLCAKE_RESERVE && (
              <>
                <p style={{ marginTop: '14px', fontSize: '12px', color: '#7B8B6F', letterSpacing: '0.12em' }}>
                  ホールケーキは予約制です。{RESERVATION_NOTE}
                </p>
                <a
                  href={RESERVATION_ENTRY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shop-link-gold"
                  style={{
                    display: 'inline-block',
                    marginTop: '8px',
                    fontSize: '12.5px',
                    letterSpacing: '0.18em',
                    color: '#B8956A',
                    borderBottom: '1px solid rgba(184,149,106,.4)',
                    paddingBottom: '2px',
                  }}
                >
                  {RESERVATION_LABEL}
                </a>
              </>
            )}

            {/* Google Maps ボタン — hoverはCSSクラスで処理（サーバーコンポーネントのためonMouseEnter禁止） */}
            <p style={{ marginTop: '36px' }}>
              <a
                href="https://maps.google.com/?q=愛知県春日井市朝宮町1-2-6"
                target="_blank"
                rel="noopener noreferrer"
                className="shop-arrow-link"
              >
                Google Maps
                <span style={{ fontStyle: 'normal' }}>→</span>
              </a>
            </p>
          </div>
        </section>

        {/* ─── Google Maps 埋め込み ───
            座標はGoogleビジネスプロフィール「Grace PÂTISSERIE グレイス」の地点（35.2505894,136.9587987）。
            旧座標（35.2474,136.9839）は約2.3km東にずれていたため2026-10-12に是正。 */}
        <div style={{ width: '100%', height: '360px', marginTop: '0', overflow: 'hidden' }}>
          <iframe
            src="https://maps.google.com/maps?q=35.2505894,136.9587987&z=16&hl=ja&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="グレイスパティスリー アクセスマップ"
          />
        </div>

        {/* ─── Instagram 導線 ─── */}
        <section
          style={{
            background: '#2C2421',
            color: '#F7F3EF',
            textAlign: 'center',
            padding: 'clamp(60px,8vw,100px) 24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '-10%',
              background: 'radial-gradient(ellipse 55% 60% at 50% 30%, rgba(184,149,106,.15), transparent 65%)',
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative' }}>
            <p
              style={{
                fontFamily: "var(--font-cormorant), Georgia, serif",
                fontStyle: 'italic',
                fontWeight: 300,
                fontSize: '13px',
                letterSpacing: '0.42em',
                color: '#B8956A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                marginBottom: '22px',
              }}
            >
              <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />
              Instagram
              <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />
            </p>
            <p
              style={{
                fontSize: '13.5px',
                color: 'rgba(247,243,239,.72)',
                letterSpacing: '0.12em',
                marginBottom: '32px',
              }}
            >
              日々の様子・ショーケースの新着情報はInstagramでご覧ください。
            </p>
            {/* hoverはCSSクラスで処理 */}
            <a
              href="https://www.instagram.com/patisserie_grace_/"
              target="_blank"
              rel="noopener noreferrer"
              className="shop-arrow-link shop-arrow-link--light"
            >
              @patisserie_grace_
              <span style={{ fontStyle: 'normal' }}>→</span>
            </a>
          </div>
        </section>

        {/* ─── お問い合わせ誘導 ─── */}
        <section
          style={{
            padding: 'clamp(50px,7vw,80px) 24px',
            textAlign: 'center',
            borderTop: '1px solid color-mix(in srgb, var(--ink) 10%, var(--bg))',
          }}
        >
          <p style={{ fontSize: '14px', letterSpacing: '0.12em', marginBottom: '28px', color: 'color-mix(in srgb, var(--ink) 65%, var(--bg))' }}>
            ご不明な点はお気軽にお問い合わせください
          </p>
          {/* Link コンポーネント — hoverはCSSクラスで処理 */}
          <Link
            href="/contact"
            className="shop-arrow-link"
          >
            Contact
            <span style={{ fontStyle: 'normal' }}>→</span>
          </Link>
        </section>

      </main>
      <Footer />

      {/*
        ページ専用スタイル — hover・レスポンシブをCSSで定義（サーバーコンポーネントのためonMouseEnterは使わない）。
        dangerouslySetInnerHTMLを使う理由: <style>はHTML仕様上「生テキスト要素」でエンティティをデコードしないため、
        JSXのテキスト子要素として引用符を含むCSSを渡すとReactのテキストエスケープ処理でSSR/CSRのHTML不一致
        （hydrationエラー）が発生する。dangerouslySetInnerHTMLはエスケープを経由せず生文字列をそのまま挿入するため回避できる。
      */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .shop-info-grid {
          grid-template-columns: 1fr 1fr;
        }
        @media (max-width: 768px) {
          .shop-info-grid {
            grid-template-columns: 1fr !important;
          }
        }

        /* 矢印付きリンク共通スタイル */
        .shop-arrow-link {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          font-family: var(--font-cormorant), Georgia, serif;
          font-style: italic;
          font-weight: 300;
          font-size: 14px;
          letter-spacing: 0.3em;
          color: inherit;
          border-bottom: 1px solid #B8956A;
          padding: 0 4px 8px;
          transition: opacity .3s, gap .3s;
        }
        .shop-arrow-link:hover {
          opacity: 0.55;
          gap: 20px;
        }

        /* 暗背景上の矢印リンク（Instagramセクション） */
        .shop-arrow-link--light {
          color: #F7F3EF;
          border-bottom-color: rgba(184,149,106,.6);
        }

        /* ゴールドカラーのシンプルリンク */
        .shop-link-gold:hover {
          opacity: 0.7;
        }
      `,
        }}
      />
    </>
  )
}
