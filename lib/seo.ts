import type { Metadata } from 'next'

/**
 * サイト共通のSEOメタデータ生成ヘルパー
 *
 * 【目的】
 * canonical / og:url を「サイトルート固定」ではなく、各ページが自分自身のURLを指す
 * self-canonical にする。
 *
 * 【背景】
 * Next.js App Router の metadata は親レイアウトから子ページへ「浅くマージ」される。
 * 子ページが alternates を定義しない場合、ルートレイアウトの canonical をそのまま
 * 継承してしまう。ルートレイアウトが絶対URL（サイトルート）を固定値で持っていたため、
 * alternates を自前で持たない全ページがサイトルートへ正規化されていた。
 *
 * さらに openGraph は「浅いマージ」の対象で、ページ側で openGraph を定義すると
 * 親の siteName / images / type は引き継がれずに消える。各ページで og を手書きすると
 * その欠落を全ページ分だけ再生産することになるため、このヘルパーに集約する。
 */

/**
 * 正規ホスト。
 * 非www（https://grace-patisserie.jp）は Vercel 側の設定で www へ 307 リダイレクト
 * されるため、canonical には必ず www 付きを使う。
 * ホストを変更する場合はこの定数だけを直せばよい（各ページは相対パスで指定するため）。
 */
export const SITE_URL = 'https://www.grace-patisserie.jp'

/** og:site_name に出す表記 */
export const SITE_NAME = 'Grace PÂTISSERIE'

/** OGP画像の既定値（ページ固有の画像がない場合に使う） */
export const DEFAULT_OG_IMAGE = '/logo-horizontal.png'

/**
 * 共有時の写真（1200×630）。public/og/ に自店撮影の写真から切り出して置く。
 * 切り出しの元写真と範囲は PR 説明に記載。回転はしていない。
 */
export const OG_IMAGES = {
  home: '/og/home.jpg',
  christmas: '/og/christmas.jpg',
  sweets: '/og/sweets.jpg',
  gift: '/og/gift.jpg',
} as const

/**
 * タイトル末尾の屋号。Googleビジネスプロフィールの店名「Grace PÂTISSERIE グレイス」にそろえる。
 * 下層ページのタイトルは pageTitle() 経由で「◯◯ | Grace PÂTISSERIE グレイス」の形にする。
 * 例外：/christmas と /recruit は「◯◯｜春日井 Grace PÂTISSERIE グレイス」（地名を入れるため）。
 */
export const TITLE_SUFFIX = 'Grace PÂTISSERIE グレイス'

/** 下層ページのタイトルを組み立てる（例: pageTitle('店舗案内') → '店舗案内 | Grace PÂTISSERIE グレイス'） */
export function pageTitle(label: string): string {
  return `${label} | ${TITLE_SUFFIX}`
}

/** トップページのタイトル（屋号を先頭にして、何屋かを後ろに添える） */
export const HOME_TITLE = 'Grace PÂTISSERIE グレイス｜春日井のケーキ・洋菓子店'

type BuildPageMetadataInput = {
  /**
   * 自ページのパス。先頭スラッシュ付きで渡す（例: '/concept', '/journal/my-slug'）。
   * metadataBase（= SITE_URL）を基準に絶対URLへ解決される。
   */
  path: string
  title: string
  description: string
  /** ページ固有のOGP画像URL。省略時は DEFAULT_OG_IMAGE を使う */
  images?: string[]
}

/**
 * ページ単位の Metadata を組み立てる。
 * canonical・og:url を必ず自ページのパスに向けたうえで、
 * openGraph の置換によって欠落しがちな siteName / images / type を補う。
 */
export function buildPageMetadata({
  path,
  title,
  description,
  images,
}: BuildPageMetadataInput): Metadata {
  const imageUrls = images && images.length > 0 ? images : [DEFAULT_OG_IMAGE]

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: path,
      siteName: SITE_NAME,
      images: imageUrls.map((url) => ({ url })),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrls,
    },
  }
}
