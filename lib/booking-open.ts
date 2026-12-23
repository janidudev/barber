import { emailReady } from "./booking";
import { demo, hours, services } from "./site";

/** A preview shows the whole form but sends nothing until email is set up. */
export const bookingPreview = demo && !emailReady(process.env);

/** Outside a preview, the form is published only once it can send a request. */
export const bookingOpen =
  services.length > 0 &&
  hours.length > 0 &&
  (emailReady(process.env) ||
    bookingPreview ||
    process.env.NODE_ENV === "development");
