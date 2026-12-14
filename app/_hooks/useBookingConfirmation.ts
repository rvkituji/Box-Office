"use client";

import { useState } from "react";

export type BookingConfirmationData = {
  movieTitle: string;
  moviePoster: string | null;
  movieDate: string;
  showtime: string;
  hall: string;
  seats: string[];
  totalPrice: number;
};

export type ConfirmedBooking = BookingConfirmationData & {
  id: string;
  fullName: string;
  phoneNumber: string;
  createdAt: string;
};

type BookingError = Error & {
  status?: number;
  bookedSeats?: string[];
};

export function useBookingConfirmation() {
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handlePhoneChange = (value: string) => {
    setPhoneNumber(value.replace(/\D/g, "").slice(0, 8));
  };

  const isValid = fullName.trim().length > 0 && /^\d{8}$/.test(phoneNumber);

  const confirmBooking = async (
    data: BookingConfirmationData,
  ): Promise<string | null> => {
    if (!isValid || isSaving) return null;

    setIsSaving(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          fullName: fullName.trim(),
          phoneNumber,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const error = new Error(
          result.error || "Booking failed.",
        ) as BookingError;

        error.status = response.status;
        error.bookedSeats = result.bookedSeats ?? [];

        throw error;
      }

      return result.id as string;
    } catch (error) {
      console.error("Booking confirmation failed:", error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    fullName,
    setFullName,
    phoneNumber,
    handlePhoneChange,
    isValid,
    isSaving,
    confirmBooking,
  };
}
