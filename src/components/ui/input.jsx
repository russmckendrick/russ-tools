import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "rt-field block h-9 w-full px-3 py-1.5 font-mono text-data-md",
        "file:border-0 file:bg-transparent file:text-body-sm file:font-medium file:text-on-surface",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = "Input"

export { Input }
