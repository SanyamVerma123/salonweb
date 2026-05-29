"use client"

import React, { forwardRef, useCallback, useMemo, useRef, useState, type JSX } from "react"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type PanInfo } from "framer-motion"
import { Check, Loader2, SendHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, ButtonProps } from "@/components/ui/button"

const DRAG_CONSTRAINTS = { left: 0, right: 155 }
const DRAG_THRESHOLD = 0.9
const BUTTON_STATES = { initial: { width: "100%" }, completed: { width: "8rem" } }
const ANIMATION_CONFIG = { spring: { type: "spring" as const, stiffness: 400, damping: 40, mass: 0.8 } }

const StatusIcon: React.FC<{ status: string }> = ({ status }) => {
  const iconMap: Record<string, JSX.Element> = useMemo(() => ({
    loading: <Loader2 className="animate-spin" size={22} />,
    success: <Check size={22} />,
    error: <Check size={22} />,
  }), [])
  if (!iconMap[status]) return null
  return <motion.div key={crypto.randomUUID()} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>{iconMap[status]}</motion.div>
}

const SlideButton = forwardRef<HTMLButtonElement, ButtonProps & { onSlideComplete?: () => void }>(
  ({ className, onSlideComplete, ...props }, ref) => {
    const [isDragging, setIsDragging] = useState(false)
    const [completed, setCompleted] = useState(false)
    const dragHandleRef = useRef<HTMLDivElement | null>(null)
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")

    const dragX = useMotionValue(0)
    const springX = useSpring(dragX, ANIMATION_CONFIG.spring)
    const dragProgress = useTransform(springX, [0, DRAG_CONSTRAINTS.right], [0, 1])

    const handleDragStart = useCallback(() => { if (!completed) setIsDragging(true) }, [completed])
    const handleDragEnd = () => {
      if (completed) return
      setIsDragging(false)
      if (dragProgress.get() >= DRAG_THRESHOLD) {
        setCompleted(true)
        setStatus("loading")
        setTimeout(() => {
          setStatus("success")
          onSlideComplete?.()
        }, 1500)
      } else { dragX.set(0) }
    }
    const handleDrag = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (completed) return
      dragX.set(Math.max(0, Math.min(info.offset.x, DRAG_CONSTRAINTS.right)))
    }
    const adjustedWidth = useTransform(springX, (x) => x + 12)

    return (
      <div className="flex justify-center">
        <motion.div
          animate={completed ? BUTTON_STATES.completed : BUTTON_STATES.initial}
          transition={ANIMATION_CONFIG.spring}
          className="relative flex h-12 items-center justify-center rounded-full bg-champagne-light border border-champagne-dark/15 overflow-hidden"
          style={{ width: completed ? undefined : "80%" }}
        >
          {!completed && (
            <motion.div style={{ width: adjustedWidth }} className="absolute inset-y-0 left-0 z-0 rounded-full bg-accent" />
          )}
          <span className={cn("text-sm font-semibold z-10 transition-colors pointer-events-none", completed ? "text-white/0 w-0" : "text-text-heading")}>
            Slide to Confirm Booking
          </span>
          <AnimatePresence>
            {!completed && (
              <motion.div
                ref={dragHandleRef}
                drag="x"
                dragConstraints={DRAG_CONSTRAINTS}
                dragElastic={0.05}
                dragMomentum={false}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDrag={handleDrag}
                style={{ x: springX }}
                className="absolute left-1 z-20 flex cursor-grab items-center justify-start active:cursor-grabbing"
              >
                <Button
                  ref={ref}
                  {...props}
                  size="icon"
                  className={cn(
                    "rounded-full drop-shadow-xl shadow-md size-10",
                    isDragging && "scale-110 transition-transform",
                    "bg-white text-accent hover:bg-accent hover:text-white",
                    className
                  )}
                >
                  <SendHorizontal className="size-4" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {completed && (
              <motion.div className="absolute inset-0 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Button ref={ref} {...props} className={cn("size-full rounded-full transition-all duration-300 bg-accent text-white hover:bg-accent-dark font-semibold", className)}>
                  <AnimatePresence mode="wait"><StatusIcon status={status} /></AnimatePresence>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    )
  }
)
SlideButton.displayName = "SlideButton"
export { SlideButton }
