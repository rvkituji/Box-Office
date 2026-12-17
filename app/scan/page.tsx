"use client";

import { useCallback, useEffect, useState } from "react";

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
    ref,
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

  const handleScanAgain = useCallback(() => {
    resetBooking();
    resetCheckIn();
    resetScanner();
    setScannerError("");
    setBookingError("");
  }, [resetBooking, resetCheckIn, resetScanner, setBookingError]);

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      handleScanAgain();
      startScanner();
    }, 2000);

    return () => clearTimeout(timer);
  }, [success, handleScanAgain, startScanner]);

  const isCheckedIn = Boolean(booking?.checkedInAt);
  const isAlreadyCheckedIn = isCheckedIn && !success;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto min-h-[calc(100vh-160px)] max-w-xl px-6 py-16">
        {!booking && !isLoadingBooking && (
          <>
            <ScanHeader />
            <QRScanner
              ref={ref}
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
              isAlreadyCheckedIn={isAlreadyCheckedIn}
              error={checkInError}
              success={success}
              onCheckIn={handleCheckIn}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
