import { booking } from "@/lib/navigation";
import { site } from "@/lib/site";

export function Closing() {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <h2 id="closing-title">Your turn in the chair.</h2>
      <div>
        <a className="book" href={booking}>
          Book a cut
        </a>
        <a
          className="cut-link is-drawn"
          href={site.tiktok.url}
          target="_blank"
          rel="noopener"
        >
          Or message {site.tiktok.handle}
        </a>
      </div>
    </section>
  );
}
