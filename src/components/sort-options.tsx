import { Button } from '@/components/ui/button'

const sortByOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'forecasted', label: 'Recently Forecasted' },
  { value: 'updated', label: 'Recently Updated' },
  { value: 'viewed', label: 'Recently Viewed' },
  { value: 'nearest', label: 'Nearest to you' },
]

type SortOptionsProps = {
  sortBy: string
  sortOrder: 'asc' | 'desc'
  onSortByChange: (value: string) => void
  onSortOrderChange: (value: 'asc' | 'desc') => void
}

function SortOptions({
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderChange,
}: SortOptionsProps) {
  return (
    <div>
      <p className="text-[16px] font-semibold tracking-tight text-gray-800">Sort Options</p>

      <div className="mt-5 flex items-center gap-2">
        {(['asc', 'desc'] as const).map((order) => (
          <Button
            key={order}
            variant="pill"
            aria-pressed={sortOrder === order}
            onClick={() => onSortOrderChange(order)}
            className="py-1.5"
          >
            {order === 'asc' ? 'A-Z' : 'Z-A'}
          </Button>
        ))}
      </div>

      <div className="-mx-3 my-4 h-px bg-gray-100" />

      <div className="flex flex-col gap-1">
        {sortByOptions.map((option) => (
          <Button
            key={option.value}
            variant="pill"
            aria-pressed={sortBy === option.value}
            onClick={() => onSortByChange(option.value)}
            className="self-start"
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

export { SortOptions }
