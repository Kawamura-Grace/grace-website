// スイーツ一覧ページ — カテゴリはsearchParamsで切替（サーバーコンポーネント）
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Tag } from '@/components/ui/Tag'
import { getProducts } from '@/lib/notion/products'
import type { ProductCategory } from '@/lib/notion/types'
import { buildPageMetadata, pageTitle, OG_IMAGES } from '@/lib/seo'
import { WHOLE_CAKES } from '@/lib/wholecakes'
import { RESERVATION_ENTRY_URL, RESERVATION_LABEL } from '@/lib/reservation'
import { SHOW_PRODUCT_DETAIL } from '@/lib/features'
import { ONLINE_SHOP_LABEL, ONLINE_SHOP_URL } from '@/lib/onlineShop'

// ビルド時のNotionタイムアウト防止: 静的生成を無効化しリクエスト時にデータ取得する
export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  path: '/sweets',
  title: pageTitle('スイーツ・ケーキ・焼き菓子'),
  description: 'Grace PÂTISSERIEのスイーツ一覧。プチガトー・チーズケーキ・焼き菓子・ホール・カヌレ。',
  images: [OG_IMAGES.sweets],
})

// カテゴリタブの定義
const CATEGORIES: { label: string; value: ProductCategory | 'all' }[] = [
  { label: 'すべて',       value: 'all' },
  { label: 'プチガトー',   value: 'プチガトー' },
  { label: 'チーズケーキ', value: 'チーズケーキ' },
  { label: '焼き菓子',     value: '焼き菓子' },
  { label: 'ホール',       value: 'ホール' },
  { label: 'カヌレ',       value: 'カヌレ' },
]

// シーズンバッジのスタイル
function SeasonBadge({ season }: { season?: string }) {
  if (!season || season === '通年') return null
  const variants: Record<string, 'wasabi' | 'gold' | 'stone'> = {
    '春': 'wasabi',
    '夏': 'wasabi',
    '秋': 'gold',
    '冬': 'stone',
  }
  return <Tag variant={variants[season] ?? 'stone'}>{season}</Tag>
}

// 商品カードの外枠：詳しいページを閉じている間はリンクなしの枠、開いたらリンク
// （在庫バッジ・価格は出さない。在庫連携は詳しいページを開くときに改めて決める）
function ProductCardShell({ slug, name, children }: { slug: string; name: string; children: React.ReactNode }) {
  if (!SHOW_PRODUCT_DETAIL) {
    return <div className="block" aria-label={name}>{children}</div>
  }
  return <Link href={`/sweets/${slug}`} className="group block" aria-label={name}>{children}</Link>
}

interface PageProps {
  searchParams: { category?: string }
}

export default async function SweetsPage({ searchParams }: PageProps) {
  // 全商品取得（失敗時は空配列）
  const allProducts = await getProducts().catch(() => [])

  // カテゴリフィルタリング
  const activeCategory = searchParams.category as ProductCategory | 'all' | undefined
  const products = (!activeCategory || activeCategory === 'all')
    ? allProducts
    : allProducts.filter(p => p.category === activeCategory)

  // 商品のあるカテゴリだけタブに出す（空のタブを作らない）
  const visibleCategories = CATEGORIES.filter(
    c => c.value === 'all' || allProducts.some(p => p.category === c.value),
  )

  return (
    <>
      <Header />
      <main>
        {/* ─── ページヘッダー ─── */}
        <section className="relative overflow-hidden bg-grace-bg-dark flex items-center justify-center" style={{ minHeight: '480px' }}>
          {/* 背景写真: ガトーショコラ（自店撮影） */}
          <Image
            src="/photos/gateau_chocolat_petit.jpg"
            alt=""
            fill
            className="object-cover opacity-25"
            sizes="100vw"
            aria-hidden="true"
            priority
          />
          <div className="absolute inset-0 bg-grace-bg-dark/72" aria-hidden="true" />
          <div className="relative z-10 container-content text-center py-24">
            <p className="font-noto-sans text-[10px] tracking-widest text-grace-gold mb-6">OUR PRODUCTS</p>
            <h1 className="font-cormorant italic text-5xl md:text-7xl text-grace-offwhite leading-none mb-8">
              Sweets
              <span className="sr-only"> スイーツ・ケーキ・焼き菓子</span>
            </h1>
            <div className="w-8 h-px bg-grace-gold mx-auto mb-8" />
            <p className="font-noto-serif text-lg text-grace-stone leading-loose max-w-md mx-auto">
              季節と素材が主役。<br />
              手仕事でしか生まれない、一皿のお菓子。
            </p>
          </div>
        </section>

        {/* ─── カテゴリタブ ─── */}
        <section className="bg-grace-offwhite border-b border-grace-line sticky top-16 z-20">
          <div className="container-content">
            <nav aria-label="商品カテゴリ" className="flex gap-0 overflow-x-auto scrollbar-hide">
              {visibleCategories.map(({ label, value }) => {
                const isActive = (!activeCategory && value === 'all') || activeCategory === value
                return (
                  <Link
                    key={value}
                    href={value === 'all' ? '/sweets' : `/sweets?category=${encodeURIComponent(value)}`}
                    className={`
                      flex-shrink-0 px-4 md:px-6 py-4 font-noto-sans text-[10px] tracking-widest transition-colors border-b-2
                      ${isActive
                        ? 'text-grace-brown border-grace-brown'
                        : 'text-grace-text-tertiary border-transparent hover:text-grace-text-secondary'}
                    `}
                  >
                    {label}
                  </Link>
                )
              })}
            </nav>
          </div>
        </section>

        {/* ─── 商品グリッド ─── */}
        <section className="section-padding bg-grace-offwhite">
          <div className="container-content">
            {products.length === 0 ? (
              // 空ステート（開業前）
              <div className="text-center py-24">
                <p className="font-noto-serif text-lg text-grace-text-tertiary mb-2">
                  商品ページは準備中です。
                </p>
                <p className="font-noto-serif text-base text-grace-text-tertiary mb-10">
                  Instagramで開業前の最新情報をお届けしています。
                </p>
                <a
                  href="https://www.instagram.com/patisserie_grace_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-noto-sans text-[10px] tracking-widest text-grace-text-secondary border border-grace-line px-8 py-3 hover:border-grace-brown hover:text-grace-brown transition-colors"
                >
                  @patisserie_grace_ →
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
                {products.map((product) => (
                  <ProductCardShell key={product.id} slug={product.slug} name={product.name}>
                    {/* 商品画像 */}
                    <div className="relative aspect-square bg-grace-cream overflow-hidden mb-3">
                      {product.mainImage ? (
                        <Image
                          src={product.mainImage}
                          alt={product.name}
                          fill
                          className={`object-cover ${SHOW_PRODUCT_DETAIL ? 'group-hover:scale-105 transition-transform duration-500' : ''}`}
                          sizes="(max-width: 768px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-noto-sans text-[10px] tracking-widest text-grace-text-tertiary">PHOTO</span>
                        </div>
                      )}
                      {/* シーズンバッジ */}
                      {product.season && product.season !== '通年' && (
                        <div className="absolute top-2 left-2">
                          <SeasonBadge season={product.season} />
                        </div>
                      )}
                    </div>

                    {/* 商品情報 */}
                    <div>
                      <p className="font-noto-sans text-[10px] tracking-widest text-grace-text-tertiary mb-1 flex items-center gap-2">
                        {product.category}
                      </p>
                      <h2 className={`font-noto-serif text-base md:text-lg text-grace-brown mb-1 ${SHOW_PRODUCT_DETAIL ? 'group-hover:text-grace-text-secondary transition-colors' : ''}`}>
                        {product.name}
                      </h2>
                      <p className="font-noto-sans text-xs text-grace-text-secondary">
                        {product.size && (
                          <span className="text-grace-text-tertiary ml-1">({product.size})</span>
                        )}
                      </p>
                    </div>
                  </ProductCardShell>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ─── オンラインショップ ─── */}
        <section className="py-12 bg-grace-cream border-t border-grace-line">
          <div className="container-content text-center">
            <h2 className="font-noto-sans text-[10px] tracking-widest text-grace-gold mb-4">ONLINE SHOP</h2>
            <p className="font-noto-serif text-lg text-grace-text-secondary mb-6">
              焼き菓子をご自宅へお届けします。
            </p>
            <a
              href={ONLINE_SHOP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block font-noto-sans text-[10px] tracking-widest text-grace-offwhite bg-grace-brown px-8 py-3 hover:bg-grace-text-secondary transition-colors"
            >
              {ONLINE_SHOP_LABEL} →
            </a>
          </div>
        </section>

        {/* ─── ホールケーキ（ご予約）：5品。各カードから予約サイトへ ─── */}
        <section id="whole-cake" className="section-padding bg-grace-offwhite border-t border-grace-line">
          <div className="container-content">
            <div className="text-center mb-12">
              <p className="font-noto-sans text-[10px] tracking-widest text-grace-gold mb-4">WHOLE CAKE</p>
              <h2 className="font-noto-serif text-2xl md:text-3xl text-grace-brown mb-4">ホールケーキ</h2>
              <p className="font-noto-serif text-base text-grace-text-secondary leading-loose">
                ホールケーキは、ご予約サイトで承ります。<br />
                サイズやお値段は、ご予約サイトでご確認ください。
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
              {WHOLE_CAKES.map((cake) => (
                <a
                  key={cake.id}
                  href={RESERVATION_ENTRY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div className="relative aspect-[3/4] bg-grace-cream overflow-hidden mb-3">
                    <Image
                      src={cake.image}
                      alt={`${cake.name}の写真`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 50vw, 33vw"
                    />
                  </div>
                  <h3 className="font-noto-serif text-base md:text-lg text-grace-brown mb-1">{cake.name}</h3>
                  <p className="font-noto-sans text-xs text-grace-text-secondary leading-relaxed mb-2">{cake.description}</p>
                  <p className="font-noto-sans text-[10px] tracking-widest text-grace-text-tertiary group-hover:text-grace-brown transition-colors">
                    ご予約へ →
                  </p>
                </a>
              ))}
            </div>
            <div className="text-center mt-12">
              <a
                href={RESERVATION_ENTRY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-noto-sans text-[10px] tracking-widest text-grace-text-secondary border border-grace-line px-8 py-3 hover:border-grace-brown hover:text-grace-brown transition-colors"
              >
                {RESERVATION_LABEL} →
              </a>
            </div>
          </div>
        </section>

        {/* ─── ギフトCTA ─── */}
        <section className="section-padding bg-grace-cream">
          <div className="container-content text-center">
            <p className="font-noto-sans text-[10px] tracking-widest text-grace-gold mb-4">GIFT</p>
            <p className="font-noto-serif text-lg text-grace-text-secondary mb-6">
              贈り物にお使いの方は、ギフトページもご覧ください。
            </p>
            <a
              href="/gift"
              className="inline-block font-noto-sans text-[10px] tracking-widest text-grace-offwhite bg-grace-brown px-8 py-3 hover:bg-grace-text-secondary transition-colors"
            >
              GIFT PAGE →
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
