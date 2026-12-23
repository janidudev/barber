import { links } from "@/lib/navigation";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="Footer">
        {links.map(([label, href]) => (
          <a key={href} className="cut-link" href={href}>
            {label}
          </a>
        ))}
        <a
          className="cut-link"
          href={site.tiktok.url}
          target="_blank"
          rel="noopener"
        >
          TikTok
        </a>
        <a className="cut-link" href="/privacy">
          Privacy
        </a>
      </nav>
      <p>
        {site.city}. © {new Date().getFullYear()} {site.name}
      </p>
      {/* The name is faded letter by letter, heavy to skin. */}
      <div className="footer-mark" aria-hidden>
        {[..."JS_TRIMS"].map((letter, i) => (
          <span
            key={i}
            className={letter === "_" ? "cut" : undefined}
            style={{ fontWeight: 900 - i * 110 }}
          >
            {letter}
          </span>
        ))}
      </div>
    </footer>
  );
}
