'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { getRegularHours, type RegularHours } from '@/lib/businessHours'

// 通常営業時間を画面の部品に配る。
// 初期値はサーバーが描画した値をそのまま受け取り（表示の不一致を防ぐ）、
// 表示後は日本時間の現在日付で1分ごとに確かめ直す。
const BusinessHoursContext = createContext<RegularHours | null>(null)

export function BusinessHoursProvider({
  initial,
  children,
}: {
  initial: RegularHours
  children: React.ReactNode
}) {
  const [hours, setHours] = useState(initial)

  useEffect(() => {
    const check = () => setHours(getRegularHours())
    check()
    const timer = setInterval(check, 60_000)
    return () => clearInterval(timer)
  }, [])

  return <BusinessHoursContext.Provider value={hours}>{children}</BusinessHoursContext.Provider>
}

export function useBusinessHours(): RegularHours {
  const hours = useContext(BusinessHoursContext)
  if (!hours) throw new Error('BusinessHoursProvider の外で useBusinessHours が呼ばれました')
  return hours
}
