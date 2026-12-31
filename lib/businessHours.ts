// 通常営業時間（ここが唯一の正本）。判定は端末の設定に関わらず日本時間で行う。
// 2027-01-02 までは 9:30〜19:30、2027-01-03 からは 9:30〜19:00。
// 根拠：2026-12-21 河村決定（決裁ログ 43dac4b0e2728155af73cd105f8303ea）
// 年末年始の特別営業時間は lib/specialHours.ts にある。
// 予約締切（受取日の2暦日前19:30）は営業時間とは別の決まりなので、ここには含めない。

// この日（日本時間）の 0:00 から新しい閉店時刻に切り替える
export const NEW_HOURS_FROM = '2027-01-03'

// open・close は 0:00 からの分
export type RegularHours = {
  open: number
  close: number
  openLabel: string
  closeLabel: string
}

const HOURS_UNTIL_20270102: RegularHours = {
  open: 9 * 60 + 30, close: 19 * 60 + 30, openLabel: '9:30', closeLabel: '19:30',
}
const HOURS_FROM_20270103: RegularHours = {
  open: 9 * 60 + 30, close: 19 * 60, openLabel: '9:30', closeLabel: '19:00',
}

/** 日本時間（UTC+9・夏時間なし）の日付と、0:00 からの分を返す */
export function getJstDateTime(now: Date = new Date()): { date: string; minutes: number } {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  return {
    date: jst.toISOString().slice(0, 10),
    minutes: jst.getUTCHours() * 60 + jst.getUTCMinutes(),
  }
}

/** その時点の通常営業時間（同じ期間なら同じオブジェクトを返す） */
export function getRegularHours(now: Date = new Date()): RegularHours {
  return getJstDateTime(now).date >= NEW_HOURS_FROM ? HOURS_FROM_20270103 : HOURS_UNTIL_20270102
}

/** 通常営業日の「営業中」判定 */
export function isRegularOpen(now: Date = new Date()): boolean {
  const { minutes } = getJstDateTime(now)
  const { open, close } = getRegularHours(now)
  return minutes >= open && minutes < close
}
