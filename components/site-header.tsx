import { booking, links } from "@/lib/navigation";
import { MobileMenu } from "./mobile-menu";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <header className="site-header">
      <a
        className="wordmark text-[1.125rem] sm:text-[1.375rem]"
        href="/#top"
        aria-label="JS_TRIMS home"
      >
        <Wordmark />
      </a>
      <nav aria-label="Main" className="hidden gap-7 lg:flex">
        {links.map(([label, href]) => (
          <a key={href} className="cut-link" href={href}>
            {label}
          </a>
        ))}
      </nav>
      <div className="flex items-stretch gap-3 sm:gap-5">
        <MobileMenu links={links} booking={booking} />
        <a className="header-book" href={booking}>
          Book now
        </a>
      </div>
    </header>
  );
}
