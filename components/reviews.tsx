import { reviews } from "@/lib/site";

/** Stays off the page until lib/site.ts holds genuine reviews. */
export function Reviews() {
  if (!reviews.length) return null;
  return (
    <section id="reviews" className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">From the chair</h2>
      {reviews.map((r) => (
        <figure key={r.name + r.quote}>
          <blockquote>
            <p>{r.quote}</p>
          </blockquote>
          <figcaption>
            {r.name}, {r.source}
            {r.date && ", " + r.date}
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
