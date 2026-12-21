import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        "default":
          "bg-primary text-primary-foreground hover:bg-primary/90",
        "green-solid":
          "bg-green-100 text-green-800 text-[16px] font-medium hover:bg-green-300 active:bg-green-900 active:text-green-100 active:scale-90",
        "green-ghost":
          "text-green-800 text-[16px] font-medium hover:bg-green-300 active:bg-green-900 active:text-green-100 active:scale-90",
        "gray-icon":
          "text-gray-800 hover:[&_svg]:[stroke-width:2.75] active:scale-90",
        "gray-button-2":
          "shrink-0 rounded-full text-gray-400 hover:text-gray-600",
        "circular-icon":
          "bg-white border border-gray-200 p-4 rounded-full w-[54px] h-[54px] text-green-800 font-[600] hover:shadow-[0px_0px_12px_0px_#00000033] active:bg-green-800 active:text-green-100 active:scale-90",
        "circular-green":
          "bg-green-800 text-white rounded-[100px] w-[36px] h-[36px] hover:bg-green-900 active:scale-90",
        "dual-button":
          "bg-white text-green-800 hover:bg-green-300 active:scale-90 w-[54px] h-[54px] aria-pressed:bg-green-800 aria-pressed:text-white aria-pressed:hover:bg-green-800",
        "pill":
          "rounded-full text-gray-800 font-medium text-[16px] transition-colors hover:bg-gray-300 aria-pressed:bg-gray-100 aria-pressed:hover:bg-gray-300",
        "ghost-icon":
          "rounded-full text-green-800 transition-colors hover:bg-gray-300 size-7"
      },
      size: {
        default: "px-4 py-2 has-[>svg]:px-3",
        noPadding: "p-0",
      },
    },
    compoundVariants: [
      { variant: "pill", class: "p-2" },
      { variant: "gray-button-2", class: "p-0 has-[>svg]:px-0" },
    ],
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
