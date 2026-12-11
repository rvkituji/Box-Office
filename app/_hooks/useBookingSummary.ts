import { HALLS } from "@/constants/hall";

type HallId = keyof typeof HALLS;

type UseBookingSummaryProps = {
  selectedDate: number;
  time: string | null;
  hall: HallId;
  selectedSeats: string[];
};

export function useBookingSummary({
  selectedDate,
  time,
  hall,
  selectedSeats,
}: UseBookingSummaryProps) {
  const bookingDate = new Date();
  bookingDate.setDate(bookingDate.getDate() + selectedDate);

  const formattedDate = bookingDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const formattedTime = time
    ? (() => {
        const [hours, minutes] = time.split(":").map(Number);

        return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
          "en-US",
          {
            hour: "numeric",
            minute: "2-digit",
          },
        );
      })()
    : null;

  const vipRows = HALLS[hall].vipRows;

  const seatDetails = selectedSeats.map((seatId) => {
    const match = seatId.match(/^([A-Z]+)(\d+)$/);

    const row = match?.[1] ?? "";
    const number = match?.[2] ?? "";
    const isVip = vipRows.includes(row);

    return {
      id: seatId,
      row,
      number,
      isVip,
      price: isVip ? 40000 : 20000,
    };
  });

  const selectedCount = seatDetails.length;

  const totalPrice = seatDetails.reduce((total, seat) => total + seat.price, 0);

  return {
    formattedDate,
    formattedTime,
    seatDetails,
    selectedCount,
    totalPrice,
  };
}
