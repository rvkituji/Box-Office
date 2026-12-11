"use client";

import ShowtimeSelector from "./ShowtimeSelector";
import type { Screening } from "@/constants/schedule";

type MovieDatePickerProps = {
  screening: Screening | null;
  selectedDate: number;
  onDateChange: (index: number) => void;
  selected: boolean;
  onScreeningSelect: (screening: Screening | null) => void;
};

export default function MovieDatePicker({
  screening,
  selectedDate,
  onDateChange,
  selected,
  onScreeningSelect,
}: MovieDatePickerProps) {
  const today = new Date();

  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    const day =
      index === 0
        ? "TODAY"
        : index === 1
          ? "TOMORROW"
          : date
              .toLocaleDateString("en-US", {
                weekday: "short",
              })
              .toUpperCase();

    const formattedDate = date
      .toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
      .toUpperCase();

    return {
      day,
      date: formattedDate,
    };
  });

  return (
    <section className="bg-white pt-4 pb-6 dark:bg-[#090909]">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E5E5] text-sm font-semibold text-[#171717] dark:bg-[#343434] dark:text-white">
              01
            </div>

            <h2 className="text-xl font-semibold text-[#171717] dark:text-white">
              Pick your moment
            </h2>
          </div>

          <span className="text-sm text-black/40 dark:text-white/40">
            Asia/Ulaanbaatar
          </span>
        </div>

        <div className="mt-5 grid max-w-[780px] grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {dates.map((date, index) => (
            <button
              key={date.date}
              type="button"
              onClick={() => onDateChange(index)}
              aria-pressed={selectedDate === index}
              className={`group flex h-[64px] flex-col items-center justify-center gap-2 rounded-xl border transition ${
                selectedDate === index
                  ? "border-[#171717] bg-[#171717] dark:border-white dark:bg-white"
                  : "border-[#E5E5E5] bg-transparent hover:border-[#171717] hover:bg-[#171717] dark:border-[#343434] dark:hover:border-white dark:hover:bg-white"
              }`}
            >
              <span
                className={`text-xs font-semibold tracking-wider transition ${
                  selectedDate === index
                    ? "text-white/50 dark:text-black/50"
                    : "text-black/50 group-hover:text-white/50 dark:text-white/50 dark:group-hover:text-black/50"
                }`}
              >
                {date.day}
              </span>

              <span
                className={`text-base font-semibold transition ${
                  selectedDate === index
                    ? "text-white dark:text-black"
                    : "text-[#171717] group-hover:text-white dark:text-white dark:group-hover:text-black"
                }`}
              >
                {date.date}
              </span>
            </button>
          ))}
        </div>

        <ShowtimeSelector
          screening={screening}
          selectedDate={selectedDate}
          selected={selected}
          onSelect={onScreeningSelect}
        />
      </div>
    </section>
  );
}
