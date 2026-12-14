"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BookedTicket from "@/components/movies/details/BookedTicket";

import type { ConfirmedBooking } from "@/app/_hooks/useBookingConfirmation";

export default function TicketPage() {
  const params = useParams<{ id: string }>();
  const [booking, setBooking] = useState<ConfirmedBooking | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadBooking() {
      try {
        const response = await fetch(`/api/bookings/${params.id}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          if (isMounted) setBooking(null);
          return;
        }

        const data = (await response.json()) as ConfirmedBooking;

        if (isMounted && data.id === params.id) {
          setBooking(data);
        } else if (isMounted) {
          setBooking(null);
        }
      } catch (error) {
        console.error("Failed to load ticket:", error);
        if (isMounted) setBooking(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadBooking();

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  return (
    <div className="min-h-screen bg-[#090909]">
      <Header />

      {isLoading ? (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-white/50">
          Loading your ticket...
        </div>
      ) : booking ? (
        <BookedTicket booking={booking} />
      ) : (
        <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
          <h1 className="text-xl font-bold text-white">Ticket not found</h1>
          <p className="mt-2 text-sm text-white/50">
            This ticket may have expired or the booking could not be found.
          </p>
        </main>
      )}

      <Footer />
    </div>
  );
}
