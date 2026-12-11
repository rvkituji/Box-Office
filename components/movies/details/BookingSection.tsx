"use client";

import { useState } from "react";
import MovieDatePicker from "./MovieDatePicker";
import SeatMap from "./SeatMap";
import type { Screening } from "@/constants/schedule";

type BookingSectionProps = {
  screening: Screening | null;
  movieTitle: string;
  moviePoster: string | null;
};

export default function BookingSection({
  screening,
  movieTitle,
  moviePoster,
}: BookingSectionProps) {
  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const handleDateChange = (index: number) => {
    setSelectedDate(index);
    setSelectedTime(null);
  };

  if (!screening) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:w-11/12 sm:px-0">
        <p className="text-center text-sm text-muted-foreground">
          No screening is currently scheduled for this movie.
        </p>
      </section>
    );
  }

  return (
    <>
      <MovieDatePicker
        screening={screening}
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        selected={selectedTime === screening.time}
        onScreeningSelect={(selected) =>
          setSelectedTime(selected?.time ?? null)
        }
      />

      <SeatMap
        movieTitle={movieTitle}
        moviePoster={moviePoster}
        hall={screening.hall}
        selectedDate={selectedDate}
        time={selectedTime}
      />
    </>
  );
}
