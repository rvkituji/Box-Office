"use client";

import { useEffect, useState } from "react";
import type { Screening } from "@/constants/schedule";

type ShowtimeSelectorProps = {
  screening: Screening | null;
  selectedDate: number;
  selected: boolean;
  onSelect: (screening: Screening | null) => void;
};

export default function ShowtimeSelector({
  screening,
  selectedDate,
  selected,
  onSelect,
}: ShowtimeSelectorProps) {
  const [, setClock] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const isStarted = (time: string) => {
    const now = new Date();
    const [hours, minutes] = time.split(":").map(Number);

    const startTime = new Date();
    startTime.setDate(startTime.getDate() + selectedDate);
    startTime.setHours(hours, minutes, 0, 0);

    return now >= startTime;
  };

  if (!screening) {
    return (
      <p className="mt-4 text-sm text-muted-foreground">
        No screening scheduled for this movie.
      </p>
    );
  }

  const started = isStarted(screening.time);

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={started}
        onClick={() => onSelect(selected ? null : screening)}
        aria-pressed={selected}
        className={`flex items-center gap-3 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
          started
            ? "cursor-not-allowed border-[#E5E5E5] text-black/40 dark:border-[#343434] dark:text-white/50"
            : selected
              ? "border-[#171717] bg-[#171717] text-white dark:border-white dark:bg-white dark:text-black"
              : "cursor-pointer border-[#E5E5E5] text-[#171717] hover:border-[#171717] dark:border-[#343434] dark:text-white dark:hover:border-white"
        }`}
      >
        <span>{screening.time}</span>

        {started && (
          <span className="rounded-md bg-[#E5E5E5] px-2 py-1 text-[10px] font-semibold tracking-wider text-black/60 dark:bg-[#343434] dark:text-white/60">
            STARTED
          </span>
        )}
      </button>
    </div>
  );
}
