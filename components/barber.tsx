import { site } from "@/lib/site";

// Confirmed facts only. A name and bio from lib/site.ts replace the defaults.
export function Barber() {
  return (
    <section id="about" className="barber" aria-labelledby="about-title">
      <h2 id="about-title">
        {site.barberName ? "Meet " + site.barberName : "Meet your barber"}
      </h2>
      <div>
        <p className="barber-lead">
          {site.bio ??
            "You message one person, and that person cuts your hair."}
        </p>
        <p>
          JS_TRIMS is an independent barber in Brisbane, working on fades,
          tapers and textured tops. New cuts go up on TikTok.
        </p>
        <a
          className="cut-link is-drawn"
          href={site.tiktok.url}
          target="_blank"
          rel="noopener"
        >
          Follow {site.tiktok.handle}
        </a>
      </div>
    </section>
  );
}
