import { Barber } from "@/components/barber";
import { Booking } from "@/components/booking";
import { Closing } from "@/components/closing";
import { FadeGuide } from "@/components/fade-guide";
import { Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Location } from "@/components/location";
import { Reviews } from "@/components/reviews";
import { Services } from "@/components/services";
import { Statement } from "@/components/statement";
import { StructuredData } from "@/components/structured-data";
import { Reel, WorkIndex } from "@/components/work";
import { booking } from "@/lib/navigation";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <FadeGuide booking={booking} />
      <Services />
      <Reel />
      <WorkIndex />
      <Barber />
      <Reviews />
      <Booking />
      <Location />
      <Faq />
      <Closing />
      <StructuredData />
    </>
  );
}
