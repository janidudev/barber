import { booking, work } from "@/lib/navigation";
import { site } from "@/lib/site";
import { HeroVideo } from "./hero-video";

// Clipper guard sizes, longest to skin. Each headline line is "cut" to its guard.
const lines = [
  ["Fresh", "4"],
  ["fades.", "2"],
  ["Every", "1"],
  ["time.", "0"],
];

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="headline">
      <h1 id="headline" aria-label="Fresh fades. Every time.">
        {lines.map(([word, guard]) => (
          <span key={word} className="fade-line" data-guard={guard} aria-hidden>
            {word.replace(".", "")}
            {/* A hairline full stop reads as a smudge, so it keeps weight. */}
            {word.endsWith(".") && <span className="stop">.</span>}
          </span>
        ))}
      </h1>
      <HeroVideo />
      <div className="hero-side">
        <div>
          <p className="hero-place">{site.city}</p>
          <p className="hero-lead">
            Fades, tapers and textured cuts by an independent barber. Request
            your time online.
          </p>
        </div>
        <div className="hero-actions">
          <a className="book" href={booking}>
            Book a cut
          </a>
          <a className="cut-link is-drawn" href={work}>
            Explore our work
          </a>
        </div>
      </div>
    </section>
  );
}
