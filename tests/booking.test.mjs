import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRequest, deliver, emailFor } from "../lib/booking.ts";
import { openDates, timeLabel, timesOn } from "../lib/slots.ts";

const services = [
  { slug: "fade", name: "Fade", description: "", priceAud: 10, minutes: 45 },
];
const hours = [
  { day: 4, open: "09:00", close: "12:00" },
  { day: 4, open: "13:00", close: "15:00" },
  { day: 6, open: "09:00", close: "11:00" },
];
// Thursday 24 December 2026, 10:10 am in Brisbane.
const now = Date.parse("2026-12-24T00:10:00Z");
const closed = ["2027-01-02"];
const setup = { services, hours, closed, now };
const good = {
  service: "fade",
  style: "mid-fade",
  date: "2026-12-31",
  time: "09:30",
  name: "  Sam\nTaylor ",
  contact: "sam@example.com",
  notes: "",
  company: "",
};
const env = {
  RESEND_API_KEY: "k",
  BOOKING_TO: "to@x.au",
  BOOKING_FROM: "f@x.au",
};
const errorsFor = (change) =>
  checkRequest({ ...good, ...change }, setup).errors;

test("times fit the service, respect breaks and skip the past", () => {
  assert.deepEqual(timesOn("2026-12-31", 45, hours, now), [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "13:00",
    "13:30",
    "14:00",
  ]);
  assert.equal(timesOn("2026-12-24", 45, hours, now)[0], "10:30");
  assert.deepEqual(timesOn("2026-12-23", 45, hours, now), []);
  assert.deepEqual(timesOn("2026-12-25", 45, hours, now), []);
});
test("the date is Brisbane's, not the server's", () => {
  // 11:30 pm UTC on Wednesday is already Thursday morning in Brisbane.
  const late = Date.parse("2026-12-23T23:30:00Z");
  assert.equal(openDates(45, hours, late, [])[0], "2026-12-24");
  assert.equal(
    timeLabel("00:30") + timeLabel("12:00"),
    "12:30\u00a0am12:00\u00a0pm",
  );
});
test("a valid request is accepted and tidied", () => {
  const { request } = checkRequest(good, setup);
  assert.equal(request.name, "Sam Taylor");
  const email = emailFor(request);
  assert.equal(email.reply_to, "sam@example.com");
  assert.match(email.text, /not confirmed until you reply/);
  assert.match(email.text, /Fade: Mid fade/);
  assert.doesNotMatch(email.subject, /\n/);
});
test("bad requests name the field to fix", () => {
  assert.ok(errorsFor({ service: "nope" }).service);
  assert.ok(errorsFor({ date: "2026-12-25" }).date, "closed day");
  assert.ok(errorsFor({ date: "2027-01-02" }).date, "holiday");
  assert.ok(errorsFor({ date: "2026-12-17" }).date, "past day");
  assert.ok(errorsFor({ date: "2027-03-04" }).date, "too far ahead");
  assert.ok(errorsFor({ date: "2026-12-24", time: "09:00" }).time, "past time");
  assert.ok(errorsFor({ time: "12:00" }).time, "during the break");
  assert.ok(errorsFor({ name: " " }).name);
  assert.ok(errorsFor({ contact: "hello" }).contact);
  assert.ok(errorsFor({ notes: "x".repeat(501) }).notes);
  assert.ok(checkRequest(null, setup).errors);
  for (const contact of ["0400 000 000", "+61 400 000 000", "@some.one"])
    assert.equal(errorsFor({ contact }), undefined, contact);
});
test("success means the email service accepted it", async () => {
  const { request } = checkRequest(good, setup);
  const calls = [];
  const reply = (status) => async (url, init) => {
    calls.push(init.headers["Idempotency-Key"]);
    return new Response("{}", { status });
  };
  const quiet = console.error;
  console.error = () => {};
  assert.equal(await deliver(request, env, reply(200)), true);
  assert.equal(await deliver(request, env, reply(200)), true);
  assert.equal(calls[0], calls[1], "a repeat reuses the key");
  const other = { ...request, time: "10:00" };
  await deliver(other, env, reply(200));
  assert.notEqual(calls[0], calls[2]);
  assert.equal(await deliver(request, env, reply(422)), false);
  assert.equal(
    await deliver(request, env, async () => {
      throw new Error("offline");
    }),
    false,
  );
  assert.equal(await deliver(request, {}, reply(200)), false, "no keys set");
  console.error = quiet;
});
