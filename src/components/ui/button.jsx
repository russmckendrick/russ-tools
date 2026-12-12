import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  cn(
    "rt-tap inline-flex items-center justify-center gap-1.5 whitespace-nowrap",
    "text-body-sm font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-140 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0"
  ),
  {
    variants: {
      variant: {
        default:
          "rounded-md border border-on-surface bg-primary text-on-primary shadow-press hover:bg-primary-hover active:translate-y-px active:shadow-none",
        // `on-status`, not `on-primary`. The ink on a status fill flips with
        // the theme — graphite on the bright dark hue, white on the deep
        // light one — while the accent's ink is graphite in both.
        destructive:
          "rounded-md border border-transparent bg-error text-on-status hover:brightness-110 active:translate-y-px",
        outline:
          "rounded-md border border-outline-strong bg-transparent text-on-surface hover:bg-surface-inset active:translate-y-px",
        secondary:
          "rounded-md border border-outline-strong bg-surface-raised text-on-surface hover:bg-surface-inset active:translate-y-px",
        ghost: "rounded-md text-on-surface-muted hover:bg-surface-inset hover:text-on-surface",
        // `primary-text`, never `primary`: the raw accent as text is ~1.6:1
        // on the paper ground.
        link: "text-primary-text underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-[15px] py-2",
        sm: "h-8 rounded-md px-2.5 text-body-sm",
        lg: "h-10 px-[18px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
