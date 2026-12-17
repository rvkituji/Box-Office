"use client";

type QRScannerProps = {
  ref: React.RefObject<HTMLVideoElement | null>;
  isStarting: boolean;
  isScanning: boolean;
  error: string;
  onStart: () => void;
};

export default function QRScanner({
  ref,
  isStarting,
  isScanning,
  error,
  onStart,
}: QRScannerProps) {
  return (
    <div className="mx-auto rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="flex min-h-85 items-center justify-center overflow-hidden rounded-xl bg-muted p-4">
        {!isScanning && !isStarting && (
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

            <p className="mt-5 text-sm font-medium text-muted-foreground">
              Position the ticket QR inside the frame.
            </p>
          </div>
        )}

        <video
          ref={ref}
          muted
          playsInline
          className={`w-full rounded-lg object-cover ${
            isScanning || isStarting ? "block" : "hidden"
          }`}
        />
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={isStarting || isScanning}
        className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-border bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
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

      <p className="mt-8 text-center text-xs font-medium leading-6 text-muted-foreground">
        Camera access requires HTTPS or localhost. Scan only Box Office tickets.
        The camera stops after a successful scan.
      </p>
    </div>
  );
}
