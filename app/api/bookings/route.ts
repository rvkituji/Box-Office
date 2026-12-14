import { get, list, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";



type BookingData = {
  movieTitle: string;
  moviePoster: string | null;
  movieDate: string;
  showtime: string;
  hall: string;
  seats: string[];
  totalPrice: number;
  fullName: string;
  phoneNumber: string;
};

type ExistingBooking = {
  movieTitle: string;
  movieDate: string;
  showtime: string;
  hall: string;
  seats: string[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BookingData;

    const {
      movieTitle,
      moviePoster,
      movieDate,
      showtime,
      hall,
      seats,
      totalPrice,
      fullName,
      phoneNumber,
    } = body;

    if (
      typeof movieTitle !== "string" ||
      !movieTitle.trim() ||
      typeof movieDate !== "string" ||
      !movieDate.trim() ||
      typeof showtime !== "string" ||
      !showtime.trim() ||
      typeof hall !== "string" ||
      !hall.trim() ||
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof phoneNumber !== "string" ||
      !/^\d{8}$/.test(phoneNumber)
    ) {
      return NextResponse.json(
        { error: "Please provide valid booking information." },
        { status: 400 },
      );
    }

    if (moviePoster !== null && typeof moviePoster !== "string") {
      return NextResponse.json(
        { error: "Invalid movie poster." },
        { status: 400 },
      );
    }

    if (
      !Array.isArray(seats) ||
      seats.length === 0 ||
      seats.length > 8 ||
      !seats.every((seat) => typeof seat === "string" && seat.trim()) ||
      new Set(seats).size !== seats.length
    ) {
      return NextResponse.json(
        { error: "Please select between 1 and 8 valid seats." },
        { status: 400 },
      );
    }

    if (
      typeof totalPrice !== "number" ||
      !Number.isFinite(totalPrice) ||
      totalPrice < 0
    ) {
      return NextResponse.json(
        { error: "Invalid booking price." },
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

    const existingBookings = await Promise.all(
      paths.map(async (pathname) => {
        const result = await get(pathname, {
          access: "private",
        });

        if (!result || !result.stream) {
          throw new Error(`Unable to read booking: ${pathname}`);
        }

        return (await new Response(result.stream).json()) as ExistingBooking;
      }),
    );

    const bookedSeats = existingBookings
      .filter(
        (booking) =>
          booking.movieTitle === movieTitle &&
          booking.movieDate === movieDate &&
          booking.showtime === showtime &&
          booking.hall === hall,
      )
      .flatMap((booking) => booking.seats);

    const unavailableSeats = seats.filter((seat) => bookedSeats.includes(seat));

    if (unavailableSeats.length > 0) {
      return NextResponse.json(
        {
          error: "Some selected seats are already booked.",
          bookedSeats: unavailableSeats,
        },
        { status: 409 },
      );
    }

    const id = randomUUID();

    const booking = {
      movieTitle: movieTitle.trim(),
      moviePoster,
      movieDate,
      showtime,
      hall,
      seats,
      totalPrice,
      fullName: fullName.trim(),
      phoneNumber,
      id,
      createdAt: new Date().toISOString(),
    };

    await put(`bookings/${id}.json`, JSON.stringify(booking), {
      access: "private",
      addRandomSuffix: false,
      contentType: "application/json",
    });

    return NextResponse.json(
      { id },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Booking creation failed:", error);

    return NextResponse.json(
      { error: "Unable to create booking. Please try again." },
      { status: 500 },
    );
  }
}
