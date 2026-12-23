import { booking } from "@/lib/navigation";
import { isSample, services } from "@/lib/site";
import { SampleNote } from "./sample-note";

export function Services() {
  if (!services.length) return null;
  return (
    <section
      id="services"
      className="services"
      aria-labelledby="services-title"
    >
      <h2 id="services-title">Services and prices</h2>
      {isSample.services && <SampleNote what="services and prices" />}
      <ul>
        {services.map((s) => (
          <li key={s.slug}>
            <h3>
              <a
                href={booking}
                data-service={s.slug}
                aria-label={"Book " + s.name}
              >
                {s.name}
              </a>
            </h3>
            <p className="service-text">{s.description}</p>
            <p className="service-time">{s.minutes} min</p>
            <p className="service-price">
              <span className="sr-only">Price: </span>${s.priceAud}
            </p>
            <span className="service-book" aria-hidden>
              Book
            </span>
          </li>
        ))}
      </ul>
      <p className="services-note">Prices are in Australian dollars.</p>
    </section>
  );
}
