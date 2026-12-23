// Validates a booking request and hands it to the email service.
// Server only: imported by app/actions/booking.ts and the tests.
import { createHash } from "node:crypto";
import { z } from "zod";
import { contactHelp, isContact } from "./contact.ts";
import { fades } from "./fade.ts";
import type { OpeningHours, Service } from "./site.ts";
import { dateLabel, openDates, timeLabel, timesOn } from "./slots.ts";

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();
const shape = z.object({
  service: z.string().max(60),
  style: z.string().max(30).nullable(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z
    .string()
    .max(200)
    .transform(oneLine)
    .refine((s) => s.length >= 2 && s.length <= 60, "Enter your name."),
  contact: z
    .string()
    .max(200)
    .transform(oneLine)
    .refine(isContact, contactHelp),
  notes: z
    .string()
    .max(500, "Keep notes under 500 characters.")
    .transform((s) => s.trim()),
  /** Hidden from people. Anything here means a bot filled the form. */
  company: z.string().max(200),
});

export type Field = "service" | "date" | "time" | "name" | "contact" | "notes";
export type Errors = Partial<Record<Field, string>>;
export type BookingRequest = z.output<typeof shape> & { serviceInfo: Service };

export function checkRequest(
  input: unknown,
  setup: {
    services: Service[];
    hours: OpeningHours[];
    closed: string[];
    now: number;
  },
): { request: BookingRequest } | { errors: Errors } {
  const parsed = shape.safeParse(input);
  if (!parsed.success) {
    const errors: Errors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as Field;
      errors[field] ??=
        field === "date"
          ? "Choose a day."
          : field === "time"
            ? "Choose a time."
            : issue.message;
    }
    return { errors };
  }
  const data = parsed.data;
  const serviceInfo = setup.services.find((s) => s.slug === data.service);
  if (!serviceInfo) return { errors: { service: "Choose a service." } };
  const { minutes } = serviceInfo;
  if (
    !openDates(minutes, setup.hours, setup.now, setup.closed).includes(
      data.date,
    )
  )
    return { errors: { date: "That day is no longer open. Choose another." } };
  if (!timesOn(data.date, minutes, setup.hours, setup.now).includes(data.time))
    return { errors: { time: "That time has passed. Choose another." } };
  return { request: { ...data, serviceInfo } };
}

export function emailFor(r: BookingRequest) {
  const when =
    dateLabel(r.date, "long") + " at " + timeLabel(r.time) + " (Brisbane)";
  const style = fades.find((f) => f.slug === r.style)?.name;
  return {
    subject: `Booking request: ${r.name}, ${dateLabel(r.date)} ${timeLabel(r.time)}`,
    text: [
      "New booking request from the website. It is not confirmed until you reply.",
      "",
      `Service: ${r.serviceInfo.name} ($${r.serviceInfo.priceAud}, ${r.serviceInfo.minutes} min)`,
      ...(style ? ["Fade: " + style] : []),
      "Preferred time: " + when,
      "Name: " + r.name,
      "Contact: " + r.contact,
      ...(r.notes ? ["", "Notes:", r.notes] : []),
    ].join("\n"),
    ...(r.contact.includes("@") && !r.contact.startsWith("@")
      ? { reply_to: r.contact }
      : {}),
  };
}

type Env = Record<string, string | undefined>;
export const emailReady = (env: Env) =>
  Boolean(env.RESEND_API_KEY && env.BOOKING_TO && env.BOOKING_FROM);

/** True only when the email service has accepted the message. */
export async function deliver(
  request: BookingRequest,
  env: Env,
  send: typeof fetch = fetch,
) {
  if (!emailReady(env)) return false;
  const body = JSON.stringify({
    from: env.BOOKING_FROM,
    to: [env.BOOKING_TO],
    ...emailFor(request),
  });
  try {
    const response = await send(
      (env.RESEND_BASE_URL || "https://api.resend.com") + "/emails",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Content-Type": "application/json",
          // Same request, same key: Resend sends one email per 24 hours.
          "Idempotency-Key":
            "booking/" + createHash("sha256").update(body).digest("hex"),
        },
        body,
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!response.ok) console.error("Booking email refused", response.status);
    return response.ok;
  } catch (error) {
    console.error("Booking email failed", (error as Error).name);
    return false;
  }
}
