import { address, hours, isSample, site } from "@/lib/site";
import { timeLabel } from "@/lib/slots";
import { SampleNote } from "./sample-note";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function Location() {
  return (
    <section id="contact" className="location" aria-labelledby="contact-title">
      <h2 id="contact-title">{site.city}</h2>
      {(isSample.address || isSample.hours) && (
        <SampleNote what="location and hours" />
      )}
      <div className="location-grid">
        <div>
          <h3>Find JS_TRIMS</h3>
          {address ? (
            <>
              {isSample.address ? (
                <p>Exact address to be confirmed.</p>
              ) : (
                <address>{address}</address>
              )}
              <a
                className="cut-link is-drawn"
                href={
                  "https://www.google.com/maps/dir/?api=1&destination=" +
                  encodeURIComponent(address)
                }
                target="_blank"
                rel="noopener"
              >
                Get directions
              </a>
            </>
          ) : (
            <p>Message JS_TRIMS on TikTok for the address.</p>
          )}
          {site.policies.parking && <p>{site.policies.parking}</p>}
          <ul className="contact-list">
            <li>
              <a
                className="cut-link is-drawn"
                href={site.tiktok.url}
                target="_blank"
                rel="noopener"
              >
                {site.tiktok.handle} on TikTok
              </a>
            </li>
            {site.phone && (
              <li>
                <a
                  className="cut-link is-drawn"
                  href={"tel:" + site.phone.replace(/\s/g, "")}
                >
                  {site.phone}
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <a className="cut-link is-drawn" href={"mailto:" + site.email}>
                  {site.email}
                </a>
              </li>
            )}
          </ul>
        </div>
        {hours.length > 0 && (
          <div>
            <h3>Hours</h3>
            <dl className="hours">
              {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                const open = hours.filter((h) => h.day === day);
                return (
                  <div key={day}>
                    <dt>{days[day]}</dt>
                    <dd>
                      {open.length
                        ? open
                            .map(
                              (h) =>
                                timeLabel(h.open) + " to " + timeLabel(h.close),
                            )
                            .join(", ")
                        : "Closed"}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        )}
        {address && (
          <iframe
            className="map"
            title={"Map of " + address}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={
              "https://www.google.com/maps?output=embed&q=" +
              encodeURIComponent(address)
            }
          />
        )}
      </div>
    </section>
  );
}
