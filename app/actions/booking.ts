"use server";
import { checkRequest, deliver, type Errors } from "@/lib/booking";
import { bookingPreview } from "@/lib/booking-open";
import { closedDates, hours, services } from "@/lib/site";

export type BookingResult =
  | { ok: true; preview?: boolean }
  | { ok: false; errors: Errors }
  | { ok: false; errors: null };

export async function requestBooking(input: unknown): Promise<BookingResult> {
  const checked = checkRequest(input, {
    services,
    hours,
    closed: closedDates,
    now: Date.now(),
  });
  if ("errors" in checked) return { ok: false, errors: checked.errors };
  // A filled trap field gets the same honest "not sent" answer as a failure.
  if (checked.request.company) return { ok: false, errors: null };
  if (bookingPreview) return { ok: true, preview: true };
  return (await deliver(checked.request, process.env))
    ? { ok: true }
    : { ok: false, errors: null };
}
