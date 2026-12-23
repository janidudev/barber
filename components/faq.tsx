import { bookingOpen } from "@/lib/booking-open";
import { address, isSample, services, site } from "@/lib/site";

const range = (values: number[], show: (n: number) => string) => {
  const low = Math.min(...values);
  const high = Math.max(...values);
  return low === high ? show(low) : show(low) + " to " + show(high);
};

// Every answer comes from confirmed details. Questions without one are left out.
const questions: [question: string, answer: string | null | false][] = [
  [
    "How do I book a haircut?",
    bookingOpen
      ? "Choose a service, a day and a time in the booking form, then leave a way to reach you. JS_TRIMS replies to confirm."
      : `Send a message to ${site.tiktok.handle} on TikTok with the cut you want and the day that suits.`,
  ],
  [
    "Is my time booked as soon as I send the form?",
    bookingOpen &&
      "No. It is a request. Your time is booked once JS_TRIMS confirms it with you.",
  ],
  [
    "Which services can I choose?",
    services.length > 0 && services.map((s) => s.name).join(", ") + ".",
  ],
  [
    "How much does a haircut cost?",
    services.length > 0 &&
      range(
        services.map((s) => s.priceAud),
        (n) => "$" + n,
      ) +
        ", depending on the service. Every price is in the list above." +
        (isSample.services ? " These are example prices." : ""),
  ],
  [
    "How long does an appointment take?",
    services.length > 0 &&
      range(
        services.map((s) => s.minutes),
        String,
      ) + " minutes, depending on the service.",
  ],
  ["Where are you located?", address],
  ["Do you accept walk-ins?", site.policies.walkIns],
  ["How can I cancel or reschedule?", site.policies.cancelling],
  ["What payment methods do you accept?", site.policies.payment],
];

export function Faq() {
  return (
    <section className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Before you book</h2>
      <div>
        {questions.map(
          ([question, answer]) =>
            answer && (
              <details key={question} name="faq">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ),
        )}
      </div>
    </section>
  );
}
