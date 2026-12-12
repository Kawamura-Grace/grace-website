// Journal一覧ページ — カテゴリフィルタはsearchParams
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Tag } from '@/components/ui/Tag'
import { getJournalPosts } from '@/lib/notion/journal'
import { formatDate } from '@/lib/utils/date'
import type { JournalCategory } from '@/lib/notion/types'
import { buildPageMetadata, pageTitle } from '@/lib/seo'

// ISR: 1時間ごとに再検証
export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  path: '/journal',
  title: pageTitle('Journal 素材と季節の読みもの'),
  description: 'Grace PÂTISSERIEのジャーナル。素材・季節・製造の話など、お菓子にまつわる物語。',
})

// カテゴリ定義: 初期記事は英語カテゴリ（Story/Craft/Gift）
const CATEGORIES: { label: string; value: JournalCategory | 'all' }[] = [
  { label: 'すべて',  value: 'all' },
  { label: 'Story',  value: 'Story' },
  { label: 'Craft',  value: 'Craft' },
  { label: 'Gift',   value: 'Gift' },
]

interface PageProps {
  searchParams: { category?: string }
}

export default async function JournalPage({ searchParams }: PageProps) {
  const allPosts = await getJournalPosts().catch(() => [])

  const activeCategory = searchParams.category as JournalCategory | 'all' | undefined
  const posts = (!activeCategory || activeCategory === 'all')
    ? allPosts
    : allPosts.filter(p => p.category === activeCategory)

  return (
    <>
      <Header />
      <main>
        {/* ─── ページヘッダー ─── */}
        <section className="relative overflow-hidden bg-grace-bg-dark flex items-center justify-center" style={{ minHeight: '480px' }}>
          {/* 背景写真: バニラビーンズを木皿ごと引きで（10/13 自店撮影 IMG_6047）。
              撮ったときの向き（EXIF補正後の正立）のまま使う。回して作らない。
              PCは4:3で切り出し（さやと木皿が収まる範囲）、スマホは縦長 */}
          <Image
            src="/photos/own_vanilla_pods_wide.jpg"
            alt=""
            fill
            className="hidden md:block object-cover object-[50%_55%] opacity-25"
            sizes="100vw"
            aria-hidden="true"
            priority
          />
          <Image
            src="/photos/own_vanilla_pods_tall.jpg"
            alt=""
            fill
            className="md:hidden object-cover opacity-25"
            sizes="100vw"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-grace-bg-dark/72" aria-hidden="true" />
          <div className="relative z-10 container-content text-center py-24">
            <p className="font-noto-sans text-[10px] tracking-widest text-grace-gold mb-6">STORIES</p>
            <h1 className="font-cormorant italic text-5xl md:text-7xl text-grace-offwhite leading-none mb-8">
              Journal
            </h1>
            <div className="w-8 h-px bg-grace-gold mx-auto mb-8" />
            <p className="font-noto-serif text-lg text-grace-stone leading-loose max-w-md mx-auto">
              素材のこと、季節のこと、つくり手のこと。<br />
              お菓子の向こう側にある、小さな物語。
            </p>
          </div>
        </section>

        {/* ─── カテゴリタブ ─── */}
        <section className="bg-grace-offwhite border-b border-grace-line sticky top-16 z-20">
          <div className="container-content">
            <nav aria-label="ジャーナルカテゴリ" className="flex gap-0 overflow-x-auto">
              {CATEGORIES.map(({ label, value }) => {
                const isActive = (!activeCategory && value === 'all') || activeCategory === value
                return (
                  <Link
                    key={value}
                    href={value === 'all' ? '/journal' : `/journal?category=${encodeURIComponent(value)}`}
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

        {/* ─── 記事グリッド ─── */}
        <section className="section-padding bg-grace-offwhite">
          <div className="container-content">
            {posts.length === 0 ? (
              <div className="text-center py-24">
                <p className="font-noto-serif text-lg text-grace-text-tertiary mb-2">
                  {(!activeCategory || activeCategory === 'all')
                    ? 'ジャーナルは準備中です。'
                    : 'このカテゴリの記事はまだありません。'}
                </p>
                {(!activeCategory || activeCategory === 'all') && (
                  <p className="font-noto-serif text-base text-grace-text-tertiary mb-10">
                    素材・季節・製造の話を、開業前から少しずつお届けします。
                  </p>
                )}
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/journal/${post.slug}`}
                    className="group block"
                    aria-label={post.title}
                  >
                    {/* アイキャッチ */}
                    <div className="relative aspect-video bg-grace-cream overflow-hidden mb-4">
                      {post.eyecatch ? (
                        <Image
                          src={post.eyecatch}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-noto-sans text-[10px] tracking-widest text-grace-text-tertiary">PHOTO</span>
                        </div>
                      )}
                    </div>

                    {/* 記事情報 */}
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Tag variant="stone">{post.category}</Tag>
                        <time
                          dateTime={post.publishedAt}
                          className="font-noto-sans text-[10px] tracking-wide text-grace-text-tertiary"
                        >
                          {formatDate(post.publishedAt)}
                        </time>
                      </div>
                      <h2 className="font-noto-serif text-lg text-grace-brown leading-relaxed mb-2 group-hover:text-grace-text-secondary transition-colors">
                        {post.title}
                      </h2>
                      {post.summary && (
                        <p className="font-noto-serif text-base text-grace-text-tertiary leading-relaxed line-clamp-2">
                          {post.summary}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
