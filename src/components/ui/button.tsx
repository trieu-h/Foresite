import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        "green-solid":
          "bg-green-100 text-green-800 text-[16px] font-medium hover:bg-green-300 active:bg-green-900 active:text-green-100 active:scale-90",
        "green-ghost":
          "text-green-800 text-[16px] font-medium hover:bg-green-300 active:bg-green-900 active:text-green-100 active:scale-90",
        "gray-icon":
          "text-gray-800 hover:[&_svg]:[stroke-width:2.75] active:scale-90",
        "circular-icon":
          "bg-white border border-gray-200 p-4 rounded-full w-[54px] h-[54px] text-green-800 font-[600] hover:shadow-[0px_0px_12px_0px_#00000033] active:bg-green-800 active:text-green-100 active:scale-90",
        "circular-green":
          "bg-green-800 text-white rounded-[100px] w-[36px] h-[36px] hover:bg-green-900 active:scale-90",
        "dual-button":
          "bg-white text-green-800 hover:bg-green-300 active:scale-90 w-[54px] h-[54px] aria-pressed:bg-green-800 aria-pressed:text-white aria-pressed:hover:bg-green-800",
        "pill":
          "rounded-full text-neutral-900 font-medium transition-colors hover:bg-neutral-100 aria-pressed:bg-neutral-200 aria-pressed:hover:bg-neutral-200"
      },
      size: {
        default: "px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
