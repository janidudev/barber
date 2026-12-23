import { bookingOpen, bookingPreview } from "@/lib/booking-open";
import { closedDates, hours, isSample, services, site } from "@/lib/site";
import { BookingForm } from "./booking-form";
import { SampleNote } from "./sample-note";

export function Booking() {
  return (
    <section id="book" className="booking" aria-labelledby="book-title">
      <h2 id="book-title">Book a cut</h2>
      {bookingOpen ? (
        <>
          {(isSample.services || isSample.hours) && (
            <SampleNote what="services, prices and hours" />
          )}
          <BookingForm
            services={services}
            hours={hours}
            closed={closedDates}
            tiktok={site.tiktok}
            preview={bookingPreview}
          />
        </>
      ) : (
        <div className="booking-dm">
          <p>Bookings are by message. Tell JS_TRIMS the cut and the day.</p>
          <a
            className="book is-ink"
            href={site.tiktok.url}
            target="_blank"
            rel="noopener"
          >
            Message on TikTok
          </a>
        </div>
      )}
    </section>
  );
}
