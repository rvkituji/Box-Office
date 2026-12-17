import type { Booking } from "@/app/_hooks/scan/UseScannedBooking";

type BookingTicketProps = {
  booking: Booking;
};

export default function BookingTicket({ booking }: BookingTicketProps) {
  const formatMovieDate = (date: string) => {
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? new Date(`${date}T00:00:00`)
      : new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatPrice = (price: number) =>
    `₮ ${new Intl.NumberFormat("en-US").format(price)}`;

  const posterSrc = booking.moviePoster
    ? /^https?:\/\//i.test(booking.moviePoster)
      ? booking.moviePoster
      : `https://image.tmdb.org/t/p/w185${
          booking.moviePoster.startsWith("/")
            ? booking.moviePoster
            : `/${booking.moviePoster}`
        }`
    : null;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#171717] text-white shadow-sm">
      <div className="flex h-10 items-center justify-between bg-[#E5E5E5] px-4 text-sm font-semibold text-black">
        <span className="flex items-center gap-2">
          <span>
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
          </span>
          Box Office
        </span>

        <span>ADMIT {booking.seats.length}</span>
      </div>

      <div className="flex items-center gap-4 border-b border-white/10 p-4">
        {posterSrc ? (
          <img
            src={posterSrc}
            alt={booking.movieTitle}
            className="h-32 w-21 rounded-md object-cover"
          />
        ) : (
          <div className="flex h-32 w-21 items-center justify-center rounded-md bg-neutral-800 text-xs text-neutral-400">
            No poster
          </div>
        )}

        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{booking.movieTitle}</h2>

          <p className="mt-2 text-sm text-neutral-400">
            {formatMovieDate(booking.movieDate)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs text-neutral-400">Showtime</p>
          <p className="mt-1 font-semibold">{booking.showtime}</p>
        </div>

        <div>
          <p className="text-xs text-neutral-400">Hall</p>
          <p className="mt-1 font-semibold">
            {booking.hall.replace(/^Hall\s*/i, "")}
          </p>
        </div>

        <div>
          <p className="text-xs text-neutral-400">Seats</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {booking.seats.map((seat) => (
              <span
                key={seat}
                className="rounded border border-white/20 px-2 py-0.5 text-xs"
              >
                {seat}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#202020] p-4">
        <p className="text-xs text-neutral-400">Ticket holder</p>

        <p className="mt-1 font-semibold">{booking.fullName}</p>

        <p className="mt-1 text-sm text-neutral-400">
          {booking.phoneNumber.replace(/^(\d{2})\d{4}(\d{2})$/, "$1••••$2")}
        </p>

        <p className="mt-3 font-semibold">
          Total&nbsp;&nbsp; {formatPrice(booking.totalPrice)}
        </p>

        <p className="mt-2 break-all text-xs text-neutral-400">{booking.id}</p>
      </div>
    </div>
  );
}
