import { useMemo } from 'react'

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_NAMES_UPPER = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function getDaysInMonth(monthIndex, year) {
  if (monthIndex === 1) {
    return isLeapYear(year) ? 29 : 28
  }
  return DAYS_IN_MONTH[monthIndex]
}

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date - start
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

/** Build a 7-column grid for one month: each cell is null or { day, type } */
function buildMonthGrid(monthIndex, year, dayOfYearByDate) {
  const daysInMonth = getDaysInMonth(monthIndex, year)
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay() // 0 = Sun
  const cells = []

  // Leading empty cells so day 1 falls on the right weekday
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, monthIndex, d)
    const dayOfYear = getDayOfYear(date)
    const type = dayOfYearByDate[dayOfYear] ?? 'future'
    cells.push({ day: d, type })
  }

  // Chunk into rows of 7
  const rows = []
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7))
  }
  return rows
}

export default function YearCalendar() {
  const { year, today, daysLeft, percentElapsed, monthGrids } = useMemo(() => {
    const now = new Date()
    const year = now.getFullYear()
    const totalDays = isLeapYear(year) ? 366 : 365
    const dayOfYearToday = getDayOfYear(now)
    const daysLeft = totalDays - dayOfYearToday
    const percentElapsed = Math.round((dayOfYearToday / totalDays) * 100)

    let runningDay = 0
    const dayOfYearByDate = {}
    for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
      const daysInMonth = getDaysInMonth(monthIndex, year)
      for (let d = 1; d <= daysInMonth; d++) {
        runningDay++
        const type = runningDay < dayOfYearToday ? 'past' : runningDay === dayOfYearToday ? 'current' : 'future'
        dayOfYearByDate[runningDay] = type
      }
    }

    const monthGrids = MONTH_NAMES.map((_, monthIndex) => ({
      name: MONTH_NAMES[monthIndex],
      nameUpper: MONTH_NAMES_UPPER[monthIndex],
      rows: buildMonthGrid(monthIndex, year, dayOfYearByDate),
    }))

    return {
      year,
      today: now,
      daysLeft,
      percentElapsed,
      monthGrids,
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-4xl">
        {/* Title: Year in progress {year} */}
        <h1 className="text-center text-gray-300 text-lg font-medium mb-8">
          Year in progress {year}
        </h1>

        {/* Calendar grid: 4 rows x 3 columns (like second design) */}
        <div className="grid grid-cols-3 gap-x-4 gap-y-6 mb-10">
          {monthGrids.map((month) => (
            <div key={month.name} className="flex flex-col items-center">
              <span className="text-gray-300 text-xs font-medium mb-4 block tracking-wide">
                {month.nameUpper}
              </span>
              {/* Day-of-week labels: mobile shows first letter, tablet+ shows full label */}
              <div className="grid grid-cols-7 gap-0.5 w-full max-w-[160px] mb-1">
                {DAY_LABELS.map((label) => (
                  <span
                    key={label}
                    className="text-gray-500 font-medium text-center"
                  >
                    <span>{label.charAt(0)}</span>
    
                  </span>
                ))}
              </div>
              {/* Dots in 7-column grid (aligned by weekday) */}
              <div className="w-full max-w-[160px]">
                {month.rows.map((row, rowIndex) => (
                  <div
                    key={rowIndex}
                    className="grid grid-cols-7 gap-0.5"
                  >
                    {row.map((cell, colIndex) => (
                      <div key={colIndex} className="flex justify-center items-center min-h-[12px]">
                        {cell ? (
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              cell.type === 'past'
                                ? 'bg-white'
                                : cell.type === 'current'
                                  ? 'bg-orange-500'
                                  : 'bg-gray-600'
                            }`}
                            title={
                              cell.type === 'current'
                                ? `Today (${month.name} ${cell.day})`
                                : `${month.name} ${cell.day}`
                            }
                          />
                        ) : (
                          <span className="w-2 h-2 shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Progress: Xd left · Y% (first design style) */}
        <div className="flex items-center justify-center gap-2 text-sm">
          <span className="text-orange-500 font-medium">
            {daysLeft}d left
          </span>
          <span className="text-gray-400">·</span>
          <span className="text-orange-500 font-medium">
            {percentElapsed}%
          </span>
        </div>

        <p className="text-center text-gray-500 text-xs mt-3">
          {today.toLocaleDateString('en-US', { dateStyle: 'long' })}
        </p>
      </div>
    </div>
  )
}
