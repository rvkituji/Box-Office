"use client";

import { useEffect, useRef, useState } from "react";

import BookingSummary from "./BookingSummary";
import { HALLS } from "@/constants/hall";
import { useSeatSelection } from "@/app/_hooks/useSeatSelection";

type SeatMapProps = {
  movieTitle: string;
  moviePoster: string | null;
  hall: keyof typeof HALLS;
  selectedDate: number;
  time: string | null;
};

export default function SeatMap({
  movieTitle,
  moviePoster,
  hall,
  selectedDate,
  time,
}: SeatMapProps) {
  const config = HALLS[hall];

  const [bookedSeats, setBookedSeats] = useState<string[]>([]);

  const { selectedSeats, toggleSeat, isSelected, handleKeyDown } =
    useSeatSelection(hall, Boolean(time));

  const selectedSeatsRef = useRef(selectedSeats);
  selectedSeatsRef.current = selectedSeats;

  const bookingDate = new Date();
  bookingDate.setDate(bookingDate.getDate() + selectedDate);

  const formattedDate = bookingDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const formattedTime = time
    ? (() => {
        const [hours, minutes] = time.split(":").map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);

        return date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });
      })()
    : null;

  useEffect(() => {
    if (!time || !formattedTime) {
      setBookedSeats([]);
      return;
    }

    const controller = new AbortController();
    const showtime = formattedTime;

    async function loadBookedSeats() {
      try {
        const params = new URLSearchParams({
          movieTitle,
          movieDate: formattedDate,
          showtime,
          hall: `Hall ${hall}`,
        });

        const response = await fetch(
          `/api/bookings/seats?${params.toString()}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          const errorText = await response.text();

          throw new Error(
            `Failed to load booked seats. Status: ${response.status}. Details: ${errorText}`,
          );
        }

        const data: { bookedSeats: string[] } = await response.json();

        setBookedSeats(data.bookedSeats);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Failed to load booked seats:", error);
      }
    }

    const handleUnavailableSeats = (event: Event) => {
      const customEvent = event as CustomEvent<{
        bookedSeats: string[];
      }>;

      const unavailableSeats = customEvent.detail?.bookedSeats ?? [];

      if (unavailableSeats.length > 0) {
        setBookedSeats((current) => [
          ...new Set([...current, ...unavailableSeats]),
        ]);

        unavailableSeats.forEach((seat) => {
          if (selectedSeatsRef.current.includes(seat)) {
            toggleSeat(seat);
          }
        });
      }

      void loadBookedSeats();
    };

    window.addEventListener(
      "booking:seats-unavailable",
      handleUnavailableSeats,
    );

    void loadBookedSeats();

    return () => {
      controller.abort();

      window.removeEventListener(
        "booking:seats-unavailable",
        handleUnavailableSeats,
      );
    };
  }, [movieTitle, formattedDate, formattedTime, hall, time, toggleSeat]);

  const rows = Array.from({ length: config.rows }, (_, index) =>
    String.fromCharCode(65 + index),
  );

  const totalSeats = config.rows * config.columns - config.removed.length;

  const selectedCount = selectedSeats.length;

  const vipCount = selectedSeats.filter((seat) => {
    const row = seat.match(/^[A-Z]+/)?.[0];
    return row ? config.vipRows.includes(row) : false;
  }).length;

  const standardCount = selectedCount - vipCount;

  const totalPrice = standardCount * 20000 + vipCount * 40000;

  return (
    <section className="bg-white pb-8 dark:bg-[#090909]">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mt-4 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <div className="flex h-10 items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5E5E5] text-sm font-semibold text-[#171717] dark:bg-[#343434] dark:text-white">
                  02
                </div>

                <h2 className="text-xl font-semibold text-[#171717] dark:text-white">
                  Find your favorite seat
                </h2>
              </div>

              <span className="text-xs font-medium tracking-wider text-black/40 dark:text-white/40">
                HALL {hall}
              </span>
            </div>

            {!time ? (
              <div className="mt-4 flex min-h-90 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D4D4D4] px-6 py-8 dark:border-[#343434]">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="18"
                    y="7"
                    width="28"
                    height="27"
                    rx="7"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-[#999999] dark:text-[#777777]"
                  />

                  <path
                    d="M13 32C13 28.7 15.7 26 19 26H45C48.3 26 51 28.7 51 32V39C51 42.3 48.3 45 45 45H19C15.7 45 13 42.3 13 39V32Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-[#999999] dark:text-[#777777]"
                  />

                  <path
                    d="M18 45V51M46 45V51M18 51H46"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="text-[#999999] dark:text-[#777777]"
                  />
                </svg>

                <p className="mt-4 text-sm font-semibold text-black/70 dark:text-white/70">
                  First, choose your showtime.
                </p>

                <p className="mt-2 text-xs font-medium text-black/40 dark:text-white/30">
                  Then make yourself comfortable.
                </p>
              </div>
            ) : (
              <>
                <div
                  className="mt-4 rounded-2xl bg-[#E5E5E5] px-3 py-8 dark:bg-[#1f1f1f] sm:px-6 sm:py-10"
                  onKeyDown={handleKeyDown}
                >
                  <div className="mx-auto w-full max-w-140">
                    <div className="h-3 rounded-t-[100%] border border-[#A3A3A3] border-b-0 bg-[#D4D4D4] shadow-[0_-3px_8px_rgba(0,0,0,0.08)] dark:border-[#525252] dark:bg-[#343434]" />

                    <div className="mt-3 text-center text-[10px] font-bold tracking-[0.35em] text-[#737373] dark:text-white/50">
                      SCREEN THIS WAY
                    </div>
                  </div>

                  <div className="mt-9 w-full overflow-x-auto overscroll-x-contain">
                    <div className="flex min-w-max flex-col items-center gap-3 px-2">
                      {rows.map((row, rowIndex) => {
                        const isVip = config.vipRows.includes(row);

                        return (
                          <div
                            key={row}
                            className={`flex shrink-0 items-center gap-2 rounded-xl px-2 py-2 sm:gap-4 sm:px-3 ${
                              isVip ? "bg-[#FE9A0033]" : "bg-transparent"
                            }`}
                          >
                            <div className="flex w-5 shrink-0 flex-col items-center justify-center">
                              <span
                                className={`text-[10px] font-bold ${
                                  isVip
                                    ? "text-amber-700 dark:text-amber-400"
                                    : "text-[#737373] dark:text-white/50"
                                }`}
                              >
                                {row}
                              </span>

                              {isVip && (
                                <span className="mt-0.5 text-[10px] font-extrabold tracking-wider text-amber-700 dark:text-amber-400">
                                  VIP
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 sm:gap-2">
                              {Array.from(
                                { length: config.columns },
                                (_, columnIndex) => {
                                  const seatNumber = columnIndex + 1;
                                  const seatId = `${row}${seatNumber}`;

                                  if (config.removed.includes(seatId)) {
                                    return (
                                      <div
                                        key={seatId}
                                        className="h-7 w-6 sm:h-8 sm:w-7"
                                      />
                                    );
                                  }

                                  const selected = isSelected(seatId);
                                  const booked = bookedSeats.includes(seatId);

                                  return (
                                    <button
                                      key={seatId}
                                      type="button"
                                      data-seat-id={seatId}
                                      data-row={rowIndex}
                                      data-column={columnIndex}
                                      aria-label={`Row ${row}, seat ${seatNumber}${isVip ? ", VIP" : ""}${booked ? ", booked" : ""}`}
                                      aria-pressed={selected}
                                      disabled={booked}
                                      onClick={() => toggleSeat(seatId)}
                                      className={`relative flex h-7 w-6 items-center justify-center rounded-t-[9px] rounded-b-[6px] border-b-[3px] text-[9px] font-bold transition-all duration-150 sm:h-8 sm:w-7 sm:text-[10px] ${
                                        booked
                                          ? "cursor-not-allowed border-[#525252] border-b-[#737373] bg-[#343434] text-white/60"
                                          : selected
                                            ? "border-b-[#D4D4D4] border-white bg-white text-[#171717]"
                                            : isVip
                                              ? "border-amber-600 border-b-[3px] bg-[#FE9A0033] text-amber-800 hover:bg-[#FE9A0055] dark:text-amber-300"
                                              : "border-[#525252] border-b-[#737373] bg-[#404040] text-white hover:bg-[#525252] dark:border-[#666666] dark:border-b-[#888888] dark:bg-[#484848] dark:hover:bg-[#5A5A5A]"
                                      } ${
                                        config.aislesAfter.includes(seatNumber)
                                          ? "mr-2 sm:mr-4"
                                          : ""
                                      }`}
                                    >
                                      {booked ? "×" : seatNumber}
                                    </button>
                                  );
                                },
                              )}
                            </div>

                            <span className="w-5 shrink-0 text-center text-[10px] font-semibold text-[#737373] dark:text-white/50">
                              {row}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs text-[#737373] dark:text-white/60">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-lg bg-[#737373]" />
                    <span>Available</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-lg bg-white" />
                    <span>Selected</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-lg bg-[#343434]" />
                    <span>Taken</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-lg border border-amber-600 bg-[#FE9A0033]" />
                    <span>VIP ₮40,000</span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] text-[#737373] dark:text-white/50">
                  <span>{totalSeats} seats</span>
                  <span>•</span>
                  <span>Standard ₮20,000</span>
                  <span>•</span>
                  <span>Select up to 8</span>
                  <span>•</span>
                  <span>Use arrow keys to move between seats</span>
                </div>
              </>
            )}
          </div>

          <div className="h-full">
            <BookingSummary
              movieTitle={movieTitle}
              moviePoster={moviePoster}
              hall={hall}
              selectedDate={selectedDate}
              time={time}
              selectedSeats={selectedSeats}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
