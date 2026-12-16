"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";

import type { ConfirmedBooking } from "@/app/_hooks/useBookingConfirmation";

type BookedTicketProps = {
  booking: ConfirmedBooking;
};

export default function BookedTicket({ booking }: BookedTicketProps) {
  const ticketRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const posterUrl = booking.moviePoster
    ? `https://image.tmdb.org/t/p/w185${booking.moviePoster}`
    : null;

  const maskedPhone = `••••  ••${booking.phoneNumber.slice(-2)}`;

  const ticketUrl = `https://cinema-box-office.vercel.app/ticket/${booking.id}`;

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(ticketUrl)}`;

  const handleDownload = async () => {
    if (!ticketRef.current || isDownloading) return;

    setIsDownloading(true);

    try {
      const dataUrl = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#1C1C1C",
      });

      const link = document.createElement("a");
      link.download = `box-office-ticket-${booking.id}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Unable to download ticket:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `${booking.movieTitle} - Box Office ticket`,
      text: `My ticket for ${booking.movieTitle}. Booking ID: ${booking.id}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text}\n${shareData.url}`,
        );
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Unable to share ticket:", error);
      }
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground">
      <div className="mx-auto w-full max-w-90">
        <h1 className="mb-5 text-xl font-bold text-foreground">
          Booking confirmed
        </h1>

        <div
          ref={ticketRef}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="flex items-center justify-between bg-[#F5F5F5] px-5 py-2 text-[#171717]">
            <div className="flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="25"
                height="25"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a3 3 0 0 1 0-6V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
                <path d="M13 5v2" />
                <path d="M13 11v2" />
                <path d="M13 17v2" />
              </svg>

              <span className="text-base font-bold">Box Office</span>
            </div>

            <span className="text-[10px] font-bold tracking-[0.18em]">
              ADMIT 1
            </span>
          </div>

          <div className="p-4">
            <div className="flex gap-4">
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt={`${booking.movieTitle} poster`}
                  className="h-27 w-18.5 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-27 w-18.5 shrink-0 items-center justify-center rounded-lg bg-[#303030] text-xs text-white/40">
                  No poster
                </div>
              )}

              <div className="flex min-w-0 flex-col justify-center gap-2">
                <h2 className="text-base font-bold leading-snug text-foreground">
                  {booking.movieTitle}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {booking.movieDate}
                </p>
              </div>
            </div>

            <div className="my-5 border-t border-border" />

            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-[10px] text-muted-foreground">SHOWTIME</p>
                <p className="mt-1 text-sm font-semibold">{booking.showtime}</p>
              </div>

              <div>
                <p className="text-[10px] text-muted-foreground">HALL</p>
                <p className="mt-1 text-sm font-semibold">{booking.hall}</p>
              </div>

              <div>
                <p className="text-[10px] text-muted-foreground">SEATS</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {booking.seats.map((seat) => (
                    <span
                      key={seat}
                      className="rounded-md border border-border px-1.5 py-0.5 text-xs font-semibold"
                    >
                      {seat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="my-5 border-t border-dashed border-border" />

            <div className="space-y-3">
              <div>
                <p className="text-[10px] text-muted-foreground">
                  TICKET HOLDER
                </p>
                <p className="mt-1 text-xl font-bold">{booking.fullName}</p>
                <p className="mt-0.5  text-sm font-bold leading-relaxed text-muted-foreground">
                  {maskedPhone}
                </p>
              </div>

              <div className="flex items-center justify-start gap-3">
                <span className="text-sm font-bold">Total</span>
                <span className="text-lg font-bold">
                  ₮{booking.totalPrice.toLocaleString("en-US")}
                </span>
              </div>

              <p className="break-all text-start text-[13px] leading-relaxed text-muted-foreground">
                {booking.id}
              </p>
            </div>

            <div className="my-5 border-t border-border" />

            <div className="mt-5 flex justify-center">
              <div className="bg-white p-2">
                <img
                  src={qrUrl}
                  alt="Ticket QR code"
                  crossOrigin="anonymous"
                  width="144"
                  height="144"
                  className="block h-36 w-36"
                />
              </div>
            </div>

            <p className="mt-3 text-center text-xs font-bold text-foreground">
              Scan at the entrance
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-bold text-foreground">
            Save your ticket before you leave.
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Download it or take a screenshot with the QR code visible.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5" />
                <path d="M12 15V3" />
              </svg>

              {isDownloading ? "Downloading..." : "Download ticket"}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-muted text-sm font-semibold text-foreground transition hover:opacity-80"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" />
              </svg>
              Share
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
