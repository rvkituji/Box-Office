import { get, put } from "@vercel/blob";
import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    const isValidId =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      );

    if (!isValidId) {
      return NextResponse.json(
        { error: "Invalid ticket ID." },
        { status: 400 },
      );
    }

    const staffPin = process.env.STAFF_PIN;

    if (!staffPin) {
      return NextResponse.json(
        { error: "Staff PIN is not configured." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const { pin } = body;

    if (typeof pin !== "string" || !pin.trim()) {
      return NextResponse.json(
        { error: "Please enter the staff PIN." },
        { status: 400 },
      );
    }

    const submittedHash = createHash("sha256").update(pin).digest();
    const correctHash = createHash("sha256").update(staffPin).digest();

    if (!timingSafeEqual(submittedHash, correctHash)) {
      return NextResponse.json(
        { error: "Incorrect staff PIN." },
        { status: 401 },
      );
    }

    const pathname = `bookings/${id}.json`;

    const result = await get(pathname, {
      access: "private",
    });

    if (!result || result.statusCode !== 200 || !result.stream) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    const booking = await new Response(result.stream).json();

    if (booking.checkedInAt) {
      return NextResponse.json(
        {
          error: "This ticket has already been checked in.",
          checkedInAt: booking.checkedInAt,
        },
        { status: 409 },
      );
    }

    const updatedBooking = {
      ...booking,
      checkedInAt: new Date().toISOString(),
    };

    await put(pathname, JSON.stringify(updatedBooking), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });

    return NextResponse.json({
      success: true,
      message: "Ticket checked in successfully.",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error("Ticket check-in failed:", error);

    return NextResponse.json(
      { error: "Unable to check in ticket." },
      { status: 500 },
    );
  }
}
