import type { ReactNode } from 'react'
import { Check, CircleQuestionMark } from 'lucide-react'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700'

/** Figma shows a help affordance on most labels; the copy behind it is not specified yet. */
export function HelpHint({ label }: { label: string }) {
  return (
    <button
      type="button"
      aria-label={`About ${label}`}
      className={`shrink-0 rounded-full text-gray-400 hover:text-gray-600 ${FOCUS}`}
    >
      <CircleQuestionMark className="size-4" aria-hidden />
    </button>
  )
}

export function SectionHeading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
      <span className="text-gray-900">{icon}</span>
      {children}
    </h2>
  )
}

export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex h-7 items-center justify-between">
      <span className="text-[13px] text-gray-500">{children}</span>
      {hint ? <HelpHint label={hint} /> : null}
    </div>
  )
}

export function Divider() {
  return <hr className="my-2.5 border-0 border-t border-gray-100" />
}

export interface RadioRowProps {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  children: ReactNode
  /** Bottom-left basemap card tints both labels, the panel radios only the selected one. */
  alwaysGreen?: boolean
  disabled?: boolean
}

export function RadioRow({
  name,
  value,
  checked,
  onChange,
  children,
  alwaysGreen,
  disabled,
}: RadioRowProps) {
  const tone = disabled
    ? 'text-gray-400'
    : alwaysGreen || checked
      ? 'text-green-800'
      : 'text-gray-900'
  const border = disabled
    ? 'border-gray-300'
    : alwaysGreen
      ? 'border-green-800'
      : 'border-gray-900'
  return (
    <label
      className={`flex h-7 items-center justify-between gap-3 ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <span className={`text-[15px] ${tone}`}>{children}</span>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        className={`size-4 shrink-0 appearance-none rounded-full border-2 ${border} checked:border-green-800 checked:bg-green-800 ${FOCUS}`}
      />
    </label>
  )
}

export function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
}) {
  return (
    <label className="flex h-7 cursor-pointer items-center justify-between gap-3">
      <span className="text-[15px] text-gray-500">{children}</span>
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className={`peer size-4 appearance-none rounded-[3px] border-2 border-gray-900 checked:border-green-800 checked:bg-green-800 ${FOCUS}`}
        />
        <Check
          className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100"
          strokeWidth={3}
          aria-hidden
        />
      </span>
    </label>
  )
}
