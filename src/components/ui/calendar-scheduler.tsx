"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface CalendarSchedulerProps {
  timeSlots?: (string | { time: string; available: boolean })[];
  selectedDate?: Date;
  selectedTime?: string | null;
  onDateSelect?: (date: Date | undefined) => void;
  onTimeSelect?: (time: string) => void;
  onConfirm?: (value: { date?: Date; time?: string }) => void;
  bookedDates?: Date[];
  showReset?: boolean;
}

function CalendarScheduler({
  timeSlots = [],
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  onConfirm,
  bookedDates = [],
  showReset = true,
}: CalendarSchedulerProps) {
  const [date, setDate] = React.useState<Date | undefined>(selectedDate || new Date());
  const [time, setTime] = React.useState<string | undefined>(selectedTime || undefined);

  React.useEffect(() => { setDate(selectedDate || new Date()); }, [selectedDate]);
  React.useEffect(() => { setTime(selectedTime || undefined); }, [selectedTime]);

  const handleDateSelect = (d: Date | undefined) => {
    setDate(d);
    setTime(undefined);
    onDateSelect?.(d);
  };

  const handleTimeSelect = (t: string) => {
    setTime(t);
    onTimeSelect?.(t);
  };

  return (
    <Card className="shadow-none border border-champagne-dark/10 bg-white max-w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-serif text-text-heading">Schedule Your Appointment</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col md:flex-row gap-4 px-3 sm:px-4">
        {/* Calendar Section */}
        <div className="flex-shrink-0 border border-champagne-dark/10 rounded-xl p-2 bg-cream/50 flex items-center justify-center">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            defaultMonth={date}
            disabled={[{ before: new Date() }, ...bookedDates]}
            showOutsideDays={false}
            modifiers={{ booked: bookedDates }}
            modifiersClassNames={{ booked: "[&>button]:line-through opacity-50" }}
            className="rounded-md"
            formatters={{ formatWeekdayName: (date) => date.toLocaleString("en-US", { weekday: "short" }) }}
          />
        </div>

        {/* Time Slots Section */}
        <div className="flex-1 border border-champagne-dark/10 rounded-xl p-3 overflow-y-auto min-h-[280px] max-h-[280px]">
          <p className="mb-2 text-xs font-semibold text-text-heading uppercase tracking-wider">
            {date ? `Pick a time — ${date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}` : "Select a date first"}
          </p>
          {timeSlots.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {timeSlots.map((slot) => {
                const slotTime = typeof slot === 'string' ? slot : slot.time;
                const slotAvailable = typeof slot === 'string' ? true : slot.available;
                return (
                  <Button
                    key={slotTime}
                    variant={time === slotTime ? "default" : "outline"}
                    size="sm"
                    disabled={!slotAvailable}
                    className={cn(
                      "w-full text-xs h-9 font-medium",
                      time === slotTime
                        ? "bg-accent text-white border-accent hover:bg-accent-dark"
                        : slotAvailable
                          ? "border-champagne-dark/20 text-text-body hover:border-accent/50 hover:text-accent bg-white"
                          : "border-champagne-dark/10 text-text-light/40 bg-cream-dark/50 cursor-not-allowed line-through"
                    )}
                    onClick={() => slotAvailable && handleTimeSelect(slotTime)}
                  >
                    {slotTime}
                  </Button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-text-muted text-sm">
              {date ? "No times available for this date" : "Pick a date to see available times"}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between px-4 sm:px-6">
        {showReset && (
          <Button
            variant="ghost"
            size="sm"
            className="text-text-muted hover:text-text-heading"
            onClick={() => {
              setDate(undefined);
              setTime(undefined);
              onDateSelect?.(undefined);
            }}
          >
            Reset
          </Button>
        )}
        <Button
          size="sm"
          className="bg-accent text-white hover:bg-accent-dark ml-auto"
          onClick={() => onConfirm?.({ date, time })}
          disabled={!date || !time}
        >
          {date && time ? `Confirm ${time}` : "Select date & time"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export { CalendarScheduler };
