import { type Dispatch, type SetStateAction } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Dropdown } from '@/components/ui/dropdown'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const CREATED_BY_OPTIONS = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'you', label: 'You' },
] as const

function formatDate(date: Date) {
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()} ${date.getFullYear()}`
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export type FilterOptionsState = {
  saved: boolean
  uploaded: boolean
  dateEnabled: boolean
  start: Date | null
  end: Date | null
  view: Date
  createdBy: 'everyone' | 'you'
}

type FilterOptionsProps = {
  value: FilterOptionsState
  onChange: Dispatch<SetStateAction<FilterOptionsState>>
}

function FilterOptions({ value, onChange }: FilterOptionsProps) {
  const { saved, uploaded, dateEnabled, start, end, view, createdBy } = value
  const update = (patch: Partial<FilterOptionsState>) =>
    onChange((prev) => ({ ...prev, ...patch }))

  const year = view.getFullYear()
  const month = view.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: { date: Date; current: boolean }[] = []
  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ date: new Date(year, month, i - firstWeekday + 1), current: false })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ date: new Date(year, month, day), current: true })
  }
  let trailing = 1
  while (cells.length % 7 !== 0) {
    cells.push({ date: new Date(year, month + 1, trailing++), current: false })
  }

  const changeMonth = (delta: number) => {
    update({ view: new Date(year, month + delta, 1) })
  }

  const selectDay = (date: Date) => {
    if (!start || (start && end)) {
      update({ start: date, end: null })
      return
    }
    if (date.getTime() < start.getTime()) {
      update({ start: date, end: null })
      return
    }
    update({ end: date })
  }

  return (
    <div>
      <p className="text-[16px] font-semibold text-gray-800">Filter Options</p>

      <div className="mt-5 flex items-center gap-1">
        <Button
          variant="pill"
          aria-pressed={saved}
          onClick={() => update({ saved: !saved })}
        >
          Saved
        </Button>
        <Button
          variant="pill"
          aria-pressed={uploaded}
          onClick={() => update({ uploaded: !uploaded })}
        >
          Uploaded
        </Button>
      </div>

      <div className="-mx-3 my-3 h-px bg-gray-100" />

      <button
        type="button"
        onClick={() => update({ dateEnabled: !dateEnabled })}
        className={cn(
          'group flex w-full items-center justify-between rounded-lg p-2 rounded-[100px] text-left transition-colors',
          dateEnabled ? 'bg-gray-100' : 'hover:bg-gray-300'
        )}
      >
        <span className="text-[16px] font-medium text-gray-800">Date Created</span>
        <span
          className={cn(
            'text-[16px] font-medium transition-colors group-hover:text-gray-800',
            dateEnabled ? 'font-semibold text-green-800' : 'text-gray-400'
          )}
        >
          {dateEnabled ? 'Date Set' : 'No date set'}
        </span>
      </button>

      {dateEnabled && (
        <>
          <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
            <div className="flex items-center justify-between p-2">
              <span className="text-[16px] font-medium text-gray-800">Start</span>
              <span
                className={cn(
                  'text-[16px]',
                  start ? 'text-blue-500' : 'text-gray-400'
                )}
              >
                {start ? formatDate(start) : 'Not set'}
              </span>
            </div>
            <div className="mx-2 h-px bg-gray-100" />
            <div className="flex items-center justify-between p-2">
              <span className="text-[16px] font-medium text-gray-800">End</span>
              <span
                className={cn(
                  'text-[16px]',
                  end ? 'text-green-500' : 'text-gray-400'
                )}
              >
                {end ? formatDate(end) : 'Not set'}
              </span>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between px-1">
              <Button
                variant="ghost-icon"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
              >
                <ChevronLeft size={20} />
              </Button>
              <span className="text-[16px] font-medium text-green-800">
                {MONTHS[month]} {year}
              </span>
              <Button
                variant="ghost-icon"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
              >
                <ChevronRight size={20} />
              </Button>
            </div>

            <div className="mt-1 grid grid-cols-7">
              {WEEKDAYS.map((weekday) => (
                <div
                  key={weekday}
                  className="flex h-8 items-center justify-center text-sm text-green-800"
                >
                  {weekday}
                </div>
              ))}
              {cells.map(({ date, current }) => {
                const selectedStart = start ? isSameDay(date, start) : false
                const selectedEnd = end ? isSameDay(date, end) : false
                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    disabled={!current}
                    onClick={() => selectDay(date)}
                    className={cn(
                      'mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-medium transition-colors',
                      !current && 'text-gray-300',
                      current && !selectedStart && !selectedEnd && 'text-gray-800 hover:bg-gray-100',
                      selectedStart && 'bg-blue-500 text-white',
                      selectedEnd && 'bg-green-500 text-white'
                    )}
                  >
                    {date.getDate()}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}

      <Dropdown
        value={createdBy}
        options={CREATED_BY_OPTIONS}
        onChange={(next) => update({ createdBy: next })}
        label="Created By"
        ariaLabel="Created By"
        variant="labeled"
      />
    </div>
  )
}

export { FilterOptions }
