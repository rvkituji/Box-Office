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

    const paths: string[] = [];
    let cursor: string | undefined;
    let hasMore = true;

    while (hasMore) {
      const result = await list({
        prefix: "bookings/",
        limit: 1000,
        cursor,
      });

      paths.push(...result.blobs.map((blob) => blob.pathname));

      cursor = result.cursor;
      hasMore = result.hasMore;
    }

    const bookings = await Promise.all(
      paths.map(async (pathname) => {
        const result = await get(pathname, {
          access: "private",
        });

        if (!result || !result.stream) {
          throw new Error(`Unable to read booking: ${pathname}`);
        }

        return (await new Response(result.stream).json()) as Booking;
      }),
    );

    const bookedSeats = bookings
      .filter(
        (booking) =>
          booking.movieTitle === movieTitle &&
          booking.movieDate === movieDate &&
          booking.showtime === showtime &&
          booking.hall === hall,
      )
      .flatMap((booking) => booking.seats);

    return NextResponse.json(
      { bookedSeats: [...new Set(bookedSeats)] },
      {
        headers: {
          "Cache-Control": "no-store",
        },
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
