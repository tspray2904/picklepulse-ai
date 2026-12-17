import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mockDb";
import { createBookingSchema } from "@/types";
import { doBookingRangesOverlap, generateRecurringDates } from "@/lib/courtSchedule";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status");

  let records = db.getBookings();
  if (statusFilter && statusFilter !== "ALL") {
    records = records.filter((b) => b.status === statusFilter);
  }

  return NextResponse.json({ success: true, count: records.length, data: records });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createBookingSchema.parse(body);

    const targetDates = generateRecurringDates(
      validated.bookingDate,
      validated.repeatWeeks
    );

    // Conflict detection across every date in the single/recurring booking series
    const existingBookings = db.getBookings();
    for (const dateStr of targetDates) {
      const conflict = existingBookings.find(
        (b) =>
          b.courtId === validated.courtId &&
          b.date === dateStr &&
          b.status !== "CANCELLED" &&
          doBookingRangesOverlap(
            b.timeSlot,
            b.durationHours,
            validated.timeSlot,
            validated.durationHours
          )
      );

      if (conflict) {
        return NextResponse.json(
          {
            success: false,
            error: `Trùng khung giờ ngày ${dateStr}: ${conflict.courtName} đã có người đặt lúc ${conflict.timeSlot} (${conflict.durationHours} giờ).`,
          },
          { status: 409 }
        );
      }
    }

    const createdList = db.createRecurringBookings(validated);
    return NextResponse.json(
      {
        success: true,
        data: createdList[0],
        createdBookings: createdList,
        count: createdList.length,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.errors ? err.errors : err.message },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { success: false, error: "Thiếu mã đặt sân (id)" },
      { status: 400 }
    );
  }

  const removed = db.deleteBooking(id);
  if (!removed) {
    return NextResponse.json(
      { success: false, error: "Không tìm thấy lịch đặt sân" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, message: `Đã hủy đặt sân ${id}.` });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !["CONFIRMED", "CHECKED_IN", "PENDING", "CANCELLED"].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Cần truyền mã đặt sân (id) và trạng thái hợp lệ." },
        { status: 400 }
      );
    }

    const updated = db.updateBookingStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy lịch đặt sân" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Cập nhật lịch đặt sân thất bại" },
      { status: 400 }
    );
  }
}
