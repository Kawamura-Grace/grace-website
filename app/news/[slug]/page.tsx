// News詳細ページ — Notionブロックシンプルレンダリング
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Tag } from '@/components/ui/Tag'
import { getNewsBySlug, getNewsBlocks } from '@/lib/notion/news'
import { formatDateJa } from '@/lib/utils/date'
import { buildPageMetadata, pageTitle } from '@/lib/seo'
import type { BlockObjectResponse, PartialBlockObjectResponse } from '@notionhq/client/build/src/api-endpoints'
import type { NewsCategory } from '@/lib/notion/types'

// ビルド時のNotionタイムアウト防止: 静的生成を無効化しリクエスト時にデータ取得する
export const dynamic = 'force-dynamic'

interface PageProps {
  params: { slug: string }
}

// カテゴリのバッジスタイル
const CATEGORY_VARIANTS: Record<NewsCategory, 'wasabi' | 'gold' | 'stone'> = {
  'お知らせ':   'stone',
  '催事':       'gold',
  'メディア掲載': 'wasabi',
  '臨時休業':   'stone',
}

// ─── 本文の最初の段落から description 用の文を作る ───
// 最初の空でない paragraph の文字を連結し、110字までに収める
function newsLeadText(blocks: Array<{ type?: string } & Record<string, any>>): string {
  for (const block of blocks) {
    if (block.type !== 'paragraph') continue
    const rich: Array<{ plain_text: string }> = block.paragraph?.rich_text ?? []
    const text = rich.map(t => t.plain_text).join('').replace(/\s+/g, ' ').trim()
    if (!text) continue
    // 絵文字などの途中で切れないよう、文字単位に分けてから切る
    const chars = Array.from(text)
    return chars.length > 110 ? `${chars.slice(0, 109).join('')}…` : text
  }
  return ''
}

// ─── メタデータ ───
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getNewsBySlug(params.slug).catch(() => null)
  if (!post) return { title: pageTitle('お知らせが見つかりません') }
  // canonical / og:url は記事ごとに自ページのURLを指す
  // description は記事本文の最初の段落から作る（本文が取れないときは定型文）
  const blocks = await getNewsBlocks(post.id).catch(() => [])
  const lead = newsLeadText(blocks)
  return buildPageMetadata({
    path: `/news/${params.slug}`,
    title: pageTitle(post.title),
    description: lead || `Grace PÂTISSERIEのお知らせ: ${post.title}`,
  })
}

// ─── 型ガード ───
function isBlockResponse(block: BlockObjectResponse | PartialBlockObjectResponse): block is BlockObjectResponse {
  return 'type' in block
}

// ─── Notionブロック → JSX ───
function renderBlock(block: BlockObjectResponse, index: number): React.ReactNode {
  function getRichText(richTexts: Array<{ plain_text: string }>): string {
    return richTexts.map(t => t.plain_text).join('')
  }

  // リンク付きの文字はクリックできるようにする。長いURLが画面からはみ出さないよう折り返す
  function renderRichText(richTexts: Array<{ plain_text: string; href?: string | null }>): React.ReactNode {
    return richTexts.map((t, i) =>
      t.href && /^https?:\/\//.test(t.href) ? (
        <a
          key={i}
          href={t.href}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 break-all hover:text-grace-brown transition-colors"
        >
          {t.plain_text}
        </a>
      ) : (
        <span key={i}>{t.plain_text}</span>
      )
    )
  }

  switch (block.type) {
    case 'paragraph': {
      const rich = (block as any).paragraph?.rich_text ?? []
      const text = getRichText(rich)
      if (!text) return <div key={index} className="h-4" />
      return (
        <p key={index} className="font-noto-serif text-lg text-grace-text-secondary leading-loose mb-4 break-words">
          {renderRichText(rich)}
        </p>
      )
    }

    case 'heading_1': {
      return (
        <h2 key={index} className="font-noto-serif text-xl text-grace-brown mt-10 mb-4 pb-2 border-b border-grace-line">
          {getRichText((block as any).heading_1?.rich_text ?? [])}
        </h2>
      )
    }

    case 'heading_2': {
      return (
        <h3 key={index} className="font-noto-serif text-lg text-grace-brown mt-8 mb-3">
          {getRichText((block as any).heading_2?.rich_text ?? [])}
        </h3>
      )
    }

    case 'heading_3': {
      return (
        <h4 key={index} className="font-noto-serif text-lg text-grace-brown mt-6 mb-2">
          {getRichText((block as any).heading_3?.rich_text ?? [])}
        </h4>
      )
    }

    case 'bulleted_list_item': {
      const rich = (block as any).bulleted_list_item?.rich_text ?? []
      return (
        <li key={index} className="font-noto-serif text-lg text-grace-text-secondary leading-loose pl-2 break-words">
          {renderRichText(rich)}
        </li>
      )
    }

    case 'numbered_list_item': {
      const rich = (block as any).numbered_list_item?.rich_text ?? []
      return (
        <li key={index} className="font-noto-serif text-lg text-grace-text-secondary leading-loose pl-2 break-words">
          {renderRichText(rich)}
        </li>
      )
    }

    case 'quote': {
      const text = getRichText((block as any).quote?.rich_text ?? [])
      return (
        <blockquote key={index} className="border-l-2 border-grace-gold pl-6 my-6">
          <p className="font-noto-serif text-lg text-grace-text-secondary leading-loose italic">{text}</p>
        </blockquote>
      )
    }

    case 'divider':
      return <hr key={index} className="border-grace-line my-8" />

    case 'image': {
      const image = (block as any).image
      const src = image?.file?.url ?? image?.external?.url ?? ''
      const caption = image?.caption?.[0]?.plain_text ?? ''
      if (!src) return null
      return (
        <figure key={index} className="my-8">
          <div className="relative aspect-video bg-grace-cream overflow-hidden">
            <Image
              src={src}
              alt={caption || 'ニュース画像'}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 672px"
            />
          </div>
          {caption && (
            <figcaption className="font-noto-sans text-[10px] tracking-wide text-grace-text-tertiary mt-2 text-center">
              {caption}
            </figcaption>
          )}
        </figure>
      )
    }

    default:
      return null
  }
}

// ─── リストをul/olでラップ ───
function groupBlocks(blocks: BlockObjectResponse[]): React.ReactNode[] {
  const result: React.ReactNode[] = []
  let bulletItems: React.ReactNode[] = []
  let numberedItems: React.ReactNode[] = []

  blocks.forEach((block, index) => {
    if (block.type === 'bulleted_list_item') {
      bulletItems.push(renderBlock(block, index))
      return
    }
    if (bulletItems.length) {
      result.push(<ul key={`ul-${index}`} className="list-disc list-outside ml-5 mb-4 space-y-1">{bulletItems}</ul>)
      bulletItems = []
    }
    if (block.type === 'numbered_list_item') {
      numberedItems.push(renderBlock(block, index))
      return
    }
    if (numberedItems.length) {
      result.push(<ol key={`ol-${index}`} className="list-decimal list-outside ml-5 mb-4 space-y-1">{numberedItems}</ol>)
      numberedItems = []
    }
    const rendered = renderBlock(block, index)
    if (rendered) result.push(rendered)
  })

  if (bulletItems.length) result.push(<ul key="ul-last" className="list-disc list-outside ml-5 mb-4 space-y-1">{bulletItems}</ul>)
  if (numberedItems.length) result.push(<ol key="ol-last" className="list-decimal list-outside ml-5 mb-4 space-y-1">{numberedItems}</ol>)

  return result
}

export default async function NewsDetailPage({ params }: PageProps) {
  const post = await getNewsBySlug(params.slug).catch(() => null)
  if (!post) notFound()

  // コードに本文を持つお知らせは Notion を読まない
  const rawBlocks = post.body ? [] : await getNewsBlocks(post.id).catch(() => [])
  const blocks = rawBlocks.filter(isBlockResponse) as BlockObjectResponse[]

  return (
    <>
      <Header />
      <main>
        {/* ─── パンくず ─── */}
        <div className="bg-grace-offwhite border-b border-grace-line">
          <div className="container-content py-3">
            <nav aria-label="パンくず" className="flex items-center gap-2 font-noto-sans text-[10px] tracking-wide text-grace-text-tertiary">
              <Link href="/" className="hover:text-grace-brown transition-colors">HOME</Link>
              <span>/</span>
              <Link href="/news" className="hover:text-grace-brown transition-colors">NEWS</Link>
              <span>/</span>
              <span className="text-grace-text-secondary line-clamp-1">{post.title}</span>
            </nav>
          </div>
        </div>

        {/* ─── 記事ヘッダー ─── */}
        <section className="section-padding bg-grace-offwhite">
          <div className="container-content">
            <div className="max-w-article mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <Tag variant={CATEGORY_VARIANTS[post.category]}>{post.category}</Tag>
                <time
                  dateTime={post.publishedAt}
                  className="font-noto-sans text-[10px] tracking-wide text-grace-text-tertiary"
                >
                  {formatDateJa(post.publishedAt)}
                </time>
              </div>
              <h1 className="font-noto-serif text-2xl md:text-3xl text-grace-brown leading-tight">
                {post.title}
              </h1>
            </div>
          </div>
        </section>

        {/* ─── 記事本文 ─── */}
        <section className="pb-16 md:pb-24 bg-grace-offwhite">
          <div className="container-content">
            <article className="max-w-article mx-auto">
              {post.body ? (
                // 空行で段落に分け、段落内の改行はそのまま表示する
                post.body.split('\n\n').map((paragraph, i) => (
                  <p key={i} className="font-noto-serif text-lg text-grace-text-secondary leading-loose mb-6 whitespace-pre-line break-words">
                    {paragraph}
                  </p>
                ))
              ) : blocks.length > 0 ? (
                groupBlocks(blocks)
              ) : (
                <p className="font-noto-serif text-lg text-grace-text-tertiary text-center py-12">
                  詳細情報は準備中です。
                </p>
              )}
            </article>
          </div>
        </section>

        {/* ─── 一覧に戻る ─── */}
        <section className="py-12 bg-grace-offwhite border-t border-grace-line">
          <div className="container-content text-center">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 font-noto-sans text-[10px] tracking-widest text-grace-text-secondary hover:text-grace-brown transition-colors"
            >
              ← BACK TO NEWS
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
