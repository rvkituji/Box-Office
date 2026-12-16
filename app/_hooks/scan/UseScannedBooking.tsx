"use client";

import { useCallback, useState } from "react";

export type Booking = {
  id: string;
  movieTitle: string;
  moviePoster: string | null;
  movieDate: string;
  showtime: string;
  hall: string;
  seats: string[];
  totalPrice: number;
  fullName: string;
  phoneNumber: string;
  createdAt: string;
  checkedInAt?: string;
};

export function useScannedBooking() {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoadingBooking, setIsLoadingBooking] = useState(false);
  const [error, setError] = useState("");

  const loadBooking = useCallback(async (ticketId: string) => {
    setIsLoadingBooking(true);
    setError("");
    setBooking(null);

    try {
      const response = await fetch(`/api/bookings/${ticketId}`, {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to find this ticket.");
      }

      setBooking(data as Booking);
    } catch (error) {
      setBooking(null);

      setError(
        error instanceof Error ? error.message : "Unable to retrieve booking.",
      );
    } finally {
      setIsLoadingBooking(false);
    }
  }, []);

  const resetBooking = useCallback(() => {
    setBooking(null);
    setError("");
  }, []);

  return {
    booking,
    setBooking,
    isLoadingBooking,
    error,
    setError,
    loadBooking,
    resetBooking,
  };
}
