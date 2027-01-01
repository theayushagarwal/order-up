import { useEffect, useState } from 'react'
import { toDateText } from '../store/dates'

/** Today's date as text. It changes by itself when the page stays open past midnight. */
export function useToday(): string {
  const [today, setToday] = useState(() => toDateText(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setToday(toDateText(new Date())), 60_000)
    return () => clearInterval(timer)
  }, [])
  return today
}
