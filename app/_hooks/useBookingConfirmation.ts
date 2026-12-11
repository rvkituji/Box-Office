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
};

export function useBookingConfirmation() {
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const handlePhoneChange = (value: string) => {
    setPhoneNumber(value.replace(/\D/g, "").slice(0, 8));
  };

  const isValid = fullName.trim().length > 0 && /^\d{8}$/.test(phoneNumber);

  const confirmBooking = (data: BookingConfirmationData) => {
    if (!isValid) return null;

    const id = crypto.randomUUID();

    const booking: ConfirmedBooking = {
      ...data,
      id,
      fullName: fullName.trim(),
      phoneNumber,
    };

    sessionStorage.setItem(`box-office-ticket-${id}`, JSON.stringify(booking));

    return id;
  };

  return {
    fullName,
    setFullName,
    phoneNumber,
    handlePhoneChange,
    isValid,
    confirmBooking,
  };
}
