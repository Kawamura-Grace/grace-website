// アルバイト・パート募集（3枠）の表示部分 — Server Component
// データは lib/recruitPartTime.ts。JobPosting(JSON-LD) も同じデータから作るため、画面と食い違わない。
// 写真・スタッフの声などの素材を足すときは、各 <section> の間に差し込む（素材が無い間は何も出さない）。

import {
  PART_TIME_BASICS,
  PART_TIME_BENEFITS,
  PART_TIME_FAQ,
  PART_TIME_SALARY_NOTE,
  PART_TIME_SHOP_INTRO,
  PART_TIME_SLOTS,
  PART_TIME_STRENGTHS,
  PART_TIME_TERMS,
  PART_TIME_WORK,
  PART_TIME_WORK_NOTES,
  formatHourly,
} from '@/lib/recruitPartTime'

const SERIF = "var(--font-shippori), var(--font-noto-serif), 'Hiragino Mincho ProN', 'Yu Mincho', serif"
const MUTED = 'color-mix(in srgb, var(--ink) 68%, var(--bg))'
const RULE = '1px solid color-mix(in srgb, var(--ink) 14%, var(--bg))'
const BODY = { fontSize: '14px', lineHeight: 2.1, letterSpacing: '0.04em' } as const

// 見出し
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        fontFamily: SERIF,
        fontWeight: 500,
        fontSize: 'clamp(18px,2.4vw,22px)',
        letterSpacing: '0.1em',
        lineHeight: 1.7,
        marginBottom: '20px',
      }}
    >
      {children}
    </h3>
  )
}

// 項目名と内容を並べる定義リスト（幅が狭いときは縦に積む）
function DefinitionList({ rows }: { rows: [string, string][] }) {
  return (
    <dl style={{ margin: 0 }}>
      {rows.map(([term, desc]) => (
        <div key={term} className="pt-row" style={{ borderTop: RULE, padding: '14px 0' }}>
          <dt style={{ fontSize: '13px', letterSpacing: '0.08em', color: MUTED, fontWeight: 500 }}>{term}</dt>
          <dd style={{ margin: 0, ...BODY }}>{desc}</dd>
        </div>
      ))}
    </dl>
  )
}

const blockGap = 'clamp(48px,7vw,72px)'

export function PartTimeSection() {
  return (
    <div id="part-time" style={{ maxWidth: '760px', margin: '0 auto' }}>
      <h2
        style={{
          fontFamily: SERIF,
          fontWeight: 500,
          fontSize: 'clamp(22px,3.2vw,30px)',
          letterSpacing: '0.14em',
          lineHeight: 1.7,
          textAlign: 'center',
        }}
      >
        アルバイト・パート募集
      </h2>

      {/* 強み3行 */}
      <ul
        className="pt-strengths"
        style={{ listStyle: 'none', margin: '32px 0 0', padding: 0, display: 'grid', gap: '12px' }}
      >
        {PART_TIME_STRENGTHS.map((line) => (
          <li
            key={line}
            style={{
              fontFamily: SERIF,
              fontSize: '15px',
              letterSpacing: '0.08em',
              lineHeight: 1.8,
              textAlign: 'center',
              padding: '16px 12px',
              border: RULE,
              background: 'color-mix(in srgb, var(--ink) 2%, var(--bg))',
            }}
          >
            {line}
          </li>
        ))}
      </ul>

      <div style={{ marginTop: '32px' }}>
        {PART_TIME_SHOP_INTRO.map((line) => (
          <p key={line} style={{ ...BODY, marginBottom: '8px' }}>
            {line}
          </p>
        ))}
      </div>

      {/* 3枠の募集要項と応募 */}
      <section style={{ marginTop: blockGap }}>
        <SectionTitle>募集する3つの枠</SectionTitle>
        <p style={{ ...BODY, marginTop: '-8px', marginBottom: '20px' }}>{PART_TIME_SALARY_NOTE}</p>
        <div style={{ display: 'grid', gap: '28px' }}>
          {PART_TIME_SLOTS.map((slot) => (
            <article
              key={slot.id}
              style={{
                border: RULE,
                background: 'color-mix(in srgb, var(--ink) 2%, var(--bg))',
                padding: 'clamp(22px,3.4vw,36px)',
              }}
            >
              <h4
                style={{
                  fontFamily: SERIF,
                  fontWeight: 500,
                  fontSize: 'clamp(16px,2.2vw,19px)',
                  letterSpacing: '0.08em',
                  lineHeight: 1.8,
                  marginBottom: '12px',
                }}
              >
                {slot.title}
              </h4>
              <DefinitionList
                rows={[
                  ['給与', formatHourly(slot)],
                  ['勤務時間', slot.hours],
                  ...slot.extraRows,
                ]}
              />
              <a
                href={slot.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`応募する（Airワーク）：${slot.title}。別のタブで開きます`}
                className="pt-apply"
                style={{
                  display: 'block',
                  marginTop: '20px',
                  padding: '14px 20px',
                  textAlign: 'center',
                  background: 'var(--ink)',
                  color: 'var(--bg)',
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

      {/* 1日の流れ */}
      <section style={{ marginTop: blockGap }}>
        <SectionTitle>1日の流れ</SectionTitle>
        <dl style={{ margin: 0 }}>
          {PART_TIME_SLOTS.map((slot) => (
            <div key={slot.id} className="pt-row" style={{ borderTop: RULE, padding: '14px 0' }}>
              <dt style={{ fontSize: '13px', letterSpacing: '0.08em', color: MUTED, fontWeight: 500 }}>
                {slot.shortName}
              </dt>
              <dd style={{ margin: 0, ...BODY }}>
                {slot.flow.map((line) => (
                  <span key={line} style={{ display: 'block' }}>
                    {line}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 条件の詳細 */}
      <section style={{ marginTop: blockGap }}>
        <SectionTitle>仕事内容</SectionTitle>
        <ul style={{ margin: 0, paddingLeft: '1.2em', ...BODY }}>
          {PART_TIME_WORK.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div style={{ marginTop: '16px' }}>
          {PART_TIME_WORK_NOTES.map((line) => (
            <p key={line} style={BODY}>
              {line}
            </p>
          ))}
        </div>
      </section>

      <section style={{ marginTop: blockGap }}>
        <SectionTitle>募集要項</SectionTitle>
        <DefinitionList rows={PART_TIME_BASICS} />
      </section>

      <section style={{ marginTop: blockGap }}>
        <SectionTitle>待遇</SectionTitle>
        {PART_TIME_BENEFITS.map((line) => (
          <p key={line} style={{ ...BODY, marginBottom: '8px' }}>
            {line}
          </p>
        ))}
      </section>

      <section style={{ marginTop: blockGap }}>
        <SectionTitle>契約と条件</SectionTitle>
        <DefinitionList rows={PART_TIME_TERMS} />
      </section>

      {/* 応募の前に（質問と答え） */}
      <section style={{ marginTop: blockGap }}>
        <SectionTitle>応募の前に</SectionTitle>
        <dl style={{ margin: 0 }}>
          {PART_TIME_FAQ.map(({ q, a }) => (
            <div key={q} style={{ borderTop: RULE, padding: '16px 0' }}>
              <dt style={{ fontFamily: SERIF, fontSize: '15px', letterSpacing: '0.06em', lineHeight: 1.8 }}>{q}</dt>
              <dd style={{ margin: '6px 0 0', ...BODY, color: MUTED }}>{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 項目名と内容の並び（幅があるときは横、狭いときは縦）・強み3行・応募ボタンのホバー */}
      <style>{`
        .pt-row { display: grid; grid-template-columns: 9em 1fr; gap: 16px; }
        .pt-strengths { grid-template-columns: repeat(3, 1fr); }
        @media (max-width: 560px) {
          .pt-row { grid-template-columns: 1fr; gap: 2px; }
          .pt-strengths { grid-template-columns: 1fr; }
        }
        .pt-apply { transition: opacity .3s; }
        .pt-apply:hover { opacity: .75; }
      `}</style>
    </div>
  )
}
