import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import { cn } from "@/lib/utils"

const Switch = React.forwardRef(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    className={cn(
      "peer relative inline-flex h-6 w-10 shrink-0 cursor-pointer after:absolute after:-inset-x-0.5 after:-inset-y-2.5 after:content-[''] items-center rounded-full border border-outline-strong transition-colors data-[state=checked]:border-on-primary disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-surface-raised",
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitives.Thumb
      className="pointer-events-none block size-4 rounded-full bg-on-surface-muted transition-transform data-[state=checked]:translate-x-[19px] data-[state=checked]:bg-on-primary data-[state=unchecked]:translate-x-[3px]"
    />
  </SwitchPrimitives.Root>
))
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }