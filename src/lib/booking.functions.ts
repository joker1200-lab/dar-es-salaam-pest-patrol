import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { bookingSchema } from "./booking";
export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator(bookingSchema)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("booking_requests").insert({ ...data, id });
    if (error) throw new Error("Your request could not be saved. Please try again.");
    if (!data.trap) {
      await notifyOwner(
        {
          subject: "New Vin Vinto booking request",
          text: `Name: ${data.name}\nPhone: ${data.phone}\nService: ${data.service}\nArea: ${data.area}\nPreferred date: ${data.preferred_date}\nRequest: ${id}`,
        },
        { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `booking-${id}` },
      );
    }
    return { ok: true, id };
  });
