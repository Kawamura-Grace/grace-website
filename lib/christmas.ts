// クリスマスケーキ予約の案内（トップのバナー用）。2026-11-02 追加
// 予約サイトの直リンク（店舗選択なしでクリスマス店舗に入る）。ホールケーキ用の RESERVATION_URL とは別
export const XMAS_RESERVE_URL = 'https://grace-hallcake-reserve.square.site/?location=LJGYR5RMH5BHF'

// バナーの表示スイッチ
export const SHOW_XMAS_BANNER = true

// 予定より早く受付を終了するときは false にする
export const XMAS_RESERVATIONS_OPEN = false

export function isChristmasReservationOpen(now = new Date()): boolean {
  // 最終受取日の翌日、日本時間の12月26日0時に終了する
  return XMAS_RESERVATIONS_OPEN && now.getTime() < Date.parse('2026-12-26T00:00:00+09:00')
}

// 掲載する3品（売価・上限数・アレルゲンは載せない：2026-10-22決裁）
// name の「|」は、バナーで語の途中で改行しないための区切り位置（表示では消える）
export const XMAS_ITEMS = [
  { name: '苺の|クリスマスケーキ', src: '/photos/xmas_strawberry_1.webp' },
  { name: 'ブッシュドノエル', src: '/photos/xmas_buche_1.webp' },
  { name: '苺とピスタチオの|クリスマス|ミルフィーユ', src: '/photos/xmas_millefeuille_1.webp' },
] as const

// ===== 紹介ページ（/christmas）用 =====
// 売価は河村さんの今回の指示（2026-11-02）による例外。サイト全体は価格を載せない方針（2026-10-13）だが、このページだけ載せる。
// 出典：08_商品・製造/_作業ログ/2026-11-01_クリスマス3品_仕様と原価計算.md 冒頭の表（売価・税込・確定）
// 説明文：03_マーケティング・販促/_作業ログ/2026-11-02_クリスマス予約開始_告知確定版.md
export const XMAS_DETAILS = [
  {
    name: '苺のクリスマスケーキ',
    photos: [
      { src: '/photos/xmas_strawberry_1.webp', alt: '苺のクリスマスケーキ' },
      { src: '/photos/xmas_strawberry_2.webp', alt: '苺のクリスマスケーキを真上に近い角度から見たところ' },
      { src: '/photos/xmas_strawberry_3.webp', alt: '苺のクリスマスケーキを横から近づいて見たところ' },
    ],
    text: '本和香糖を使った、やわらかく優しい甘さのスポンジの間に、5mmにスライスした苺をはさみ、クリームで仕上げました。',
    sizes: [
      { label: '5号（直径15cm）', price: '6,900円' },
      { label: '6号（直径18cm）', price: '7,900円' },
      { label: '7号（直径21cm）', price: '8,900円' },
    ],
  },
  {
    name: 'ブッシュドノエル',
    photos: [
      { src: '/photos/xmas_buche_1.webp', alt: 'ブッシュドノエル' },
      { src: '/photos/xmas_buche_2.webp', alt: 'ブッシュドノエルを別の角度から見たところ' },
      { src: '/photos/xmas_buche_3.webp', alt: 'ブッシュドノエルの端の年輪の模様' },
    ],
    text: 'アールグレイとミルクチョコレートのロール生地に、オレンジとバナナを合わせています。',
    sizes: [{ label: '18×10cm', price: '7,900円' }],
  },
  {
    name: '苺とピスタチオのクリスマスミルフィーユ',
    photos: [
      { src: '/photos/xmas_millefeuille_1.webp', alt: '苺とピスタチオのクリスマスミルフィーユ' },
      { src: '/photos/xmas_millefeuille_2.webp', alt: 'ミルフィーユの断面。ピスタチオのクリームと苺が重なっている' },
      { src: '/photos/xmas_millefeuille_3.webp', alt: 'スタンドに載せたミルフィーユの全体' },
    ],
    text: '3枚のパイの間に、ピスタチオのクリームと半分に切った苺を重ねました。',
    sizes: [{ label: '10×18cm', price: '11,000円' }],
  },
] as const

// 受付終了の案内（河村さん決裁 2026-11-02：お客様には日付を出さず、数量限定で数に達しだい終了とだけ書く。Square商品ページと一字一句同じ文。店頭の自由販売は今は書かない）
export const XMAS_LIMIT_NOTE = '数量限定のため、ご用意した数に達しだい、その時点で受付を終了します。'
