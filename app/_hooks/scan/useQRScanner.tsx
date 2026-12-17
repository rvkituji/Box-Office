"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useZxing } from "react-zxing";

type UseQRScannerProps = {
  onScan: (ticketId: string) => void;
};

export function useQRScanner({ onScan }: UseQRScannerProps) {
  const [isStarting, setIsStarting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");

  const hasScannedRef = useRef(false);
  const onScanRef = useRef(onScan);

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

  const { ref } = useZxing({
    paused: !isScanning,
    constraints: {
      video: {
        facingMode: { ideal: "environment" },
      },
      audio: false,
    },
    onDecodeResult(result) {
      if (hasScannedRef.current) return;

      const ticketId = getTicketId(result.rawValue);
      if (!ticketId) {
        setError("Invalid ticket QR code. Please scan a Box Office ticket.");
        return;
      }

      hasScannedRef.current = true;
      setIsScanning(false);
      setIsStarting(false);
      setError("");

      onScanRef.current(ticketId);
    },
    onError(error) {
      console.error("QR scanner error:", error);
    },
  });

  useEffect(() => {
    if (!isScanning || !isStarting) return;

    const video = ref.current;

    if (!video) return;

    const handlePlaying = () => {
      setIsStarting(false);
    };

    video.addEventListener("playing", handlePlaying);

    if (!video.paused) {
      setIsStarting(false);
    }

    return () => {
      video.removeEventListener("playing", handlePlaying);
    };
  }, [isScanning, isStarting, ref]);

  const startScanner = useCallback(() => {
    if (isStarting || isScanning) return;

    hasScannedRef.current = false;
    setError("");
    setIsStarting(true);
    setIsScanning(true);
  }, [isStarting, isScanning]);

  const resetScanner = useCallback(() => {
    hasScannedRef.current = false;
    setError("");
    setIsStarting(false);
    setIsScanning(false);
  }, []);

  return {
    ref,
    isStarting,
    isScanning,
    error,
    setError,
    startScanner,
    resetScanner,
  };
}
