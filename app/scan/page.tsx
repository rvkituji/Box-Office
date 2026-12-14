"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Html5Qrcode } from "html5-qrcode";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function ScanPage() {
  const router = useRouter();

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);
  const hasScannedRef = useRef(false);

  const [isStarting, setIsStarting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");

  const getTicketId = (value: string): string | null => {
    const scannedValue = value.trim();

    try {
      const url = new URL(scannedValue);

      const match = url.pathname.match(
        /^\/ticket\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i,
      );

      return match ? match[1] : null;
    } catch {}

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    return uuidPattern.test(scannedValue) ? scannedValue : null;
  };

  const startScanner = async () => {
    if (isStarting || isRunningRef.current) return;

    setError("");
    setIsStarting(true);
    hasScannedRef.current = false;

    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        async (decodedText) => {
          if (!isRunningRef.current || hasScannedRef.current) return;

          const ticketId = getTicketId(decodedText);

          if (!ticketId) {
            setError(
              "Invalid ticket QR code. Please scan a Box Office ticket.",
            );
            return;
          }

          hasScannedRef.current = true;
          isRunningRef.current = false;
          setIsScanning(false);

          try {
            await scanner.stop();
          } catch (error) {
            console.error("Failed to stop scanner:", error);
          }

          router.push(`/ticket/${ticketId}`);
        },
        () => {},
      );

      isRunningRef.current = true;
      setIsScanning(true);
    } catch (error) {
      console.error("Camera error:", error);

      isRunningRef.current = false;
      setIsScanning(false);

      setError(
        "Unable to access the camera. Please allow camera permission and try again.",
      );

      scannerRef.current = null;
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner && isRunningRef.current) {
        isRunningRef.current = false;
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto min-h-[calc(100vh-160px)] max-w-xl px-6 py-16">
        <div className="mb-10 text-start">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
            CINEMA ENTRANCE
          </p>

          <h1 className="mt-2 mb-3 text-4xl font-bold tracking-tighter sm:text-5xl">
            Scan. Check. Enjoy.
          </h1>

          <p className="mt-4 text-sm font-semibold leading-6 text-muted-foreground">
            Scan a guest’s ticket to view their booking. Staff PIN is required
            to check in.
          </p>
        </div>

        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex min-h-85 items-center justify-center overflow-hidden rounded-xl bg-muted p-4">
            {!isScanning && !isStarting ? (
              <div className="flex flex-col items-center text-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-muted-foreground"
                >
                  <path d="M4 8V5a1 1 0 0 1 1-1h3" />
                  <path d="M16 4h3a1 1 0 0 1 1 1v3" />
                  <path d="M20 16v3a1 1 0 0 1-1 1h-3" />
                  <path d="M8 20H5a1 1 0 0 1-1-1v-3" />
                  <path d="M7 12h10" />
                </svg>

                <p className="mt-5 text-center text-sm font-medium text-muted-foreground">
                  Position the ticket QR inside the frame.
                </p>
              </div>
            ) : null}

            <div
              id="qr-reader"
              className={`w-full overflow-hidden rounded-lg ${
                isScanning || isStarting ? "block" : "hidden"
              }`}
            />
          </div>

          <div className="mx-auto mt-6 max-w-xl">
            <button
              type="button"
              onClick={startScanner}
              disabled={isStarting || isScanning}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-border bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 5h-4L8 7H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>

              {isStarting
                ? "Starting camera..."
                : isScanning
                  ? "Camera enabled"
                  : "Enable camera"}
            </button>

            {error && (
              <p className="mt-4 text-center text-sm font-medium text-red-500">
                {error}
              </p>
            )}
          </div>

          <p className="mx-auto mt-8 max-w-xl text-center text-xs font-medium leading-6 text-muted-foreground">
            Camera access requires HTTPS or localhost. Scan only Box Office
            tickets. The camera stops after a successful scan.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
