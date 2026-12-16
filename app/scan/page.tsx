"use client";

import { useCallback, useState } from "react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import ScanHeader from "@/components/scan/ScanHeader";
import QRScanner from "@/components/scan/QRScanner";
import BookingTicket from "@/components/scan/BookingTicket";
import StaffCheckIn from "@/components/scan/StaffCheckIn";
import ScanStatus from "@/components/scan/ScanStatus";

import { useQRScanner } from "@/app/_hooks/scan/useQRScanner";
import { useScannedBooking } from "@/app/_hooks/scan/UseScannedBooking";
import { useCheckIn } from "@/app/_hooks/scan/UseCheckIn";

export default function ScanPage() {
  const [scannerError, setScannerError] = useState("");

  const {
    booking,
    setBooking,
    isLoadingBooking,
    error: bookingError,
    setError: setBookingError,
    loadBooking,
    resetBooking,
  } = useScannedBooking();

  const handleScan = useCallback(
    (ticketId: string) => {
      setScannerError("");
      loadBooking(ticketId);
    },
    [loadBooking],
  );

  const {
    isStarting,
    isScanning,
    error: qrError,
    startScanner,
    resetScanner,
  } = useQRScanner({ onScan: handleScan });

  const {
    pin,
    setPin,
    isCheckingIn,
    error: checkInError,
    success,
    handleCheckIn,
    resetCheckIn,
  } = useCheckIn({ booking, setBooking });

  const handleScanAgain = () => {
    resetBooking();
    resetCheckIn();
    resetScanner();
    setScannerError("");
    setBookingError("");
  };

  const isCheckedIn = Boolean(booking?.checkedInAt);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto min-h-[calc(100vh-160px)] max-w-xl px-6 py-16">
        {!booking && !isLoadingBooking && (
          <>
            <ScanHeader />

            <QRScanner
              isStarting={isStarting}
              isScanning={isScanning}
              error={qrError || scannerError}
              onStart={startScanner}
            />
          </>
        )}

        <ScanStatus isLoading={isLoadingBooking} />

        {booking && (
          <div className="mx-auto max-w-md">
            <h1 className="mb-6 text-2xl font-bold tracking-tight">
              Ticket check-in
            </h1>

            <BookingTicket booking={booking} />

            <StaffCheckIn
              pin={pin}
              setPin={setPin}
              isCheckingIn={isCheckingIn}
              isCheckedIn={isCheckedIn}
              checkedInAt={booking.checkedInAt}
              error={bookingError || checkInError}
              success={success}
              onCheckIn={handleCheckIn}
            />

            <button
              type="button"
              onClick={handleScanAgain}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-xl border border-border text-sm font-semibold transition hover:bg-muted"
            >
              Scan another ticket
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
