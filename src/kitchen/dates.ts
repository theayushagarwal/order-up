// Deadlines are plain "YYYY-MM-DD" text in the user's own time zone.

export function toDateText(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function addDays(dateText: string, days: number): string {
  const [year, month, day] = dateText.split('-').map(Number)
  return toDateText(new Date(year, month - 1, day + days))
}

export function dueLabel(deadline: string, today: string): string {
  if (deadline === today) return 'Today'
  if (deadline === addDays(today, 1)) return 'Tomorrow'
  if (deadline === addDays(today, -1)) return 'Yesterday'
  const [year, month, day] = deadline.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' })
  const monthName = date.toLocaleDateString('en-GB', { month: 'short' })
  return `${weekday} ${day} ${monthName}`
}
