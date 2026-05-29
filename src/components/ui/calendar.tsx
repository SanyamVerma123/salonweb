"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, components: userComponents, ...props }: CalendarProps) {
  const defaultClassNames = {
    months: "relative flex flex-col sm:flex-row gap-4",
    month: "w-full",
    month_caption: "relative mx-10 mb-1 flex h-9 items-center justify-center z-20",
    caption_label: "text-sm font-semibold text-text-heading",
    nav: "absolute top-0 flex w-full justify-between z-10",
    button_previous: cn(buttonVariants({ variant: "ghost" }), "size-9 text-text-muted hover:text-text-heading p-0"),
    button_next: cn(buttonVariants({ variant: "ghost" }), "size-9 text-text-muted hover:text-text-heading p-0"),
    weekday: "size-9 p-0 text-xs font-semibold text-text-muted",
    // SELECTED = dark bg + white text (the key fix)
    day_button: cn(
      "relative flex size-9 items-center justify-center whitespace-nowrap rounded-lg p-0 text-text-heading outline-offset-2",
      "focus:outline-none focus-visible:z-10",
      "hover:bg-champagne-light hover:text-text-heading",
      // Selected state: DARK background, WHITE text
      "group-data-[selected]:bg-accent group-data-[selected]:text-white group-data-[selected]:font-bold group-data-[selected]:shadow-md",
      // Disabled
      "group-data-[disabled]:pointer-events-none group-data-[disabled]:text-text-light/40 group-data-[disabled]:line-through",
      // Outside month
      "group-data-[outside]:text-text-light/30",
    ),
    day: "group size-9 px-0 text-sm",
    range_start: "range-start", range_end: "range-end", range_middle: "range-middle",
    today: cn(
      "*:after:pointer-events-none *:after:absolute *:after:bottom-1 *:after:start-1/2 *:after:z-10",
      "*:after:size-[3px] *:after:-translate-x-1/2 *:after:rounded-full *:after:bg-accent",
      "[&[data-selected]:not(.range-middle)>*]:after:bg-white",
      "[&[data-disabled]>*]:after:bg-text-light/30",
      "*:after:transition-colors",
    ),
    outside: "text-text-light/30",
    hidden: "invisible",
    week_number: "size-9 p-0 text-xs font-medium text-text-muted",
  };

  const mergedClassNames = Object.keys(defaultClassNames).reduce((acc, key) => ({
    ...acc,
    [key]: classNames?.[key as keyof typeof classNames] ? cn(defaultClassNames[key as keyof typeof defaultClassNames], classNames[key as keyof typeof classNames]) : defaultClassNames[key as keyof typeof defaultClassNames],
  }), {} as typeof defaultClassNames);

  const defaultComponents = {
    Chevron: (props: any) => props.orientation === "left" ? <ChevronLeft size={16} strokeWidth={2} {...props} aria-hidden="true" /> : <ChevronRight size={16} strokeWidth={2} {...props} aria-hidden="true" />,
  };

  return <DayPicker showOutsideDays={showOutsideDays} className={cn("w-fit", className)} classNames={mergedClassNames} components={{ ...defaultComponents, ...userComponents }} {...props} />;
}
Calendar.displayName = "Calendar";
export { Calendar };
