import { address, hours, isSample, services, site } from "@/lib/site";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Search engines get confirmed details only, never the preview examples.
export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: site.name,
    description: site.description,
    url: new URL("/", site.origin).href,
    image: new URL("/share.png", site.origin).href,
    address: {
      "@type": "PostalAddress",
      streetAddress: isSample.address ? undefined : (address ?? undefined),
      addressLocality: "Brisbane",
      addressRegion: "QLD",
      addressCountry: "AU",
    },
    sameAs: [site.tiktok.url],
    telephone: site.phone ?? undefined,
    email: site.email ?? undefined,
    openingHoursSpecification:
      !isSample.hours && hours.length
        ? hours.map((h) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: days[h.day],
            opens: h.open,
            closes: h.close,
          }))
        : undefined,
    makesOffer:
      !isSample.services && services.length
        ? services.map((s) => ({
            "@type": "Offer",
            price: s.priceAud,
            priceCurrency: "AUD",
            itemOffered: { "@type": "Service", name: s.name },
          }))
        : undefined,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
