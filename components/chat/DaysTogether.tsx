function daysSince(dateStr: string): number | null {
  const anniversary = new Date(dateStr)
  if (Number.isNaN(anniversary.getTime())) return null
  const now = new Date()
  const msPerDay = 24 * 60 * 60 * 1000
  const diff = Math.floor((now.getTime() - anniversary.getTime()) / msPerDay)
  return diff >= 0 ? diff : null
}

export default function DaysTogether() {
  const anniversary = process.env.NEXT_PUBLIC_ANNIVERSARY_DATE
  if (!anniversary) return null

  const days = daysSince(anniversary)
  if (days === null) return null

  return (
    <span className="text-xs font-normal text-pink-300/80">
      {days} {days === 1 ? 'day' : 'days'} together
    </span>
  )
}
