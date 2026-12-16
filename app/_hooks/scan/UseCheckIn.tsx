"use client";

import { useCallback, useState } from "react";
import type { Booking } from "./UseScannedBooking";

type UseCheckInProps = {
  booking: Booking | null;
  setBooking: (booking: Booking) => void;
};

export function useCheckIn({ booking, setBooking }: UseCheckInProps) {
  const [pin, setPin] = useState("");
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleCheckIn = useCallback(async () => {
    if (!booking || !pin.trim() || isCheckingIn || booking.checkedInAt) {
      return;
    }

    setError("");
    setSuccess("");
    setIsCheckingIn(true);

    try {
      const response = await fetch(`/api/bookings/${booking.id}/check-in`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pin }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to check in ticket.");
      }

      setBooking(data.booking);
      setPin("");
      setSuccess("Ticket checked in successfully.");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to check in ticket.",
      );
    } finally {
      setIsCheckingIn(false);
    }
  }, [booking, pin, isCheckingIn, setBooking]);

  const resetCheckIn = useCallback(() => {
    setPin("");
    setError("");
    setSuccess("");
  }, []);

  return {
    pin,
    setPin,
    isCheckingIn,
    error,
    success,
    setError,
    handleCheckIn,
    resetCheckIn,
  };
}
