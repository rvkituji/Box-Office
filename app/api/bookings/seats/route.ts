import { get, list } from "@vercel/blob";
import { NextResponse } from "next/server";

type Booking = {
  movieTitle: string;
  movieDate: string;
  showtime: string;
  hall: string;
  seats: string[];
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const movieTitle = searchParams.get("movieTitle");
    const movieDate = searchParams.get("movieDate");
    const showtime = searchParams.get("showtime");
    const hall = searchParams.get("hall");

    if (!movieTitle || !movieDate || !showtime || !hall) {
      return NextResponse.json(
        { error: "Missing screening information." },
        { status: 400 },
      );
    }

    let cursor: string | undefined;
    const bookedSeats: string[] = [];

    do {
      const result = await list({
        prefix: "bookings/",
        cursor,
      });

      for (const blob of result.blobs) {
        const bookingResult = await get(blob.pathname, {
          access: "private",
        });

        if (
          !bookingResult ||
          bookingResult.statusCode !== 200 ||
          !bookingResult.stream
        ) {
          continue;
        }

        const booking = (await new Response(
          bookingResult.stream,
        ).json()) as Booking;

        const matchesScreening =
          booking.movieTitle === movieTitle &&
          booking.movieDate === movieDate &&
          booking.showtime === showtime &&
          booking.hall === hall;

        if (matchesScreening && Array.isArray(booking.seats)) {
          bookedSeats.push(...booking.seats);
        }
      }

      cursor = result.hasMore ? result.cursor : undefined;
    } while (cursor);

    return NextResponse.json(
      { bookedSeats },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("Failed to load booked seats:", error);

    return NextResponse.json(
      { error: "Unable to load booked seats." },
      { status: 500 },
    );
  }
}
