"use client"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface CalendarTimePresetsProps {
  selectedDate?: Date
  selectedTime?: string | null
  onDateSelect?: (date: Date | undefined) => void
  onTimeSelect?: (time: string) => void
  bookedDates?: Date[]
  timeSlots?: string[]
  className?: string
}

export function CalendarTimePresets({
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  bookedDates = [],
  timeSlots,
  className,
}: CalendarTimePresetsProps) {
  const hours = timeSlots && timeSlots.length > 0
    ? timeSlots
    : Array.from({ length: 20 }, (_, i) => {
        const totalMinutes = i * 30
        const hour = Math.floor(totalMinutes / 60) + 10
        const minute = totalMinutes % 60
        return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
      })

  return (
    <Card className={cn("gap-0 p-0 bg-white border-champagne-dark/10 shadow-sm", className)}>
      <CardContent className="relative p-0 md:pr-48">
        <div className="p-4 sm:p-6 border-b border-champagne-dark/10 md:border-b-0">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={onDateSelect}
            defaultMonth={selectedDate}
            disabled={[{ before: new Date() }, ...bookedDates]}
            showOutsideDays={false}
            modifiers={{ booked: bookedDates }}
            modifiersClassNames={{ booked: "[&>button]:line-through opacity-60" }}
            className="bg-transparent p-0 [--cell-size:--spacing(10)] md:[--cell-size:--spacing(12)]"
            formatters={{ formatWeekdayName: (date) => date.toLocaleString("en-US", { weekday: "short" }) }}
          />
        </div>
        <div className="no-scrollbar inset-y-0 right-0 flex max-h-72 w-full scroll-pb-6 flex-col gap-4 overflow-y-auto border-t border-champagne-dark/10 p-4 sm:p-6 md:absolute md:max-h-none md:w-48 md:border-t-0 md:border-l">
          <p className="text-xs font-semibold text-text-heading uppercase tracking-wider">Available Times</p>
          <div className="grid gap-2">
            {hours.map((time) => (
              <Button
                key={time}
                variant={selectedTime === time ? "default" : "outline"}
                onClick={() => onTimeSelect?.(time)}
                className={cn(
                  "w-full shadow-none text-xs h-9 font-medium transition-all",
                  selectedTime === time
                    ? "bg-accent text-white border-accent hover:bg-accent-dark"
                    : "border-champagne-dark/20 text-text-body hover:border-accent/50 hover:text-accent bg-white"
                )}
              >
                {time}
              </Button>
            ))}
          </div>
          {hours.length === 0 && (
            <p className="text-xs text-text-muted text-center py-4">No times available for this date</p>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4 border-t border-champagne-dark/10 px-6 !py-5 md:flex-row">
        <div className="text-sm text-text-body">
          {selectedDate && selectedTime ? (
            <>Your appointment is booked for <span className="font-medium text-text-heading">{selectedDate?.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}</span> at <span className="font-medium text-accent">{selectedTime}</span>.</>
          ) : selectedDate ? (
            <>Date selected. Now pick a time slot.</>
          ) : (
            <>Select a date and time for your appointment.</>
          )}
        </div>
        <Button
          disabled={!selectedDate || !selectedTime}
          className="w-full md:ml-auto md:w-auto bg-accent text-white hover:bg-accent-dark font-semibold"
          variant="default"
        >
          Continue
        </Button>
      </CardFooter>
    </Card>
  )
}
