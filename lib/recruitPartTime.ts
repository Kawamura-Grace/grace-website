// アルバイト・パート募集（3枠）のデータ
// 正本: Grace/09_採用・組織/_作業ログ/2026-12-23_飲食店ドットコム_掲載原稿_下書き.md
// 営業時間の根拠: Grace/CLAUDE.md「店舗稼働時間」（製造開始8:00・開店9:30、年末年始の特例）
// 画面（components/recruit/PartTimeSection.tsx）と JobPosting(JSON-LD) の両方がこのデータを使う。
// 条件を変えるときはここだけを直し、Airワークの求人ページと文面を揃えること。

// 土日祝・平日の朝は同じ求人ページ、平日の夕方は別の求人ページ
const APPLY_URL_WEEKEND_AND_MORNING = 'https://arwrk.net/recruit/grace-patisserie/11635423/'
const APPLY_URL_EVENING = 'https://arwrk.net/recruit/grace-patisserie/14842237/'

export interface PartTimeSlot {
  id: 'weekend' | 'weekday-morning' | 'weekday-evening'
  // 枠の短い呼び名（1日の流れの見出しに使う）
  shortName: string
  title: string
  // 時給（円）
  hourlyMin: number
  hourlyMax: number
  // 勤務時間（画面表示。JSON-LD の description にも同じ文を使う）
  hours: string
  // 1日の流れ（1〜3行）
  flow: string[]
  // 枠ごとの補足行（[項目, 内容]）
  extraRows: [string, string][]
  // Airワークの求人ID（JSON-LD の identifier）
  identifier: string
  applyUrl: string
}

export const PART_TIME_SLOTS: PartTimeSlot[] = [
  {
    id: 'weekend',
    shortName: '土日祝',
    title: '土日祝のケーキ・焼き菓子の製造・販売スタッフ',
    hourlyMin: 1250,
    hourlyMax: 1350,
    hours:
      '土日祝の8:00〜19:30の間で、1日4〜8時間（時間は相談）。週1〜2日、土日のどちらか一方でも可。隔週の勤務や、日曜の8:00〜13:00だけでも可。シフトは毎月、希望を聞いて決めます',
    flow: [
      '8:00〜9:30は、開店前の仕込みの手伝いとケーキの陳列。',
      '9:30の開店からは、接客とレジが中心です。',
    ],
    extraRows: [],
    identifier: '11635423',
    applyUrl: APPLY_URL_WEEKEND_AND_MORNING,
  },
  {
    id: 'weekday-morning',
    shortName: '平日の朝',
    title: '平日の朝のケーキ・焼き菓子の製造・販売スタッフ',
    hourlyMin: 1200,
    hourlyMax: 1350,
    hours: '平日の8:00〜13:00（1日5時間）。週3日程度で、曜日は相談。シフトは毎月、希望を聞いて決めます',
    flow: [
      '8:00〜9:30は、開店前の仕込みの手伝いとケーキの陳列。',
      '9:30の開店からは、接客とレジが中心です。13:00まで。',
    ],
    extraRows: [],
    identifier: '11635423',
    applyUrl: APPLY_URL_WEEKEND_AND_MORNING,
  },
  {
    id: 'weekday-evening',
    shortName: '平日の夕方',
    title: '平日の夕方のケーキ・焼き菓子の販売・接客スタッフ',
    hourlyMin: 1200,
    hourlyMax: 1350,
    hours: '平日の15:00〜19:30の間で、1日4〜4.5時間。週2〜3日。シフトは毎月、希望を聞いて決めます',
    flow: ['15:00〜19:30の間で、販売・接客とレジ、閉店作業をします。'],
    extraRows: [['仕事内容の違い', '夕方は販売・接客とレジ、閉店作業が中心（製造の補助は朝の職種が中心）']],
    identifier: '14842237',
    applyUrl: APPLY_URL_EVENING,
  },
]

// 全枠共通の給与の補足
export const PART_TIME_SALARY_NOTE =
  '繁忙期（クリスマス・年末年始・お盆・GWなど）は+50円。毎月末日締め、翌月25日払い'

// 先頭の強み3行（事実のみ）
export const PART_TIME_STRENGTHS = [
  '1日4時間から',
  '平日の朝は週3日程度で、曜日は相談',
  '未経験から教えます',
]

export const PART_TIME_SHOP_INTRO = [
  '春日井市朝宮町のパティスリー「Grace」です。2026年10月に開店しました。',
  'ケーキと焼き菓子を、店で作って売っています。ご家族へのケーキや手みやげを選びに来るお客様をお迎えするお店です。',
]

export const PART_TIME_WORK = [
  '接客、販売、レジ、包装、ラッピング',
  'お菓子の製造の補助（慣れてきたら製造も担当します）',
  '開店準備、閉店作業、清掃、洗い物',
  '商品の陳列、補充',
]

export const PART_TIME_WORK_NOTES = [
  '材料の袋など重い物を運ぶことがあります。経験がなくても一から教えます。',
  '副業・掛け持ちの方も応募できます（事前の届け出が必要です）。',
  '正社員への転換制度があります。',
]

export const PART_TIME_BASICS: [string, string][] = [
  ['雇用形態', 'アルバイト・パート'],
  ['応募資格', '高校卒業以上（高卒認定を含む）で、お菓子・パティスリーに興味がある方。経験は問いません。'],
  ['休日・休暇', '休日はシフト表で決めた出勤日以外の日です。'],
  ['応募後の流れ', '応募 → 勤務できる曜日と時間の確認 → 面接（1回・対面・個別） → 内定'],
  ['勤務地', '〒486-0846　愛知県春日井市朝宮町1-2-6（JR中央線 春日井駅から車で約9分）'],
]

export const PART_TIME_BENEFITS = [
  '通勤手当：片道1km以上で公共交通機関・自家用車等を使う方（公共交通機関は定期代で月20,000円まで、自家用車は1kmあたり15円。出勤日数が所定の半分に満たない月は日数分の実費）。自転車・徒歩は、2027年1月から対象外です。',
  '駐車場は各自で契約してください（自己負担）。',
  '制服貸与、社員割引10%、新商品の試食があります。',
]

export const PART_TIME_TERMS: [string, string][] = [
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

// 応募の前に（質問と答え）。答えは正本・店舗稼働時間・河村さん2026-12-23の回答（扶養内・面接30分・服装自由）のみ
export const PART_TIME_FAQ: { q: string; a: string }[] = [
  {
    q: '扶養内で働けますか',
    a: 'はい、扶養内で働けます。希望の日数・時間は、応募のあとの確認でお伝えください。保険の加入条件は、上の「契約と条件」の保険の項目に書いています。',
  },
  {
    q: '面接はどのように行われますか',
    a: '1回、対面、個別で、30分程度です。服装は自由です。',
  },
  {
    q: '通勤と駐車場は',
    a: '公共交通機関は定期代で月20,000円まで、自家用車は1kmあたり15円の通勤手当が出ます（片道1km以上。出勤日数が所定の半分に満たない月は日数分の実費）。駐車場は各自で契約してください（自己負担）。自転車・徒歩は、2027年1月から通勤手当の対象外です。',
  },
  {
    q: '年末年始の営業は',
    a: '12月31日は16:00閉店、1月1日は休業、1月2日は11:00〜18:00の営業です。シフトは毎月、希望を聞いて決めます。',
  },
  {
    q: '試用期間はありますか',
    a: '勤務時間で150時間、入社日から6か月、契約期間の満了のいずれか早く到来する日までです。延長はしません。条件は本採用と同じです。',
  },
  {
    q: '契約は更新されますか',
    a: '契約期間は入社日〜2027年9月30日です。更新する場合があります。更新の上限はありません。',
  },
]

// 給与の表示文（画面用）
export function formatHourly(slot: PartTimeSlot): string {
  const min = slot.hourlyMin.toLocaleString('ja-JP')
  const max = slot.hourlyMax.toLocaleString('ja-JP')
  return `時給 ${min}円〜${max}円（経験・能力により判断します）`
}

// JobPosting の description（HTML）。画面の勤務時間・給与の補足と同じ文を使う
export function buildSlotDescription(slot: PartTimeSlot): string {
  const extra = slot.extraRows.map(([, v]) => `<p>${v}</p>`).join('')
  return (
    `<p>春日井市のパティスリー「Grace」の、${slot.title}（アルバイト・パート）です。経験がなくても一から教えます。</p>` +
    `<p>仕事内容：${PART_TIME_WORK.join('、')}。</p>` +
    `<p>応募資格：${PART_TIME_BASICS[1][1]}</p>` +
    `<p>勤務時間：${slot.hours}</p>` +
    `<p>給与：${formatHourly(slot)}。${PART_TIME_SALARY_NOTE}</p>` +
    extra
  )
}
