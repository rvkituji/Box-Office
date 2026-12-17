"use client";

type StaffCheckInProps = {
  pin: string;
  setPin: (value: string) => void;
  isCheckingIn: boolean;
  isCheckedIn: boolean;
  isAlreadyCheckedIn: boolean;
  error: string;
  success: string;
  onCheckIn: () => void;
};

export default function StaffCheckIn({
  pin,
  setPin,
  isCheckingIn,
  isCheckedIn,
  isAlreadyCheckedIn,
  error,
  success,
  onCheckIn,
}: StaffCheckInProps) {
  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Staff admission</h2>

        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
            isCheckedIn
              ? "border-gray-300 bg-gray-100 text-black dark:border-white/15 dark:bg-white/10 dark:text-white"
              : "border-border bg-muted text-muted-foreground"
          }`}
        >
          {isCheckedIn ? "Checked in" : "Awaiting check-in"}
        </span>
      </div>

      {isAlreadyCheckedIn ? (
        <div className="mt-6">
          <p className="rounded-xl border border-gray-300 bg-gray-100 px-4 py-4 text-center text-sm font-medium text-black dark:border-white/15 dark:bg-white/10 dark:text-white">
            This ticket has already been checked in.
          </p>
        </div>
      ) : success ? (
        <div className="mt-6">
          <p className="rounded-xl border border-gray-300 bg-gray-100 px-4 py-4 text-center text-sm font-medium text-black dark:border-white/15 dark:bg-white/10 dark:text-white">
            {success}
          </p>
        </div>
      ) : (
        <>
          <label htmlFor="staff-pin" className="mt-7 block text-sm font-medium">
            Staff PIN
          </label>

          <div className="mt-2 flex gap-2">
            <input
              id="staff-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              placeholder="Enter PIN"
              className="h-13 min-w-0 flex-1 rounded-lg border border-border bg-muted px-3 text-sm outline-none focus:border-foreground"
            />

            <button
              type="button"
              onClick={onCheckIn}
              disabled={!pin.trim() || isCheckingIn}
              className="h-13 flex-1 rounded-lg bg-foreground px-3 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isCheckingIn ? "Checking..." : "Check in ticket"}
            </button>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Checking in admits everyone on this ticket.
          </p>
        </>
      )}

      {error && (
        <p className="mt-4 text-sm font-medium text-red-500">{error}</p>
      )}
    </div>
  );
}
