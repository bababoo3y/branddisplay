"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { DateRange } from "react-day-picker";

export type IsoDateRange = { from: string; to: string } | null;

function parseIsoDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DateRangePicker({
  value,
  onChange,
  disabled,
}: {
  value: IsoDateRange;
  onChange: (range: IsoDateRange) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected: DateRange | undefined = value
    ? { from: parseIsoDate(value.from), to: parseIsoDate(value.to) }
    : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "justify-start text-left font-normal",
            !value && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? `${value.from} to ${value.to}` : "Pick dates"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="range"
          selected={selected}
          onSelect={(range) => {
            if (range?.from && range?.to) {
              onChange({
                from: formatIsoDate(range.from),
                to: formatIsoDate(range.to),
              });
              setOpen(false);
            } else if (range?.from) {
              onChange({
                from: formatIsoDate(range.from),
                to: formatIsoDate(range.from),
              });
            }
          }}
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  );
}
