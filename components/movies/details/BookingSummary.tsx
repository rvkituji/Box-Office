"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { HALLS } from "@/constants/hall";
import { useBookingSummary } from "@/app/_hooks/useBookingSummary";
import { useBookingConfirmation } from "@/app/_hooks/useBookingConfirmation";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type BookingSummaryProps = {
  movieTitle: string;
  moviePoster: string | null;
  hall: keyof typeof HALLS;
  selectedDate: number;
  time: string | null;
  selectedSeats: string[];
};

type BookingError = Error & {
  status?: number;
  bookedSeats?: string[];
};

export default function BookingSummary({
  movieTitle,
  moviePoster,
  hall,
  selectedDate,
  time,
  selectedSeats,
}: BookingSummaryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const {
    fullName,
    setFullName,
    phoneNumber,
    handlePhoneChange,
    isValid,
    isSaving,
    confirmBooking,
  } = useBookingConfirmation();

  const {
    formattedDate,
    formattedTime,
    seatDetails,
    selectedCount,
    totalPrice,
  } = useBookingSummary({
    selectedDate,
    time,
    hall,
    selectedSeats,
  });

  const formattedPrice = `₮${totalPrice.toLocaleString("en-US")}`;

  const handleConfirm = async () => {
    if (!isValid || !time || isSaving) return;

    try {
      const id = await confirmBooking({
        movieTitle,
        moviePoster,
        movieDate: formattedDate,
        showtime: formattedTime ?? time,
        hall: `Hall ${hall}`,
        seats: selectedSeats,
        totalPrice,
      });

      if (!id) return;

      toast.success("Booking confirmed!", {
        description: "Your booking details have been confirmed.",
      });

      setIsOpen(false);
      router.push(`/ticket/${id}`);
    } catch (error) {
      const bookingError = error as BookingError;

      if (bookingError.status === 409) {
        const unavailableSeats = bookingError.bookedSeats ?? [];

        toast.error("Some seats are no longer available.", {
          description:
            unavailableSeats.length > 0
              ? `Already booked: ${unavailableSeats.join(", ")}. Please choose different seats.`
              : "Please choose different seats and try again.",
          duration: 5000,
        });

        window.dispatchEvent(
          new CustomEvent("booking:seats-unavailable", {
            detail: { bookedSeats: unavailableSeats },
          }),
        );

        return;
      }

      toast.error("Booking failed", {
        description: "Unable to save your booking. Please try again.",
      });
    }
  };

  return (
    <div className="flex h-fit min-h-104 flex-col rounded-2xl border border-[#E5E5E5] p-6 dark:border-[#343434]">
      <div className="flex items-center gap-3">
        <svg
          width="22"
          height="22"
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

        <h3 className="text-base font-semibold text-[#171717] dark:text-white">
          Your selection
        </h3>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          <span className="text-black/80 dark:text-white/80">
            {formattedDate}
          </span>

          <span className="text-black/30 dark:text-white/30">•</span>

          <span className="text-black/40 dark:text-white/40">
            {formattedTime ?? "Choose a showtime"}
          </span>

          <span className="text-black/30 dark:text-white/30">•</span>

          <span className="text-black/40 dark:text-white/40">Hall {hall}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 content-start gap-3">
        {selectedCount === 0 ? (
          <p className="col-span-2 py-8 text-center text-sm text-black/40 dark:text-white/40">
            Your perfect seats are waiting.
          </p>
        ) : (
          seatDetails.map((seat) => (
            <div
              key={seat.id}
              className="flex min-w-0 items-center justify-around gap-2 rounded-xl border border-[#D4D4D4] bg-[#E5E5E5] p-3 dark:border-[#484848] dark:bg-[#242424]"
            >
              <div className="flex h-5 w-9 shrink-0 items-center justify-center text-xs font-bold text-[#171717] dark:text-white">
                {seat.row}
                {seat.number}
              </div>
              ·
              <div className="min-w-0 text-right">
                <p className="whitespace-nowrap text-xs font-bold text-[#171717] dark:text-white">
                  ₮{seat.price.toLocaleString("en-US")}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-auto">
        <div className="my-6 border-t border-[#E5E5E5] dark:border-[#343434]" />

        <div className="flex items-center justify-between">
          <span className="text-sm text-black/50 dark:text-white/50">
            {selectedCount} {selectedCount === 1 ? "seat" : "seats"}
          </span>

          <span className="text-2xl font-semibold text-[#171717] dark:text-white">
            ₮{totalPrice.toLocaleString("en-US")}
          </span>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger
            disabled={!time || selectedCount === 0}
            className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#E5E5E5] text-sm font-semibold text-black/50 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#D4D4D4] hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none dark:bg-[#E5E5E5] dark:text-black/50"
          >
            Continue
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 12H19M12 5L19 12L12 19"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </DialogTrigger>

          <DialogContent className="w-[min(380px,calc(100vw-2rem))] rounded-2xl border border-[#E5E5E5] bg-white p-5 text-[#171717] shadow-xl dark:border-[#343434] dark:bg-[#171717] dark:text-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                You're almost there
              </DialogTitle>

              <DialogDescription className="text-sm leading-relaxed text-black/50 dark:text-white/50">
                Add your details to reserve these seats. No payment is collected
                in this learning app.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-5 rounded-xl border border-[#D4D4D4] bg-[#E5E5E5] p-4 dark:border-[#484848] dark:bg-[#242424]">
              <h3 className="font-bold">{movieTitle}</h3>

              <p className="mt-1 text-xs text-black/50 dark:text-white/50">
                {formattedDate} · {formattedTime} · Hall {hall} · Seats:{" "}
                {selectedSeats.join(", ")}
              </p>

              <div className="my-3 border-t border-[#D4D4D4] dark:border-[#484848]" />

              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-black/50 dark:text-white">
                  {selectedCount} {selectedCount === 1 ? "Ticket" : "Tickets"}
                </span>

                <span className="font-semibold">{formattedPrice}</span>
              </div>
            </div>

            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void handleConfirm();
              }}
            >
              <div>
                <label
                  htmlFor="booking-full-name"
                  className="mb-2 block text-sm font-medium"
                >
                  Full name <span className="text-[gray]">*</span>
                </label>

                <input
                  id="booking-full-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your full name"
                  className="h-11 w-full rounded-lg border border-[#D4D4D4] bg-[#E5E5E5] px-3 text-sm outline-none transition placeholder:text-black/40 focus:border-[#999999] dark:border-[#484848] dark:bg-[#242424] dark:placeholder:text-white/40"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="mb-2 block text-sm font-medium"
                >
                  Phone number <span className="text-[gray]">*</span>
                </label>

                <input
                  id="booking-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  maxLength={8}
                  value={phoneNumber}
                  onChange={(event) => handlePhoneChange(event.target.value)}
                  placeholder="99112233"
                  className="h-11 w-full rounded-lg border border-[#D4D4D4] bg-[#E5E5E5] px-3 text-sm outline-none transition placeholder:text-black/40 focus:border-[#999999] dark:border-[#484848] dark:bg-[#242424] dark:placeholder:text-white/40"
                />

                <p className="mt-2 text-xs text-black/40 dark:text-white/40">
                  Enter your 8-digit phone number.
                </p>
              </div>

              <button
                type="submit"
                disabled={!isValid || isSaving}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4D4D4] bg-[#E5E5E5] px-4 py-3 text-sm font-semibold text-black transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#D4D4D4] hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none dark:border-[#484848] dark:bg-[#E5E5E5] dark:text-black"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-shield-check"
                  aria-hidden="true"
                >
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
                  <path d="m9 12 2 2 4-4"></path>
                </svg>{" "}
                {isSaving
                  ? "Saving booking..."
                  : `Confirm booking · ${formattedPrice}`}
              </button>
            </form>

            <p className="mt-4 text-center text-xs leading-relaxed text-black/40 dark:text-white/40">
              Keep your ticket link private. Your QR code is your entry pass.
            </p>
          </DialogContent>
        </Dialog>

        <p className="mt-auto pt-5 text-center text-[11px] text-black/30 dark:text-white/30">
          Seats are reserved when you confirm your booking.
        </p>
      </div>
    </div>
  );
}
