import { demo, site } from "@/lib/site";

export const metadata = {
  title: "Privacy",
  description: "What the JS_TRIMS website collects and why.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <article className="prose">
      <h1>Privacy</h1>
      <p>
        This page explains what happens to your information when you use the
        JS_TRIMS website.
      </p>
      {demo && (
        <p className="sample-note">
          Preview: this describes the finished site. The booking form does not
          send anything yet.
        </p>
      )}
      <h2>When you request a booking</h2>
      <p>
        The form asks for your name, one way to contact you, the service and
        time you want, and any notes you add. These are emailed to JS_TRIMS and
        used to arrange your appointment. The website does not keep its own
        copy.
      </p>
      <p>
        Resend, an email delivery company, carries the message and may process
        it outside Australia. Please leave health or other sensitive details out
        of the notes.
      </p>
      <h2>Videos and the map</h2>
      <p>
        Videos are played by TikTok and the map comes from Google. Each loads as
        you scroll near it, and TikTok and Google can then receive details such
        as your IP address and may set cookies. Both follow their own privacy
        policies.
      </p>
      <h2>Hosting and speed</h2>
      <p>
        The website is hosted by Vercel, which may measure how quickly pages
        load and keeps standard server logs.
      </p>
      <h2>See or delete your information</h2>
      <p>
        Message{" "}
        <a href={site.tiktok.url} target="_blank" rel="noopener">
          {site.tiktok.handle} on TikTok
        </a>
        {site.email && (
          <>
            {" "}
            or email <a href={"mailto:" + site.email}>{site.email}</a>
          </>
        )}{" "}
        to ask what is held about you, or to have it corrected or deleted.
      </p>
      <a className="cut-link is-drawn" href="/">
        Back to the home page
      </a>
    </article>
  );
}
