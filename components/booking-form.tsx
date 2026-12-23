"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { requestBooking } from "@/app/actions/booking";
import type { Errors } from "@/lib/booking";
import { contactHelp, isContact } from "@/lib/contact";
import { fades } from "@/lib/fade";
import type { OpeningHours, Service } from "@/lib/site";
import { dateLabel, openDates, timeLabel, timesOn } from "@/lib/slots";

const empty = {
  service: "",
  style: null as string | null,
  date: "",
  time: "",
  name: "",
  contact: "",
  notes: "",
  company: "",
};
const steps = ["service", "date", "time", "details", "review"] as const;
type Step = (typeof steps)[number];
const titles: Record<Step, string> = {
  service: "What are you after?",
  date: "Which day suits?",
  time: "What time?",
  details: "Who is it for?",
  review: "Check and send",
};

export function BookingForm({
  services,
  hours,
  closed,
  tiktok,
  preview,
}: {
  services: Service[];
  hours: OpeningHours[];
  closed: string[];
  tiktok: { handle: string; url: string };
  preview: boolean;
}) {
  const [form, setForm] = useState(empty);
  const [step, setStep] = useState<Step>("service");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"open" | "failed" | "sent">("open");
  const [sending, startSending] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const service = services.find((s) => s.slug === form.service);
  const style = fades.find((f) => f.slug === form.style);

  // Move focus with the step, but only after a choice made inside the form.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = false;
  }, [step, status]);

  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
  };
  /** Applies a choice, then opens the first question still unanswered. */
  const choose = (change: Partial<typeof empty>, focus = true) => {
    const next = { ...form, ...change };
    const minutes = services.find((s) => s.slug === next.service)?.minutes;
    if (
      minutes &&
      next.date &&
      !timesOn(next.date, minutes, hours, Date.now()).includes(next.time)
    )
      next.time = "";
    setForm(next);
    setErrors({});
    setStatus("open");
    moved.current = focus;
    setStep(
      !next.service
        ? "service"
        : !next.date
          ? "date"
          : !next.time
            ? "time"
            : next.name && next.contact
              ? "review"
              : "details",
    );
  };

  // "Book" links elsewhere on the page can carry a service or a fade.
  const chooseLatest = useRef(choose);
  useEffect(() => {
    chooseLatest.current = choose;
  });
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLElement>(
        "[data-service], [data-style]",
      );
      if (link?.dataset.service)
        chooseLatest.current({ service: link.dataset.service }, false);
      else if (link?.dataset.style)
        chooseLatest.current({ style: link.dataset.style }, false);
    };
    document.addEventListener("click", pick);
    return () => document.removeEventListener("click", pick);
  }, []);

  const saveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    if (form.name.trim().length < 2) found.name = "Enter your name.";
    if (!isContact(form.contact.trim())) found.contact = contactHelp;
    setErrors(found);
    if (found.name || found.contact)
      document.getElementById(found.name ? "b-name" : "b-contact")?.focus();
    else go("review");
  };

  const submit = () =>
    startSending(async () => {
      const result = await requestBooking(form).catch(() => null);
      moved.current = true;
      if (result?.ok) return setStatus("sent");
      if (result?.errors) {
        const e = result.errors;
        setErrors(e);
        setStatus("open");
        setStep(
          e.service ? "service" : e.date ? "date" : e.time ? "time" : "details",
        );
      } else setStatus("failed");
    });

  if (status === "sent")
    return (
      <div className="booking-sent">
        <h3 ref={heading} tabIndex={-1}>
          {preview ? "Preview only." : "Request sent."}
        </h3>
        <p>
          {service?.name}, {dateLabel(form.date, "long")} at{" "}
          {timeLabel(form.time)}.{" "}
          {preview
            ? "Nothing was sent. On the live site this request goes to JS_TRIMS, who replies to "
            : "This is not booked yet. JS_TRIMS will reply to "}
          <strong>{form.contact}</strong> to confirm.
        </p>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            moved.current = true;
            setForm(empty);
            setStep("service");
            setStatus("open");
          }}
        >
          Send another request
        </button>
      </div>
    );

  const blank = (to: Step, value: string | undefined, label: string) => (
    <button
      type="button"
      className="blank"
      data-filled={value ? "" : undefined}
      disabled={!value}
      aria-label={value ? `Change ${label}: ${value}` : label + " not chosen"}
      onClick={() => go(to)}
    >
      {value ?? "\u00a0"}
    </button>
  );

  return (
    <div className="booking-form">
      <div className="ask">
        <p>
          <span>I’d like a {blank("service", service?.name, "service")}</span>{" "}
          <span>
            on{" "}
            {blank("date", form.date ? dateLabel(form.date) : undefined, "day")}
          </span>{" "}
          <span>
            at{" "}
            {blank(
              "time",
              form.time ? timeLabel(form.time) : undefined,
              "time",
            )}
          </span>
        </p>
        {style && (
          <p className="ask-style">
            With a {style.name.toLowerCase()}.{" "}
            <button
              type="button"
              className="text-button"
              onClick={() => setForm({ ...form, style: null })}
            >
              Remove
            </button>
          </p>
        )}
      </div>

      <div className="step">
        <p className="step-count">
          Step {steps.indexOf(step) + 1} of {steps.length}
        </p>
        <h3 ref={heading} tabIndex={-1}>
          {titles[step]}
        </h3>
        {step !== "details" && Object.values(errors)[0] && (
          <p className="field-error" role="alert">
            {Object.values(errors)[0]}
          </p>
        )}

        {step === "service" && (
          <ul className="pick-grid is-services">
            {services.map((s) => (
              <li key={s.slug}>
                <button
                  type="button"
                  aria-pressed={s.slug === form.service}
                  onClick={() => choose({ service: s.slug })}
                >
                  <strong>{s.name}</strong>
                  <span>
                    {s.minutes} min, ${s.priceAud}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === "date" && service && (
          <ul className="pick-grid">
            {openDates(service.minutes, hours, Date.now(), closed).map((d) => {
              const [weekday, day] = dateLabel(d)
                .replace(",", "")
                .split(" ", 2);
              return (
                <li key={d}>
                  <button
                    type="button"
                    aria-label={dateLabel(d, "long")}
                    aria-pressed={d === form.date}
                    onClick={() => choose({ date: d })}
                  >
                    <span>{weekday}</span>
                    <strong>{day}</strong>
                    <span>{dateLabel(d).split(" ").pop()}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {step === "time" && service && (
          <>
            <p className="step-help">
              These are opening hours, not a live diary. JS_TRIMS will confirm
              or suggest another time.
            </p>
            <ul className="pick-grid is-times">
              {timesOn(form.date, service.minutes, hours, Date.now()).map(
                (t) => (
                  <li key={t}>
                    <button
                      type="button"
                      aria-pressed={t === form.time}
                      onClick={() => choose({ time: t })}
                    >
                      {timeLabel(t)}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </>
        )}

        {step === "details" && (
          <form className="fields" noValidate onSubmit={saveDetails}>
            <label htmlFor="b-name">Your name</label>
            <input
              id="b-name"
              autoComplete="name"
              maxLength={60}
              value={form.name}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "e-name" : undefined}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && (
              <p id="e-name" className="field-error">
                {errors.name}
              </p>
            )}
            <label htmlFor="b-contact">Mobile, email or TikTok handle</label>
            <input
              id="b-contact"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              value={form.contact}
              aria-invalid={!!errors.contact}
              aria-describedby={errors.contact ? "e-contact" : undefined}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
            />
            {errors.contact && (
              <p id="e-contact" className="field-error">
                {errors.contact}
              </p>
            )}
            <label htmlFor="b-notes">Anything to add? (optional)</label>
            <textarea
              id="b-notes"
              rows={3}
              maxLength={500}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            {errors.notes && <p className="field-error">{errors.notes}</p>}
            <div className="trap" aria-hidden>
              <label htmlFor="b-company">Leave this empty</label>
              <input
                id="b-company"
                tabIndex={-1}
                autoComplete="off"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>
            <button type="submit" className="book is-ink">
              Review request
            </button>
          </form>
        )}

        {step === "review" && service && (
          <>
            <dl className="review">
              <div>
                <dt>Service</dt>
                <dd>
                  {service.name}, ${service.priceAud}, {service.minutes} min
                </dd>
              </div>
              <div>
                <dt>Preferred time</dt>
                <dd>
                  {dateLabel(form.date, "long")} at {timeLabel(form.time)}
                </dd>
              </div>
              <div>
                <dt>Name</dt>
                <dd>{form.name}</dd>
              </div>
              <div>
                <dt>Reply to</dt>
                <dd>{form.contact}</dd>
              </div>
              {form.notes && (
                <div>
                  <dt>Notes</dt>
                  <dd>{form.notes}</dd>
                </div>
              )}
            </dl>
            {status === "failed" && (
              <p className="field-error" role="alert">
                Your request was not sent. Nothing you typed is lost, so try
                again, or{" "}
                <a href={tiktok.url} target="_blank" rel="noopener">
                  message {tiktok.handle} on TikTok
                </a>
                .
              </p>
            )}
            <button
              type="button"
              className="book is-ink"
              disabled={sending}
              onClick={submit}
            >
              {sending ? "Sending" : "Send request"}
            </button>
            <p className="step-help">
              {preview
                ? "This is a preview, so nothing will be sent or saved."
                : "No payment now. Your details are only used to arrange this cut."}{" "}
              <a href="/privacy">Privacy</a>
            </p>
          </>
        )}

        {step !== "service" && (
          <button
            type="button"
            className="text-button"
            disabled={sending}
            onClick={() => go(steps[steps.indexOf(step) - 1])}
          >
            Back
          </button>
        )}
      </div>
    </div>
  );
}
