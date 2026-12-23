# JS_TRIMS

Website for JS_TRIMS, an independent barber in Brisbane, QLD. Next.js App Router, TypeScript and Tailwind CSS. No database.

## Run it

Use Node 24. Run `npm ci`, copy `.env.example` to `.env.local`, then `npm run dev` and open http://localhost:3000.

## Where things live

| To change                                                         | Edit                                              |
| ----------------------------------------------------------------- | ------------------------------------------------- |
| Services, prices, hours, closed dates, address, policies, reviews | `lib/site.ts`                                     |
| Which TikTok videos are published                                 | `lib/videos.ts`                                   |
| Fade guide wording and drawing                                    | `lib/fade.ts`                                     |
| Booking rules and the email                                       | `lib/slots.ts`, `lib/booking.ts`                  |
| Colours, type and layout                                          | `app/style.css`                                   |
| Barber and closing wording                                        | `components/barber.tsx`, `components/closing.tsx` |
| Share image, tab icon, robots                                     | `public/`                                         |

## Client preview

`demo` in `lib/site.ts` is `true`. Typical barbershop services, prices and hours stand in for anything unconfirmed, the page labels them as examples and asks search engines not to list it, and the booking form says that nothing was sent. Unapproved videos still appear only in local development.

With `demo` set to `false`, anything unconfirmed stays off the site.

## Going live

1. Set `demo` to `false` in `lib/site.ts`, fill in the confirmed details, and add public holidays to `closedDates`.
2. Set `approved: true` in `lib/videos.ts` for each video whose client agrees. For anyone under 18, a parent must agree.
3. Verify a sending domain in Resend.
4. In Vercel choose Node 24 and set `SITE_URL`, `RESEND_API_KEY`, `BOOKING_TO` and `BOOKING_FROM`. Redeploy after changing them, because the page is built with them.
5. Add a Vercel firewall rate limit for POST requests to `/`.
6. Send a real booking request and check that it arrives.
7. Add `Sitemap: https://<your-domain>/sitemap.xml` to `public/robots.txt`.

Outside the preview, the booking form appears only when services, hours and all three email settings exist. Otherwise the section sends people to TikTok messages.

## Checks

Stop the development server, then:

```sh
npm run performance:verify
npm run check
npm test
```

`npm test` reads the production build, so build first.
