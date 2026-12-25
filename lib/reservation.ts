// ホールケーキ予約サイト（Square Online）への案内。
// リンクの出し入れはこのファイルだけで管理する（Footer・/shop・トップのギフト欄が使う）。
//
// 表示スイッチ：環境変数 NEXT_PUBLIC_SHOW_HALLCAKE_RESERVE を 'true' にしたときだけリンクを出す。
//   未設定・それ以外＝非表示。予約サイトが公開されるまではリンク先が404になるため、
//   予約サイトを公開してから Vercel の環境変数を 'true' にして再デプロイする（コード変更は不要）。
//   NEXT_PUBLIC_ の値はビルド時に埋め込まれるため、変更後は再デプロイが必要。
export const SHOW_HALLCAKE_RESERVE: boolean =
  process.env.NEXT_PUBLIC_SHOW_HALLCAKE_RESERVE === 'true'

export const RESERVATION_URL = 'https://grace-hallcake-reserve.square.site'
// HPから予約サイトへ入るリンクは、ナビ・本文・フッターすべてこの RESERVATION_ENTRY_URL を使う。
// 店舗（ロケーション）を指定して通常店舗を開く（指定が無いと、以前に選んだ店舗が引き継がれることがあるため）。
// 注意：特商法ページ（RESERVATION_LEGAL_URL）はこの定数を使わない。
export const RESERVATION_LOCATION_QUERY = '/?location=L0NRSWFK7T8WG'
export const RESERVATION_ENTRY_URL = `${RESERVATION_URL}${RESERVATION_LOCATION_QUERY}`
export const RESERVATION_LABEL = 'ホールケーキのご予約'
// 予約サイト側の「特定商取引法に基づく表記」ページ（2026-11-07 実際に開いて確認。タイトル「特定商取引法に基づく表記 | ホールケーキのご予約」）。
// HPの /terms はオンラインストア（配送販売）用の表のため、ホールケーキのご予約はこちらへ案内する（/terms が使う）。
export const RESERVATION_LEGAL_URL = `${RESERVATION_URL}/s/transaction-policy`
export const RESERVATION_LEGAL_LABEL = '特定商取引法に基づく表記'
// 受付の条件（予約サイトの特定商取引法表記「申込みの有効期限」と同じ内容）
export const RESERVATION_NOTE = 'お受け取り希望日の3暦日前の19:30までにご予約ください（例：土曜日のお受け取りは水曜日の19:30まで）。店頭でのお受け取りです。'
