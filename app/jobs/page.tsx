// アルバイト・パート募集の単独ページ（ナビ・フッター・サイトマップに載せない）
// 目的: 求人の窓口を1か所にまとめ、応募はAirワークの求人ページへ案内する。
// 掲載内容の正本: Grace/09_採用・組織/_作業ログ/2026-12-23_飲食店ドットコム_掲載原稿_下書き.md
// 公開の扱い: noindex。他ページからリンクを張らない。求人の構造化データ(JobPosting)も出さない。
//             既存の /recruit（社員募集・公開中）とは別のページ。

import type { Metadata } from 'next'
import { buildPageMetadata } from '@/lib/seo'

const pageMetadata = buildPageMetadata({
  path: '/jobs',
  title: 'アルバイト募集 | Grace PÂTISSERIE グレイス',
  description: '春日井市のパティスリー「Grace」のアルバイト・パート募集です。',
})

export const metadata: Metadata = {
  ...pageMetadata,
  robots: { index: false, follow: false },
}

const SERIF = "var(--font-noto-serif), 'Hiragino Mincho ProN', 'Yu Mincho', serif"
const SANS = "var(--font-noto-sans), 'Hiragino Sans', 'Yu Gothic', sans-serif"
const MUTED = 'color-mix(in srgb, var(--ink) 68%, var(--bg))'
const RULE = '1px solid color-mix(in srgb, var(--ink) 14%, var(--bg))'

// 土日祝・平日の朝は同じ求人ページ、平日の夕方は別の求人ページ
const APPLY_URL_WEEKEND_MORNING = 'https://arwrk.net/recruit/grace-patisserie/11635423/'
const APPLY_URL_EVENING = 'https://arwrk.net/recruit/grace-patisserie/14842237/'

const SHOP_INTRO = [
  '春日井市朝宮町のパティスリー「Grace」です。2026年10月に開店しました。',
  'ケーキと焼き菓子を、店で作って売っています。ご家族へのケーキや手みやげを選びに来るお客様をお迎えするお店です。',
  '朝は焼き菓子の仕込みの手伝いとケーキの陳列、開店後は接客とレジが中心です。',
]

const COMMON_WORK = [
  '接客、販売、レジ、包装、ラッピング',
  'お菓子の製造の補助（慣れてきたら製造も担当します）',
  '開店準備、閉店作業、清掃、洗い物',
  '商品の陳列、補充',
]
const COMMON_WORK_NOTES = [
  '材料の袋など重い物を運ぶことがあります。経験がなくても一から教えます。',
  '副業・掛け持ちの方も応募できます（事前の届け出が必要です）。',
  '正社員への転換制度があります。',
]

const COMMON_BENEFITS = [
  '通勤手当：片道1km以上で公共交通機関・自家用車等を使う方（公共交通機関は定期代で月20,000円まで、自家用車は1kmあたり15円。出勤日数が所定の半分に満たない月は日数分の実費）。自転車・徒歩は、2027年1月から対象外です。',
  '駐車場は各自で契約してください（自己負担）。',
  '制服貸与、社員割引10%、新商品の試食があります。',
]

// 共通の契約と条件（[項目, 内容]）
const COMMON_TERMS: [string, string][] = [
  ['業務', '入社直後は店舗の仕事全般（変更の範囲：会社の定める業務）'],
  ['勤務地', '入社直後は愛知県春日井市朝宮町1-2-6（変更の範囲：会社の定める店舗）'],
  ['契約期間', '期間の定めあり（入社日〜2027年9月30日）'],
  [
    '契約の更新',
    '更新する場合があります。契約期間満了時の業務量、勤務成績・態度・能力、会社の経営状況で判断します。更新の上限はありません。',
  ],
  [
    '試用期間',
    '勤務時間で150時間、入社日から6か月、契約期間の満了のいずれか早く到来する日まで（延長はしません。条件は本採用と同じ）',
  ],
  ['休憩', '出勤から退勤までが6時間を超える日は45分、8時間45分を超える日は60分'],
  ['時間外労働', 'あり（36協定の範囲内）'],
  [
    '保険',
    '労災保険は全員。雇用保険は、原則として、週の所定労働時間が20時間以上で、31日以上雇用される見込みの場合に加入します。健康保険・厚生年金保険は、週の所定労働時間と月の所定労働日数が、正社員の4分の3以上（週30時間以上が目安）の場合に加入します。週の所定労働時間が20時間未満の勤務は労災保険のみです。',
  ],
  ['受動喫煙防止', '敷地内全て禁煙'],
  ['募集者', '株式会社Grace Foods'],
]

const COMMON_BASICS: [string, string][] = [
  ['雇用形態', 'アルバイト・パート'],
  ['応募資格', '高校卒業以上（高卒認定を含む）で、お菓子・パティスリーに興味がある方。経験は問いません。'],
  ['休日・休暇', '休日はシフト表で決めた出勤日以外の日です。'],
  ['応募後の流れ', '応募 → 勤務できる曜日と時間の確認 → 面接（1回・対面・個別） → 内定'],
  ['勤務地', '〒486-0846　愛知県春日井市朝宮町1-2-6（JR中央線 春日井駅から車で約9分）'],
]

type Job = {
  id: string
  title: string
  rows: [string, string][]
  applyUrl: string
}

const SEASON_NOTE = '繁忙期（クリスマス・年末年始・お盆・GWなど）は+50円。毎月末日締め、翌月25日払い'

const JOBS: Job[] = [
  {
    id: 'weekend',
    title: '土日祝のケーキ・焼き菓子の製造・販売スタッフ',
    rows: [
      ['給与', '時給 1,250円〜1,350円（経験・能力により判断します）'],
      [
        '勤務時間',
        '土日祝の8:00〜19:30の間で、1日4〜8時間（時間は相談）。週1〜2日、土日のどちらか一方でも可。隔週の勤務や、日曜の8:00〜13:00だけでも可。シフトは毎月、希望を聞いて決めます',
      ],
      ['給与の補足', SEASON_NOTE],
    ],
    applyUrl: APPLY_URL_WEEKEND_MORNING,
  },
  {
    id: 'weekday-morning',
    title: '平日の朝のケーキ・焼き菓子の製造・販売スタッフ',
    rows: [
      ['給与', '時給 1,200円〜1,350円（経験・能力により判断します）'],
      [
        '勤務時間',
        '平日の8:00〜13:00（1日5時間）。週3日程度で、曜日は相談。シフトは毎月、希望を聞いて決めます',
      ],
      ['給与の補足', SEASON_NOTE],
    ],
    applyUrl: APPLY_URL_WEEKEND_MORNING,
  },
  {
    id: 'weekday-evening',
    title: '平日の夕方のケーキ・焼き菓子の販売・接客スタッフ',
    rows: [
      ['給与', '時給 1,200円〜1,350円（経験・能力により判断します）'],
      [
        '勤務時間',
        '平日の15:00〜19:30の間で、1日4〜4.5時間。週2〜3日。シフトは毎月、希望を聞いて決めます',
      ],
      ['給与の補足', SEASON_NOTE],
      ['仕事内容の違い', '夕方は販売・接客とレジ、閉店作業が中心（製造の補助は朝の職種が中心）'],
    ],
    applyUrl: APPLY_URL_EVENING,
  },
]

// 見出し
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2
      style={{
        fontFamily: SERIF,
        fontWeight: 400,
        fontSize: 'clamp(18px,2.4vw,22px)',
        letterSpacing: '0.1em',
        lineHeight: 1.7,
        marginBottom: '20px',
      }}
    >
      {children}
    </h2>
  )
}

// 項目名と内容を並べる定義リスト（幅が狭いときは縦に積む）
function DefinitionList({ rows }: { rows: [string, string][] }) {
  return (
    <dl style={{ margin: 0 }}>
      {rows.map(([term, desc]) => (
        <div key={term} className="jobs-row" style={{ borderTop: RULE, padding: '16px 0' }}>
          <dt style={{ fontSize: '13px', letterSpacing: '0.08em', color: MUTED, fontWeight: 500 }}>{term}</dt>
          <dd style={{ margin: 0, fontSize: '14px', lineHeight: 2, letterSpacing: '0.04em' }}>{desc}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function JobsPage() {
  return (
    <>
      <main style={{ fontFamily: SANS, color: 'var(--ink)', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', padding: 'clamp(48px,8vw,96px) 24px clamp(64px,10vw,120px)' }}>
          {/* ロゴ（リンクなし） */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/Grace横ダークブラウン版.png"
            alt="Grace PÂTISSERIE"
            width={160}
            height={47}
            style={{ display: 'block', width: '160px', height: 'auto', margin: '0 auto' }}
          />

          <h1
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: 'clamp(24px,4vw,34px)',
              letterSpacing: '0.16em',
              lineHeight: 1.7,
              textAlign: 'center',
              marginTop: '40px',
            }}
          >
            アルバイト募集
          </h1>

          {/* お店の紹介 */}
          <section style={{ marginTop: '40px' }}>
            {SHOP_INTRO.map((line) => (
              <p key={line} style={{ fontSize: '14.5px', lineHeight: 2.1, letterSpacing: '0.05em', marginBottom: '8px' }}>
                {line}
              </p>
            ))}
          </section>

          {/* 募集する仕事 */}
          <section style={{ marginTop: 'clamp(48px,7vw,72px)' }}>
            <SectionTitle>募集する仕事</SectionTitle>
            <div style={{ display: 'grid', gap: '28px' }}>
              {JOBS.map((job) => (
                <article
                  key={job.id}
                  style={{
                    border: RULE,
                    background: 'color-mix(in srgb, var(--ink) 2%, var(--bg))',
                    padding: 'clamp(22px,3.4vw,36px)',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: SERIF,
                      fontWeight: 500,
                      fontSize: 'clamp(16px,2.2vw,19px)',
                      letterSpacing: '0.08em',
                      lineHeight: 1.8,
                      marginBottom: '12px',
                    }}
                  >
                    {job.title}
                  </h3>
                  <DefinitionList rows={job.rows} />
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${job.title}に応募する（Airワークの求人ページが別のタブで開きます）`}
                    className="jobs-apply"
                    style={{
                      display: 'block',
                      marginTop: '20px',
                      padding: '14px 20px',
                      textAlign: 'center',
                      background: '#2C2421',
                      color: '#F7F3EF',
                      fontSize: '14px',
                      letterSpacing: '0.14em',
                    }}
                  >
                    応募する（Airワーク）
                  </a>
                </article>
              ))}
            </div>
          </section>

          {/* 共通の仕事内容 */}
          <section style={{ marginTop: 'clamp(48px,7vw,72px)' }}>
            <SectionTitle>仕事内容（共通）</SectionTitle>
            <ul style={{ margin: 0, paddingLeft: '1.2em', fontSize: '14px', lineHeight: 2.1, letterSpacing: '0.04em' }}>
              {COMMON_WORK.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div style={{ marginTop: '16px' }}>
              {COMMON_WORK_NOTES.map((line) => (
                <p key={line} style={{ fontSize: '14px', lineHeight: 2.1, letterSpacing: '0.04em' }}>
                  {line}
                </p>
              ))}
            </div>
          </section>

          {/* 共通の募集要項 */}
          <section style={{ marginTop: 'clamp(48px,7vw,72px)' }}>
            <SectionTitle>募集要項（共通）</SectionTitle>
            <DefinitionList rows={COMMON_BASICS} />
          </section>

          {/* 共通の待遇 */}
          <section style={{ marginTop: 'clamp(48px,7vw,72px)' }}>
            <SectionTitle>待遇（共通）</SectionTitle>
            <div>
              {COMMON_BENEFITS.map((line) => (
                <p key={line} style={{ fontSize: '14px', lineHeight: 2.1, letterSpacing: '0.04em', marginBottom: '8px' }}>
                  {line}
                </p>
              ))}
            </div>
          </section>

          {/* 共通の契約と条件 */}
          <section style={{ marginTop: 'clamp(48px,7vw,72px)' }}>
            <SectionTitle>契約と条件（共通）</SectionTitle>
            <DefinitionList rows={COMMON_TERMS} />
          </section>

          <p style={{ marginTop: '64px', textAlign: 'center', fontSize: '12px', letterSpacing: '0.08em', color: MUTED }}>
            &copy; 2026 Grace Foods Inc.
          </p>
        </div>
      </main>

      {/* 項目名と内容の並び（幅があるときは横、狭いときは縦）と応募ボタンのホバー */}
      <style>{`
        .jobs-row { display: grid; grid-template-columns: 9em 1fr; gap: 16px; }
        @media (max-width: 560px) { .jobs-row { grid-template-columns: 1fr; gap: 2px; } }
        .jobs-apply { transition: opacity .3s; }
        .jobs-apply:hover { opacity: .75; }
      `}</style>
    </>
  )
}
