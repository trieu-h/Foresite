import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from 'cn'

type DropdownOption<T extends string> = {
  value: T
  label: string
}

type DropdownVariant = 'compact' | 'labeled'

type DropdownProps<T extends string> = {
  value: T
  options: readonly DropdownOption<T>[]
  onChange: (value: T) => void
  ariaLabel: string
  label?: string
  variant?: DropdownVariant
}

const STYLES: Record<
  DropdownVariant,
  {
    wrapper: string
    openWrapper: string
    trigger: string
    closedTrigger: string
    label: string
    value: string
    option: string
    chevronSize: number
  }
> = {
  compact: {
    wrapper: 'rounded-lg bg-gray-100 py-1',
    openWrapper: '',
    trigger: 'gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-gray-800',
    closedTrigger: '',
    label: '',
    value: '',
    option: 'px-3.5 py-1.5 text-[13px] font-medium text-gray-800 hover:bg-gray-200',
    chevronSize: 18,
  },
  labeled: {
    wrapper: 'mt-3 overflow-hidden rounded-lg',
    openWrapper: 'bg-gray-100',
    trigger: 'rounded-lg p-2 text-[16px] transition-colors',
    closedTrigger: 'hover:bg-gray-300',
    label: 'text-[16px] font-medium text-gray-800',
    value: 'font-medium text-green-800',
    option: 'px-2 pt-1 pb-2 text-[16px] font-medium text-gray-800 hover:bg-gray-200',
    chevronSize: 20,
  },
}

function Dropdown<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  label,
  variant = 'compact',
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value
  const styles = STYLES[variant]

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={dropdownRef} className={cn(styles.wrapper, open && styles.openWrapper)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'flex w-full items-center justify-between text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700',
          styles.trigger,
          !open && styles.closedTrigger,
        )}
      >
        {label ? (
          <>
            <span className={styles.label}>{label}</span>
            <span className={cn('flex items-center gap-2 whitespace-nowrap', styles.value)}>
              {selectedLabel}
              {open ? (
                <ChevronUp
                  className="shrink-0 text-green-800"
                  size={styles.chevronSize}
                  aria-hidden
                />
              ) : (
                <ChevronDown
                  className="shrink-0 text-green-800"
                  size={styles.chevronSize}
                  aria-hidden
                />
              )}
            </span>
          </>
        ) : (
          <>
            <span className={cn('whitespace-nowrap', styles.value)}>{selectedLabel}</span>
            {open ? (
              <ChevronUp
                className="shrink-0 text-green-800"
                size={styles.chevronSize}
                aria-hidden
              />
            ) : (
              <ChevronDown
                className="shrink-0 text-green-800"
                size={styles.chevronSize}
                aria-hidden
              />
            )}
          </>
        )}
      </button>

      <div id={listId} role="listbox" aria-label={ariaLabel} hidden={!open}>
        {options.map((option) =>
          option.value === value ? null : (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
              className={cn(
                'flex w-full items-center text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-700',
                styles.option,
              )}
            >
              {option.label}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

export { Dropdown }
