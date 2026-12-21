'use client'

import { useEffect, useState } from 'react'
import { useXmasReservationOpen } from '@/lib/hooks/useXmasReservationOpen'
import Image from 'next/image'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SHOW_HALLCAKE_RESERVE, RESERVATION_ENTRY_URL, RESERVATION_LABEL } from '@/lib/reservation'
import { ONLINE_SHOP_URL, ONLINE_SHOP_LABEL } from '@/lib/onlineShop'
import { ChristmasBanner } from '@/components/home/ChristmasBanner'
import { getSpecialStatus, type SpecialStatus } from '@/lib/specialHours'
import { isRegularOpen, type RegularHours } from '@/lib/businessHours'
import { useBusinessHours } from '@/components/BusinessHoursProvider'
import { YEAR_END_NEWS, YEAR_END_NOTICE_LAST_DAY } from '@/lib/yearEndNews'
import { usePhase, type Phase } from '@/lib/hooks/usePhase'

// Journal記事の型（APIレスポンス用）
type JournalItem = { id: string; slug: string; category: string; title: string }

export const dynamic = 'force-dynamic'

// グランドオープン後は true（ステータスバー・時間帯バッジが表示される）。2026-10-15 開業切替
const STORE_OPEN = true

// ============ フェーズ別メッセージ ============
function buildPhases({ openLabel, closeLabel }: RegularHours) {
  return {
    morning: { t: 'MORNING', msg: `本日も${openLabel}から営業しています。` },
    day:     { t: 'MIDDAY',  msg: `本日の営業は${closeLabel}までです。` },
    dusk:    { t: 'EVENING', msg: `日が傾いてきました。本日の営業は${closeLabel}までです。` },
    night:   { t: 'CLOSED',  msg: `本日は閉店いたしました。また明日、${openLabel}にお会いしましょう。` },
  } as const
}

// ============ ショーケースデータ ============
const ITEMS = ['チーズケーキ', 'ショートケーキ', '季節のタルト', 'シュークリーム', 'マドレーヌ']
// 自店撮影の写真がある商品のみ設定する。undefined の商品は写真ブロックを出さない
// （他店・ストック写真は使わない。正式な撮影素材の受領後に差し替える・2026-10-09方針）
const IMGS: (string | undefined)[] = [
  '/photos/own_cheesecake6.jpg',
  '/photos/own_shortcake_hiki.jpg',
  undefined, // 季節のタルト
  '/photos/own_choux.jpg', // シュークリーム（自店撮影。フィナンシェは焼き菓子の章で使用）
  undefined, // マドレーヌ（単品写真の撮影待ち。箱写真は両方入りのため使わない）
]
// 表示フラグ：写真が入るまで非表示にしている（2026-10-13河村決裁）。
// 季節のタルト・マドレーヌの単品写真が撮影できたら IMGS に写真を設定し、下を true に戻す。
// SHOW_SEASONAL_TART：トップの「季節のタルト」の章を出すか（false の間は章を丸ごと隠し、後ろの章の左右を入れ替えて交互の並びを保つ）
// SHOW_ITEMS_WITHOUT_PHOTO：ショーケースで写真のない商品（文字だけの行）を出すか
const SHOW_SEASONAL_TART = false
const SHOW_ITEMS_WITHOUT_PHOTO = false
// ショーケースに実際に出す商品の番号（ITEMS・IMGS の添字）
const VISIBLE_ITEM_INDEXES = [...ITEMS.keys()].filter(i => SHOW_ITEMS_WITHOUT_PHOTO || !!IMGS[i])

// ショーケースの在庫バッジ表示状態
// 'in_stock'/'sold_out' はSquare在庫連携の実データ、'closed' は営業時間外（在庫と無関係の事実）。
// 個数までの表示（近リアルタイム在庫数）はPhase 2判断のため、開業時は二値表示のみ
// （設計正本: Grace_顧客窓口設計_#8_W3詳細設計_v1.md §6）
type ShowcaseLabel = 'in_stock' | 'sold_out' | 'closed'

const SHOWCASE_LABEL_TEXT: Record<ShowcaseLabel, string> = {
  in_stock: '在庫あり',
  sold_out: '完売',
  closed:   '本日終了',
}

// ============ バッジスタイル ============
// 二値表示のみのためバッジの見た目は状態によらず統一（旧デザインの「在庫あり」表示と同じ配色）
const BADGE_BORDER = 'color-mix(in srgb, var(--ink) 25%, var(--bg))'
const BADGE_COLOR = 'color-mix(in srgb, var(--ink) 65%, var(--bg))'

// ============ 開業日（日本時間で判定） ============
const OPENING_DAY = '2026-10-15'
function jstDateString(): string {
  // en-CA は YYYY-MM-DD 形式。端末のタイムゾーンに関わらず日本時間の日付にする
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date())
}

// ============ IntersectionObserver で .rise に .in を付与 ============
function RiseObserver() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('.rise')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return null
}

// ============ ボタニカルSVG定義（非表示） ============
function BotanicalDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <g id="m-vanilla" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength={1} d="M8 40 C 14 20, 26 10, 40 8 C 30 14, 22 26, 18 40" />
          <path pathLength={1} d="M30 33 c 2 -3 5 -4 8 -3 c -1 3 -4 5 -8 3 z" />
        </g>
        <g id="m-citrus" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
          <circle pathLength={1} cx="24" cy="24" r="15" />
          <line pathLength={1} x1="24" y1="9.5" x2="24" y2="38.5" />
          <line pathLength={1} x1="9.5" y1="24" x2="38.5" y2="24" />
          <line pathLength={1} x1="14" y1="14" x2="34" y2="34" />
          <line pathLength={1} x1="34" y1="14" x2="14" y2="34" />
        </g>
        <g id="m-herb" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength={1} d="M24 42 C 24 30, 24 18, 24 8" />
          <path pathLength={1} d="M24 34 c -5 -1 -9 -5 -9 -10 c 5 1 9 5 9 10 z" />
          <path pathLength={1} d="M24 26 c 5 -1 9 -5 9 -10 c -5 1 -9 5 -9 10 z" />
          <path pathLength={1} d="M24 18 c -4 -1 -7 -4 -7 -8 c 4 1 7 4 7 8 z" />
        </g>
        <g id="m-butter" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength={1} d="M10 32 h 28 v 8 h -28 z" />
          <path pathLength={1} d="M14 32 c 0 -8 4 -14 10 -16 c 6 2 10 8 10 16" />
          <path pathLength={1} d="M24 10 c 1.5 2.5 1.5 4.5 0 6 c -1.5 -1.5 -1.5 -3.5 0 -6 z" />
        </g>
        <g id="m-fruit" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <circle pathLength={1} cx="22" cy="28" r="11" />
          <path pathLength={1} d="M22 17 c 0 -4 2 -7 6 -8" />
          <path pathLength={1} d="M22 14 c 4 -3 8 -3 11 0 c -3 3 -7 3 -11 0 z" />
        </g>
        <g id="m-milk" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength={1} d="M17 12 h 14 l 3 8 v 20 h -20 v -20 z" />
          <path pathLength={1} d="M14 26 c 4 -3 8 3 12 0 c 3 -2 5 -1 8 1" />
        </g>
      </defs>
    </svg>
  )
}

// ============ ラベル ============
function Label({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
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
        justifyContent: center ? 'center' : undefined,
        gap: '16px',
      }}
    >
      <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />
      {children}
      {center && <span style={{ width: '42px', height: '1px', background: '#B8956A', flexShrink: 0, display: 'inline-block' }} />}
    </p>
  )
}

// ============ CTAボタン ============
function Btn({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '14px',
        fontFamily: "var(--font-cormorant), Georgia, serif",
        fontStyle: 'italic',
        fontWeight: 300,
        fontSize: '14px',
        letterSpacing: '0.3em',
        color: 'inherit',
        borderBottom: '1px solid #B8956A',
        padding: '0 4px 8px',
        transition: 'opacity .3s, gap .3s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.55'; e.currentTarget.style.gap = '20px' }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.gap = '14px' }}
    >
      {children}
      <span style={{ fontStyle: 'normal' }}>→</span>
    </a>
  )
}

// ============ 写真プレースホルダー ============
function Ph({
  src,
  alt,
  aspectRatio = '4/5',
  isBand = false,
  style: extraStyle,
}: {
  src?: string
  alt?: string
  aspectRatio?: string
  isBand?: boolean
  style?: React.CSSProperties
}) {
  const [failed, setFailed] = useState(false)
  const bg = isBand
    ? 'linear-gradient(150deg, #46392f, #372d26 55%, #2C2421)'
    : 'linear-gradient(150deg, color-mix(in srgb, var(--ink) 10%, var(--bg)), color-mix(in srgb, var(--ink) 20%, var(--bg)))'
  const textColor = isBand ? 'rgba(247,243,239,.22)' : 'color-mix(in srgb, var(--ink) 32%, var(--bg))'
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: bg,
        aspectRatio,
        width: '100%',
        ...extraStyle,
      }}
    >
      {/* フォールバックテキスト */}
      {(!src || failed) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "var(--font-cormorant), Georgia, serif",
            fontStyle: 'italic',
            letterSpacing: '0.5em',
            fontSize: '11px',
            color: textColor,
            textIndent: '0.5em',
          }}
        >
          PHOTO
        </div>
      )}
      {src && !failed && (
        <>
          <Image
            src={src}
            alt={alt ?? ''}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
            style={{ objectFit: 'cover', zIndex: 1, filter: 'saturate(.95) contrast(.99)', transition: 'transform 6s ease' }}
            onError={() => setFailed(true)}
          />
        </>
      )}
    </div>
  )
}

// ============ 区切り線（ボタニカル） ============
function Sep({ motif }: { motif: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 'clamp(40px,6vw,72px) 0' }}>
      <svg className="draw rise" viewBox="0 0 48 48" width="64" height="64" style={{ color: '#B8956A', opacity: 0.9 }} aria-hidden="true">
        <use href={`#${motif}`} />
      </svg>
    </div>
  )
}

// ============ 香りタグ ============
function AromaTag({ motif, label, isFirst = false }: { motif: string; label: string; isFirst?: boolean }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', letterSpacing: '0.22em', color: 'var(--wasabi-color, #7B8B6F)' }}>
      <svg className="draw" viewBox="0 0 48 48" width="30" height="30" style={{ flexShrink: 0, color: '#B8956A' }}>
        <use href={`#${motif}`} />
      </svg>
      {isFirst && (
        <span style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontStyle: 'italic', color: '#B8956A', letterSpacing: '0.18em', marginRight: '2px' }}>
          Aroma
        </span>
      )}
      {label}
    </span>
  )
}

// ============ Shop dl行 ============
function ShopDtDd({ dt, dd }: { dt: string; dd: string }) {
  return (
    <>
      <dt style={{ color: '#B8956A', letterSpacing: '0.22em', whiteSpace: 'nowrap' }}>{dt}</dt>
      <dd>{dd}</dd>
    </>
  )
}

// ============ メインページ ============
export default function HomePage() {
  const { phase } = usePhase()
  const hours = useBusinessHours()
  const phases = buildPhases(hours)
  const xmasOpen = useXmasReservationOpen()
  // 開業当日（2026-10-15・日本時間）だけ朝の案内を差し替える。SSRとの不一致を避けるためクライアントで判定
  const [isOpeningDay, setIsOpeningDay] = useState(false)
  useEffect(() => {
    const check = () => setIsOpeningDay(jstDateString() === OPENING_DAY)
    check()
    const t = setInterval(check, 60_000)
    return () => clearInterval(t)
  }, [])
  // 特別営業日（年末年始）の状態と、年末年始のお知らせリンクの表示。日本時間でクライアント判定
  const [special, setSpecial] = useState<SpecialStatus | null>(null)
  const [showYearEndNotice, setShowYearEndNotice] = useState(true)
  useEffect(() => {
    const check = () => {
      setSpecial(getSpecialStatus())
      setShowYearEndNotice(jstDateString() <= YEAR_END_NOTICE_LAST_DAY)
    }
    check()
    const t = setInterval(check, 60_000)
    return () => clearInterval(t)
  }, [])
  const phaseData =
    special ??
    (isOpeningDay && phase === 'morning'
      ? { ...phases.morning, msg: `本日オープン。${hours.openLabel}から営業します。` }
      : phases[phase])
  const [isOpen, setIsOpen] = useState(false)
  const [journalPosts, setJournalPosts] = useState<JournalItem[]>([])
  const [inventory, setInventory] = useState<Record<string, 'in_stock' | 'sold_out'>>({})

  // 営業判定はクライアントサイドのみ
  useEffect(() => {
    setIsOpen(isRegularOpen())
    const timer = setInterval(() => setIsOpen(isRegularOpen()), 60_000)
    return () => clearInterval(timer)
  }, [])
  // 特別営業日はその日の営業時間で判定する
  const isOpenNow = special ? special.state === 'open' : isOpen

  // Journal最新3記事をAPIから取得
  useEffect(() => {
    fetch('/api/journal/latest')
      .then(r => r.json())
      .then((data: { posts: JournalItem[] }) => setJournalPosts(data.posts ?? []))
      .catch(() => {})
  }, [])

  // ショーケースのSquare在庫状態をAPIから取得（未設定・障害時はSQUARE_ACCESS_TOKEN等が
  // 無い/エラーのため空オブジェクトのまま＝バッジ非表示のフォールバックに自然に倒れる）
  useEffect(() => {
    const namesParam = ITEMS.map(encodeURIComponent).join(',')
    fetch(`/api/inventory-status?names=${namesParam}`)
      .then(r => r.json())
      .then((data: Record<string, 'in_stock' | 'sold_out'>) => setInventory(data))
      .catch(() => {})
  }, [])
  const hasLiveInventory = Object.keys(inventory).length > 0

  return (
    <>
      <BotanicalDefs />
      <RiseObserver />
      <Header />

      <main>

        {/* ===== 1. ヒーロー ===== */}
        <section
          id="top"
          className="hero"
        >
          {/* 光グロー背景 */}
          <div className="hero-light" aria-hidden="true" />

          {/* vapor（浮遊光） */}
          <div className="vapor" aria-hidden="true" style={{ left: '18%', bottom: '6%', width: '34vmin', height: '34vmin', background: 'var(--glow)', animationDelay: '0s' }} />
          <div className="vapor" aria-hidden="true" style={{ left: '58%', bottom: '-4%', width: '46vmin', height: '46vmin', background: 'var(--glow)', animationDelay: '5s' }} />
          <div className="vapor" aria-hidden="true" style={{ left: '38%', bottom: '12%', width: '24vmin', height: '24vmin', background: 'var(--glow2)', animationDelay: '9s' }} />

          {/* ヒーロー本文 */}
          <div className="hero-inner">
              {/* 縦ロゴ（中央） */}
            <div className="hero-logo-box rise" data-d="2">
              <Image
                className="logo-d"
                src="/logo/Grace縦ダークブラウン版.png"
                alt="Grace"
                width={80}
                height={200}
                priority
                style={{ width: 'auto', height: '100%' }}
              />
              <Image
                className="logo-w"
                src="/logo/Grace縦白版.png"
                alt="Grace"
                width={80}
                height={200}
                priority
                style={{ width: 'auto', height: '100%' }}
              />
            </div>

            {/* タグライン */}
            <p className="hero-tagline rise" data-d="3">
              美しい暮らしには、お菓子がある。
            </p>

            {/* クリスマスケーキ予約の帯（2026-11-02 河村指示で「Now Open」から差し替え。紹介ページ /christmas へのリンク）
                注意：11/7のオンラインショップ公開PRで「オープンしました」表記に戻さないこと */}
            <a
              className="hero-open hero-open-link rise"
              data-d="4"
              href="/christmas"
            >
              Christmas Cake
              <span className="date">{xmasOpen ? 'クリスマスケーキ　予約受付中' : 'クリスマスケーキ　予約受付は終了しました'}</span>
              <span className="sub">お受け取り 12月22日（火）〜25日（金）</span>
            </a>

            {/* 店の種類（2026-10-14 追加） */}
            {/* ページの h1。店名は読み上げ・検索用に視覚的に隠して添える（見た目は従来の段落と同じ） */}
            <h1 className="hero-descriptor rise" data-d="4">
              <span className="sr-only">Grace PÂTISSERIE グレイス｜</span>
              春日井・朝宮町のテイクアウト専門パティスリー
            </h1>
          </div>

          {/* スクロールキュー */}
          <div className="scroll-cue">SCROLL</div>
        </section>

        {/* ===== クリスマスケーキ予約バナー（2026-11-02 追加） ===== */}
        <ChristmasBanner />

        {/* ===== 年末年始のお知らせ（YEAR_END_NOTICE_LAST_DAY まで表示） ===== */}
        {showYearEndNotice && (
          <p style={{ padding: '24px', textAlign: 'center', fontSize: '13px', letterSpacing: '0.14em' }}>
            <a
              href={`/news/${YEAR_END_NEWS.slug}`}
              style={{ color: 'var(--ink)', borderBottom: '1px solid #B8956A', paddingBottom: '4px' }}
            >
              {YEAR_END_NEWS.title}
            </a>
          </p>
        )}

        {/* ===== 2. いまのGrace ステータスバー（STORE_OPEN = true で表示） ===== */}
        {STORE_OPEN && (
        <div
          id="now"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '18px',
            padding: '20px 24px',
            borderTop: '1px solid color-mix(in srgb, var(--ink) 12%, var(--bg))',
            borderBottom: '1px solid color-mix(in srgb, var(--ink) 12%, var(--bg))',
            fontSize: '13px',
            letterSpacing: '0.14em',
            flexWrap: 'wrap',
            textAlign: 'center',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: isOpenNow ? '#7B8B6F' : 'color-mix(in srgb, var(--ink) 38%, var(--bg))',
              boxShadow: isOpenNow ? '0 0 0 4px color-mix(in srgb, #7B8B6F 18%, transparent)' : 'none',
              flexShrink: 0,
              display: 'inline-block',
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-cormorant), Georgia, serif",
              fontStyle: 'italic',
              color: '#B8956A',
              letterSpacing: '0.26em',
              flexShrink: 0,
            }}
          >
            {phaseData.t}
          </span>
          <span>{phaseData.msg}</span>
        </div>
        )}

        {/* ===== 3. Concept（縦書き） ===== */}
        <section
          id="concept"
          style={{
            minHeight: '88svh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(36px,7vw,110px)',
            padding: 'clamp(70px,9vw,120px) 24px',
            flexWrap: 'wrap',
          }}
        >
          {/* 縦書きテキスト */}
          <div
            className="rise"
            style={{
              display: 'flex',
              gap: 'clamp(22px,3.4vw,40px)',
              maxHeight: '62svh',
            }}
          >
            <p
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: '0.34em',
                lineHeight: 2.6,
                fontSize: 'clamp(20px,3vw,27px)',
                fontWeight: 500,
              }}
            >
              香りは、時間とともに立ちのぼる。
            </p>
            <p
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: '0.34em',
                lineHeight: 2.6,
                fontSize: '13.5px',
                color: 'color-mix(in srgb, var(--ink) 72%, var(--bg))',
              }}
            >
              焦がしバター、バニラ、柑橘、ハーブ。<br />
              Graceのお菓子は、香りから設計します。<br />
              食べ終えたあとの余韻までが、ひとつの体験。
            </p>
          </div>

          {/* サイドテキスト */}
          <div className="rise" data-d="2" style={{ maxWidth: '330px' }}>
            <Label>Concept</Label>
            <p style={{ marginTop: '24px', fontSize: '13.5px' }}>
              かしこまった日のためではなく、いつもの暮らしのなかの、少し美しい時間のために。日常にも、贈りものにも寄り添うパティスリーです。
            </p>
            <p
              style={{
                marginTop: '30px',
                fontSize: '12px',
                letterSpacing: '0.26em',
                color: '#7B8B6F',
                lineHeight: 2.4,
              }}
            >
              やさしさ ／ 余白 ／ 季節 ／ 香り ／ 素材 ／ 手仕事 ／ 豊かさ
            </p>
            <p style={{ marginTop: '36px' }}>
              <Btn href="/concept">View Concept</Btn>
            </p>
          </div>
        </section>

        {/* ===== 4. SEP（柑橘線画） ===== */}
        <Sep motif="m-citrus" />

        {/* ===== 5. チーズケーキ chapter ===== */}
        <section
          id="sweets"
          className="chapter-section"
          style={{
            minHeight: '92svh',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            alignItems: 'center',
            gap: 'clamp(28px,5vw,80px)',
            padding: 'clamp(60px,8vw,110px) clamp(24px,6vw,80px)',
          }}
        >
          <figure className="rise" style={{ margin: 0 }}>
            <Ph
              src="/photos/own_cheesecake.jpg"
              alt="チーズケーキ"
              aspectRatio="4/5"
              style={{ maxHeight: '74svh' }}
            />
          </figure>
          <div
            className="rise"
            data-d="2"
            style={{ display: 'flex', gap: 'clamp(20px,3vw,44px)', alignItems: 'flex-start' }}
          >
            <h2
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: '0.34em',
                lineHeight: 2.6,
                fontSize: 'clamp(24px,3.6vw,34px)',
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              チーズケーキ
            </h2>
            <div>
              <p
                style={{
                  fontFamily: "var(--font-cormorant), Georgia, serif",
                  fontStyle: 'italic',
                  fontWeight: 300,
                  fontSize: '13px',
                  letterSpacing: '0.3em',
                  color: '#B8956A',
                }}
              >
                SIGNATURE CHEESECAKE
              </p>
              <p style={{ marginTop: '20px', maxWidth: '30em', fontSize: '14.5px' }}>
                チーズの主張をあえて抑え、バニラの香りを引き立てた独自の設計。「チーズっぽくない」が褒め言葉になる、Graceの看板です。
              </p>
              {/* 香りタグ: バニラのみ（果実は削除） */}
              <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '18px 26px' }}>
                <AromaTag motif="m-vanilla" label="バニラ" isFirst />
              </div>
            </div>
          </div>
        </section>

        {/* ===== 6. ショートケーキ chapter rev ===== */}
        <section
          className="chapter-section chapter-rev"
          style={{
            minHeight: '92svh',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            alignItems: 'center',
            gap: 'clamp(28px,5vw,80px)',
            padding: 'clamp(60px,8vw,110px) clamp(24px,6vw,80px)',
          }}
        >
          <figure className="rise chapter-photo-rev" style={{ margin: 0, order: 2 }}>
            <Ph
              src="/photos/own_shortcake_wide.jpg"
              alt="ショートケーキ"
              aspectRatio="4/5"
              style={{ maxHeight: '74svh' }}
            />
          </figure>
          <div
            className="rise"
            data-d="2"
            style={{ display: 'flex', gap: 'clamp(20px,3vw,44px)', alignItems: 'flex-start' }}
          >
            <h2
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: '0.34em',
                lineHeight: 2.6,
                fontSize: 'clamp(24px,3.6vw,34px)',
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              ショートケーキ
            </h2>
            <div>
              <p
                style={{
                  fontFamily: "var(--font-cormorant), Georgia, serif",
                  fontStyle: 'italic',
                  fontWeight: 300,
                  fontSize: '13px',
                  letterSpacing: '0.3em',
                  color: '#B8956A',
                }}
              >
                SHORTCAKE
              </p>
              <p style={{ marginTop: '20px', maxWidth: '30em', fontSize: '14.5px' }}>
                季節の果実と、軽やかなクリーム。定番だからこそ、素材とバランスで違いが出る一品です。
              </p>
              <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '18px 26px' }}>
                <AromaTag motif="m-fruit" label="季節の果実" isFirst />
                <AromaTag motif="m-milk" label="ミルク" />
              </div>
            </div>
          </div>
        </section>

        {/* ===== 7. 季節のタルト chapter ===== */}
        {SHOW_SEASONAL_TART && (
        <section
          className="chapter-section"
          style={{
            minHeight: '56svh',
            display: 'grid',
            gridTemplateColumns: '1fr',
            justifyItems: 'center',
            alignItems: 'center',
            gap: 'clamp(28px,5vw,80px)',
            padding: 'clamp(60px,8vw,110px) clamp(24px,6vw,80px)',
          }}
        >
          <div
            className="rise"
            data-d="2"
            style={{ display: 'flex', gap: 'clamp(20px,3vw,44px)', alignItems: 'flex-start' }}
          >
            <h2
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: '0.34em',
                lineHeight: 2.6,
                fontSize: 'clamp(24px,3.6vw,34px)',
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              季節のタルト
            </h2>
            <div>
              <p
                style={{
                  fontFamily: "var(--font-cormorant), Georgia, serif",
                  fontStyle: 'italic',
                  fontWeight: 300,
                  fontSize: '13px',
                  letterSpacing: '0.3em',
                  color: '#B8956A',
                }}
              >
                SEASONAL TART
              </p>
              <p style={{ marginTop: '20px', maxWidth: '30em', fontSize: '14.5px' }}>
                旬の移ろいをそのままに。季節ごとに表情を変える、ショーケースの楽しみです。
              </p>
              <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '18px 26px' }}>
                <AromaTag motif="m-fruit" label="旬の果実" isFirst />
                <AromaTag motif="m-butter" label="焦がしバター" />
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ===== 8. 焼き菓子 chapter rev band ===== */}
        <section
          id="gift"
          className={`chapter-section${SHOW_SEASONAL_TART ? ' chapter-rev' : ''}`}
          style={{
            minHeight: '92svh',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            alignItems: 'center',
            gap: 'clamp(28px,5vw,80px)',
            padding: 'clamp(60px,8vw,110px) clamp(24px,6vw,80px)',
            background: '#2C2421',
            color: '#F7F3EF',
          }}
        >
          {/* タルトの章を隠している間は、ショートケーキ章（写真が右）と交互になるよう写真を左に置く */}
          <figure className={`rise${SHOW_SEASONAL_TART ? ' chapter-photo-rev' : ''}`} style={{ margin: 0, order: SHOW_SEASONAL_TART ? 2 : 0 }}>
            <Ph
              src="/photos/own_gift_financier_bare.jpg"
              alt="焼きたてのフィナンシェ"
              aspectRatio="4/5"
              isBand
              style={{ maxHeight: '74svh' }}
            />
          </figure>
          <div
            className="rise"
            data-d="2"
            style={{ display: 'flex', gap: 'clamp(20px,3vw,44px)', alignItems: 'flex-start' }}
          >
            <h2
              style={{
                writingMode: 'vertical-rl',
                letterSpacing: '0.34em',
                lineHeight: 2.6,
                fontSize: 'clamp(24px,3.6vw,34px)',
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              焼き菓子
            </h2>
            <div>
              <p
                style={{
                  fontFamily: "var(--font-cormorant), Georgia, serif",
                  fontStyle: 'italic',
                  fontWeight: 300,
                  fontSize: '13px',
                  letterSpacing: '0.3em',
                  color: '#B8956A',
                }}
              >
                BAKED &amp; GIFT
              </p>
              <p style={{ marginTop: '20px', maxWidth: '30em', fontSize: '14.5px' }}>
                フィナンシェを中心に、焦がしバター・バニラ・柑橘・ハーブの香りを重ねた焼き菓子です。噛むたびの余韻にほのかな香ばしさが寄り添う、贈りものにもふさわしい一箱です。
              </p>
              <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '18px 26px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', letterSpacing: '0.22em', color: 'color-mix(in srgb, #F7F3EF 70%, #2C2421)' }}>
                  <svg className="draw" viewBox="0 0 48 48" width="30" height="30" style={{ flexShrink: 0 }}><use href="#m-butter" /></svg>
                  <span style={{ fontFamily: "var(--font-cormorant), Georgia, serif", fontStyle: 'italic', color: '#B8956A', letterSpacing: '0.18em', marginRight: '2px' }}>Aroma</span>
                  焦がしバター
                </span>
                {[
                  { motif: 'm-vanilla', label: 'バニラ' },
                  { motif: 'm-citrus', label: '柑橘' },
                  { motif: 'm-herb', label: 'ハーブ' },
                ].map(({ motif, label }) => (
                  <span key={motif} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', letterSpacing: '0.22em', color: 'color-mix(in srgb, #F7F3EF 70%, #2C2421)' }}>
                    <svg className="draw" viewBox="0 0 48 48" width="30" height="30" style={{ flexShrink: 0, color: '#B8956A' }}><use href={`#${motif}`} /></svg>
                    {label}
                  </span>
                ))}
              </div>
              <p style={{ marginTop: '34px' }}>
                <Btn href="/gift">View Gift</Btn>
              </p>
              {SHOW_HALLCAKE_RESERVE && (
                <p style={{ marginTop: '26px', fontSize: '12.5px', letterSpacing: '0.12em', color: 'color-mix(in srgb, #F7F3EF 70%, #2C2421)' }}>
                  ホールケーキは予約制です。
                  <a
                    href={RESERVATION_ENTRY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#B8956A', borderBottom: '1px solid rgba(184,149,106,.4)', paddingBottom: '2px', marginLeft: '4px' }}
                  >
                    {RESERVATION_LABEL}
                  </a>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ===== 9. いまのショーケース ===== */}
        <section
          id="case"
          style={{
            padding: 'clamp(70px,9vw,120px) clamp(24px,6vw,80px)',
          }}
        >
          <div
            className="rise"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '18px',
            }}
          >
            <div>
              <Label>Showcase — {phaseData.t}</Label>
              <h2
                style={{
                  fontSize: 'clamp(22px,3.4vw,30px)',
                  fontWeight: 500,
                  letterSpacing: '0.18em',
                  marginTop: '18px',
                  lineHeight: 1.9,
                }}
              >
                いまのショーケース
              </h2>
            </div>
            <p
              style={{
                fontSize: '11.5px',
                letterSpacing: '0.16em',
                color: 'color-mix(in srgb, var(--ink) 55%, var(--bg))',
              }}
            >
              {hasLiveInventory
                ? '時間とともに、店の「いま」をお伝えします'
                : '本日のラインナップは店頭でご確認ください'}
            </p>
          </div>

          <div
            className={`case-grid${VISIBLE_ITEM_INDEXES.length % 2 === 1 ? ' case-grid-odd' : ''}`}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 'clamp(16px,2.6vw,36px)',
              marginTop: 'clamp(36px,5vw,60px)',
            }}
          >
            {/* 写真のある商品を先に並べ、写真のない商品は写真枠を持たない名前だけの行として後ろに並べる（グリッドの段ずれ防止） */}
            {[...VISIBLE_ITEM_INDEXES].sort((a, b) => Number(!IMGS[a]) - Number(!IMGS[b])).map((i, order, sorted) => {
              const name = ITEMS[i]
              // 写真のない商品の先頭は必ず新しい行から始める
              const isFirstTextOnly = !IMGS[i] && (order === 0 || !!IMGS[sorted[order - 1]])
              // 営業時間外は在庫と無関係に「本日終了」。営業中はSquare在庫の実データのみ表示し、
              // 未連携（Square未設定・カタログ未マッチ）の商品はバッジ自体を出さない（フェイク表示を避ける）
              // 開業前（STORE_OPEN=false）は時間帯の「本日終了」を出さない（まだ営業していないため）
              // 特別営業日は、閉店後＝「本日終了」、開店前と終日休業＝バッジなし、営業中＝在庫データ
              const label: ShowcaseLabel | null = special
                ? special.state === 'closed'
                  ? 'closed'
                  : special.state === 'open'
                    ? inventory[name] ?? null
                    : null
                : phase === 'night' ? (STORE_OPEN ? 'closed' : null) : inventory[name] ?? null
              return (
                <article
                  key={name}
                  className="rise in"
                  style={
                    IMGS[i]
                      ? undefined
                      : {
                          borderTop: '1px solid color-mix(in srgb, var(--ink) 14%, var(--bg))',
                          ...(isFirstTextOnly ? { gridColumnStart: 1 } : {}),
                        }
                  }
                >
                  {IMGS[i] && (
                    <Ph
                      src={IMGS[i]}
                      alt={`${name}`}
                      aspectRatio="1/1"
                    />
                  )}
                  <h3
                    className="case-name"
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 500,
                      letterSpacing: '0.16em',
                      marginTop: '14px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px 10px',
                    }}
                  >
                    {name}
                    {label && (
                      <span
                        style={{
                          fontSize: '10px',
                          letterSpacing: '0.2em',
                          padding: '3px 10px',
                          border: `1px solid ${BADGE_BORDER}`,
                          color: BADGE_COLOR,
                          whiteSpace: 'nowrap',
                          opacity: label === 'sold_out' || label === 'closed' ? 0.45 : 1,
                        }}
                      >
                        {SHOWCASE_LABEL_TEXT[label]}
                      </span>
                    )}
                  </h3>
                </article>
              )
            })}
          </div>
        </section>

        {/* ===== 10. Journal ===== */}
        <section
          id="journal"
          style={{
            padding: 'clamp(60px,8vw,100px) clamp(24px,6vw,80px)',
            borderTop: '1px solid color-mix(in srgb, var(--ink) 12%, var(--bg))',
          }}
        >
          <div className="rise"><Label>Journal</Label></div>
          <div className="rise" data-d="1" style={{ marginTop: '30px' }}>
            {journalPosts.map(({ category: cat, slug, title }) => (
              <a
                key={slug}
                href={`/journal/${slug}`}
                style={{
                  display: 'flex',
                  gap: '22px',
                  alignItems: 'baseline',
                  padding: '18px 4px',
                  borderBottom: '1px solid color-mix(in srgb, var(--ink) 12%, var(--bg))',
                  fontSize: '14px',
                  letterSpacing: '0.1em',
                  transition: 'opacity .3s',
                  color: 'var(--ink)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.55' }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1' }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-cormorant), Georgia, serif",
                    fontStyle: 'italic',
                    fontSize: '12px',
                    letterSpacing: '0.24em',
                    color: '#B8956A',
                    flexShrink: 0,
                    minWidth: '64px',
                  }}
                >
                  {cat}
                </span>
                {title}
              </a>
            ))}
            <p style={{ marginTop: '28px', textAlign: 'right' }}>
              <Btn href="/journal">View all Journal</Btn>
            </p>
          </div>
        </section>

        {/* ===== 11. Shop ===== */}
        <section
          id="shop"
          className="shop-section"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
          }}
        >
          <Ph
            src="/photos/own_exterior.jpg"
            alt="Graceの外観"
            style={{ minHeight: '420px', height: '100%', aspectRatio: undefined }}
          />
          <div
            className="rise"
            data-d="1"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: 'clamp(48px,8vw,110px)',
            }}
          >
            <Label>Shop</Label>
            <h2
              style={{
                fontSize: 'clamp(22px,3.4vw,30px)',
                fontWeight: 500,
                letterSpacing: '0.18em',
                marginTop: '18px',
                lineHeight: 1.9,
              }}
            >
              店舗のご案内
            </h2>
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
                ['店名', 'Grace PÂTISSERIE グレイス'],
                ['開業日', '2026年10月15日開業'],
                ['住所', '愛知県春日井市朝宮町1-2-6'],
                ['営業時間', `${hours.openLabel} - ${hours.closeLabel}`],
                ['営業日', '元日を除き毎日営業（臨時休業はお知らせでご案内）'],
                ['駐車場', '台数に限りがあります'],
                ['形態', 'テイクアウト専門'],
              ] as [string, string][]).map(([dt, dd]) => (
                <ShopDtDd key={dt} dt={dt} dd={dd} />
              ))}
            </dl>
            <p
              style={{
                fontSize: '12px',
                color: '#7B8B6F',
                marginTop: '22px',
                letterSpacing: '0.12em',
              }}
            >
              最新の営業情報・ショーケースの様子はInstagramをご覧ください。
            </p>
            <p style={{ marginTop: '38px' }}>
              <Btn href="https://maps.google.com/?q=愛知県春日井市朝宮町1-2-6">Google Maps</Btn>
            </p>
          </div>
        </section>

        {/* ===== 12. EC / オープン通知（メール登録フォーム） ===== */}
        <section
          id="online-shop"
          style={{
            background: '#2C2421',
            color: '#F7F3EF',
            textAlign: 'center',
            padding: 'clamp(80px,11vw,140px) 24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '-10%',
              background: 'radial-gradient(ellipse 55% 60% at 50% 30%, rgba(184,149,106,.18), transparent 65%)',
              pointerEvents: 'none',
            }}
          />
          <div className="rise" style={{ position: 'relative' }}>
            <Label center>Online Shop</Label>
            <h2
              style={{
                fontSize: 'clamp(20px,3vw,27px)',
                fontWeight: 500,
                letterSpacing: '0.2em',
                marginTop: '22px',
              }}
            >
              遠くのあなたへも、Graceを。
            </h2>
            <p
              style={{
                marginTop: '22px',
                fontSize: '13.5px',
                color: 'rgba(247,243,239,.72)',
                letterSpacing: '0.12em',
              }}
            >
              オンラインショップを始めました。焼き菓子をご自宅へお届けします。
            </p>
            {/* オンラインショップへのリンク（リンク先は lib/onlineShop.ts） */}
            <p style={{ marginTop: '30px' }}>
              <a
                href={ONLINE_SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  padding: '14px 34px',
                  background: '#B8956A',
                  border: '1px solid #B8956A',
                  color: '#2C2421',
                  fontSize: '12.5px',
                  letterSpacing: '0.2em',
                }}
              >
                {ONLINE_SHOP_LABEL}
              </a>
            </p>
            {/* 公式LINEの友だち追加へ案内する */}
            <p style={{ marginTop: '18px' }}>
              <a
                href="https://lin.ee/SHBoDiLI"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  padding: '14px 34px',
                  border: '1px solid #B8956A',
                  color: '#B8956A',
                  fontSize: '12.5px',
                  letterSpacing: '0.2em',
                }}
              >
                公式LINEで新着・お知らせを受け取る
              </a>
            </p>
            <p
              style={{
                display: 'inline-block',
                marginTop: '24px',
                fontSize: '12.5px',
                letterSpacing: '0.16em',
                color: 'rgba(247,243,239,.75)',
              }}
            >
              日々の様子はInstagramで&nbsp;&nbsp;
              <a
                href="https://www.instagram.com/patisserie_grace_/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#B8956A', borderBottom: '1px solid rgba(184,149,106,.4)', paddingBottom: '2px' }}
              >
                @patisserie_grace_
              </a>
            </p>
          </div>
        </section>

      </main>

      <Footer />

      {/* レスポンシブ */}
      <style>{`
        @media (max-width: 560px) {
          .case-name {
            letter-spacing: 0.04em !important;
            font-size: 13px !important;
            white-space: nowrap;
          }
        }
        @media (max-width: 880px) {
          .chapter-section {
            grid-template-columns: 1fr !important;
            min-height: auto !important;
          }
          .chapter-photo-rev {
            order: 0 !important;
          }
          .case-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          /* 商品が奇数のとき、2列だと最後の1枚だけ右が空くので1列にする */
          .case-grid-odd {
            grid-template-columns: 1fr !important;
          }
          .shop-section {
            grid-template-columns: 1fr !important;
          }
          .demo-switcher {
            bottom: 10px !important;
            right: 10px !important;
          }
        }
      `}</style>
    </>
  )
}
