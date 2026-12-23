// Every business fact on the site comes from this file.
// null or an empty list means "not confirmed yet": the page leaves it out.
export type Service = {
  slug: string;
  name: string;
  description: string;
  priceAud: number;
  minutes: number;
};
export type OpeningHours = {
  /** 0 = Sunday, 6 = Saturday */
  day: number;
  /** 24-hour Brisbane time, for example "09:00" */
  open: string;
  close: string;
};
export type Review = {
  quote: string;
  name: string;
  source: string;
  date: string | null;
};

export const site = {
  name: "JS_TRIMS",
  title: "Fade barber in Brisbane, QLD",
  description:
    "Fades, tapers and textured cuts from JS_TRIMS, an independent barber in Brisbane, QLD. Watch recent cuts and request a booking.",
  origin:
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://localhost:3000"),
  city: "Brisbane, QLD",
  timeZone: "Australia/Brisbane",
  tiktok: {
    handle: "@js_trims7",
    url: "https://www.tiktok.com/@js_trims7",
  },
  barberName: null as string | null,
  bio: null as string | null,
  phone: null as string | null,
  email: null as string | null,
  policies: {
    walkIns: null as string | null,
    cancelling: null as string | null,
    payment: null as string | null,
    parking: null as string | null,
  },
};

// Fill these in with confirmed details. An example service:
// { slug: "skin-fade", name: "Skin fade", description: "...", priceAud: 0, minutes: 0 }
const confirmed = {
  services: [] as Service[],
  /** One entry per opening period. Two entries for a day means a break. */
  hours: [] as OpeningHours[],
  /** Only an address or suburb JS_TRIMS has agreed to publish. */
  address: null as string | null,
};
export const reviews: Review[] = [];
/** Holidays and days off, for example "2026-12-25". */
export const closedDates: string[] = [];

/**
 * Client preview. While true, typical barbershop services, prices and hours
 * stand in for anything not yet confirmed. The page labels them as examples and
 * asks search engines not to list it. Set to false before launch.
 */
export const demo = true;

// Examples only, not JS_TRIMS's own prices or hours.
const samples: typeof confirmed = demo
  ? {
      services: [
        {
          slug: "haircut",
          name: "Haircut",
          description: "Clipper and scissor cut, styled to finish.",
          priceAud: 40,
          minutes: 30,
        },
        {
          slug: "skin-fade",
          name: "Skin fade",
          description: "Faded down to the skin and blended into the top.",
          priceAud: 45,
          minutes: 45,
        },
        {
          slug: "taper-fade",
          name: "Taper fade",
          description: "A clean taper at the sideburns and neckline.",
          priceAud: 40,
          minutes: 30,
        },
        {
          slug: "buzz-cut",
          name: "Buzz cut",
          description: "One clipper length all over, edges tidied.",
          priceAud: 30,
          minutes: 30,
        },
        {
          slug: "kids-cut",
          name: "Kids cut",
          description: "For ages 12 and under.",
          priceAud: 30,
          minutes: 30,
        },
        {
          slug: "beard-trim",
          name: "Beard trim",
          description: "Shaped and evened out, with a clean neckline.",
          priceAud: 25,
          minutes: 15,
        },
        {
          slug: "line-up",
          name: "Line up",
          description: "Hairline, temples and neckline sharpened.",
          priceAud: 20,
          minutes: 15,
        },
        {
          slug: "hot-towel-shave",
          name: "Hot towel shave",
          description: "Warm towel, lather and a close razor shave.",
          priceAud: 45,
          minutes: 30,
        },
        {
          slug: "haircut-beard",
          name: "Haircut and beard",
          description: "A haircut or fade with a beard trim.",
          priceAud: 65,
          minutes: 60,
        },
      ],
      hours: [2, 3, 4, 5, 6].map((day) => ({
        day,
        open: "09:00",
        close: day === 4 ? "20:00" : "17:00",
      })),
      address: "Brisbane, QLD",
    }
  : confirmed;

export const services = confirmed.services.length
  ? confirmed.services
  : samples.services;
export const hours = confirmed.hours.length ? confirmed.hours : samples.hours;
export const address = confirmed.address ?? samples.address;
export const isSample = {
  services: services !== confirmed.services,
  hours: hours !== confirmed.hours,
  address: address !== confirmed.address,
};
