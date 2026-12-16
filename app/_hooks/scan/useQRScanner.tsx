"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

type UseQRScannerProps = {
  onScan: (ticketId: string) => void;
};

export function useQRScanner({ onScan }: UseQRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);
  const hasScannedRef = useRef(false);
  const onScanRef = useRef(onScan);

  const [isStarting, setIsStarting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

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

  const startScanner = useCallback(async () => {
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
          setError("");

          try {
            await scanner.stop();
          } catch (error) {
            console.error("Failed to stop scanner:", error);
          }

          onScanRef.current(ticketId);
        },
        () => {},
      );

      isRunningRef.current = true;
      setIsScanning(true);
    } catch (error) {
      console.error("Camera error:", error);

      isRunningRef.current = false;
      setIsScanning(false);
      scannerRef.current = null;

      setError(
        "Unable to access the camera. Please allow camera permission and try again.",
      );
    } finally {
      setIsStarting(false);
    }
  }, [isStarting]);

  const resetScanner = useCallback(() => {
    hasScannedRef.current = false;
    setError("");
  }, []);

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner && isRunningRef.current) {
        isRunningRef.current = false;
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  return {
    isStarting,
    isScanning,
    error,
    setError,
    startScanner,
    resetScanner,
  };
}
