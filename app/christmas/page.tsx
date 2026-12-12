// クリスマスケーキ紹介ページ（2026-11-02 追加）
import type { Metadata } from 'next'
import { PhotoCarousel } from '@/components/christmas/PhotoCarousel'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { buildPageMetadata, OG_IMAGES, TITLE_SUFFIX } from '@/lib/seo'
import { isChristmasReservationOpen, XMAS_RESERVE_URL, XMAS_DETAILS, XMAS_LIMIT_NOTE } from '@/lib/christmas'
import { RESERVATION_LEGAL_URL } from '@/lib/reservation'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  path: '/christmas',
  title: `クリスマスケーキ予約｜春日井 ${TITLE_SUFFIX}`,
  description: 'Grace PÂTISSERIEのクリスマスケーキ。苺のクリスマスケーキ、ブッシュドノエル、苺とピスタチオのクリスマスミルフィーユ。お受け取りは12月22日〜25日、店頭のみ。',
  images: [OG_IMAGES.christmas],
})

function ReserveButton({ onDark = false }: { onDark?: boolean }) {
  return (
    <a
      href={XMAS_RESERVE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-block border border-grace-gold px-10 py-4 font-noto-serif text-sm tracking-widest ${onDark ? 'text-grace-offwhite' : 'text-grace-brown'} hover:bg-grace-gold hover:text-grace-offwhite transition-colors`}
    >
      ご予約はこちら
    </a>
  )
}

export default function ChristmasPage() {
  const reservationsOpen = isChristmasReservationOpen()

  return (
    <>
      <Header />
      <main>
        {/* ─── 見出し ─── */}
        <section className="bg-grace-bg-dark text-center pt-36 pb-20">
          <div className="container-content">
            <p className="font-cormorant italic text-sm tracking-[0.4em] text-grace-gold mb-6">CHRISTMAS 2026</p>
            <h1 className="font-noto-serif text-2xl md:text-4xl text-grace-offwhite tracking-widest leading-relaxed">
              クリスマスケーキ
            </h1>
            <div className="w-8 h-px bg-grace-gold mx-auto my-8" />
            <p className="font-noto-serif text-base md:text-lg text-grace-stone leading-loose">
              {reservationsOpen ? 'ご予約受付中' : 'ご予約の受付は終了しました'}<br />
              <span className="inline-block">お受け取り　12月22日（火）〜25日（金）　</span><span className="inline-block">店頭のみ</span>
            </p>
            {reservationsOpen && (
              <>
                <div className="mt-10"><ReserveButton onDark /></div>
                <p className="font-noto-sans text-xs tracking-wide text-grace-stone mt-4">{XMAS_LIMIT_NOTE}</p>
              </>
            )}
          </div>
        </section>

        {/* ─── 3品 ─── */}
        <section className="section-padding bg-grace-offwhite">
          <div className="container-content max-w-4xl mx-auto space-y-20">
            {XMAS_DETAILS.map((it) => (
              <article key={it.name} className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
                <PhotoCarousel photos={it.photos} />
                <div>
                  <h2 className="font-noto-serif text-xl md:text-2xl text-grace-brown leading-relaxed mb-4">{it.name}</h2>
                  <p className="font-noto-serif text-base text-grace-text-secondary leading-loose mb-6">{it.text}</p>
                  <ul className="border-t border-grace-line">
                    {it.sizes.map((sz) => (
                      <li key={sz.label} className="flex justify-between gap-4 py-3 border-b border-grace-line font-noto-serif text-base text-grace-text-secondary">
                        <span>{sz.label}</span>
                        <span>{sz.price}（税込）</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ─── お受け取りとご予約 ─── */}
        <section className="section-padding bg-grace-offwhite border-t border-grace-line">
          <div className="container-content max-w-2xl mx-auto">
            <h2 className="font-noto-serif text-xl text-grace-brown mb-6 pb-2 border-b border-grace-line">お受け取り</h2>
            <p className="font-noto-serif text-base text-grace-text-secondary leading-loose mb-4">
              12月22日（火）〜25日（金）の4日間、10:00〜19:00に店頭でお受け取りください。配送はしていません。場所は愛知県春日井市朝宮町1-2-6です。この期間は、クリスマスケーキのみのお受け取りです。
            </p>
            <p className="font-noto-serif text-base text-grace-text-secondary leading-loose mb-8">
              生菓子です。要冷蔵（10℃以下）で、消費期限はお受け取り当日です。
            </p>

            <h2 className="font-noto-serif text-xl text-grace-brown mb-6 pb-2 border-b border-grace-line">ご予約について</h2>
            {reservationsOpen && (
              <p className="font-noto-serif text-base text-grace-text-secondary leading-loose mb-4">
                {XMAS_LIMIT_NOTE}
              </p>
            )}
            {/* 予約サイトの特商法ページへの案内（2026-11-07）。日付・支払方法は書かない。フッターの共通リンク（/terms）は変えない */}
            <p className="font-noto-serif text-base text-grace-text-secondary leading-loose mb-8">
              お支払い・お受け取り・返品などの詳しい条件は、
              <a
                href={RESERVATION_LEGAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-grace-brown underline underline-offset-4 hover:text-grace-gold transition-colors"
              >
                ご予約サイトの「特定商取引法に基づく表記」
              </a>
              でご確認いただけます。
            </p>

            <h2 className="font-noto-serif text-xl text-grace-brown mb-6 pb-2 border-b border-grace-line">ご注意</h2>
            <p className="font-noto-serif text-base text-grace-text-secondary leading-loose mb-4">
              食品のため、ご注文確定後の、お客様のご都合によるキャンセル・受取日や内容の変更・返品・交換はお受けできません。
            </p>
            <p className="font-noto-serif text-base text-grace-text-secondary leading-loose">
              最新の情報は、公式LINEとInstagramでお知らせします。
            </p>

            {reservationsOpen && <div className="text-center mt-14"><ReserveButton /></div>}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
