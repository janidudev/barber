import { reviews, services, site } from "./site";
import { videos } from "./videos";

export const booking = "/#book";
/** Points at TikTok until a post is approved for the site. */
export const work = videos.length ? "/#work" : site.tiktok.url;
export const links: [label: string, href: string][] = [
  ["Home", "/#top"],
  ...(services.length
    ? ([["Services", "/#services"]] as [string, string][])
    : []),
  ["Our work", work],
  ["About", "/#about"],
  ...(reviews.length ? ([["Reviews", "/#reviews"]] as [string, string][]) : []),
  ["Contact", "/#contact"],
];
