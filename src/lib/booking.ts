import { z } from "zod";
export const services = [
  "Home cleaning",
  "Office cleaning",
  "Deep cleaning",
  "Fumigation & pest control",
] as const;
export const bookingSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{9,20}$/, "Please enter a valid phone number.")
    .refine((v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15;
    }, "Please enter a phone number with 9–15 digits."),
  service: z.enum(services),
  area: z.string().trim().min(2, "Please enter your area.").max(100),
  preferred_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date.")
    .refine((v) => {
      const date = new Date(v + "T00:00:00Z");
      return (
        !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === v &&
        v >=
          new Intl.DateTimeFormat("en-CA", {
            timeZone: "Africa/Dar_es_Salaam",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date())
      );
    }, "Please choose today or a future date."),
  trap: z.string().max(200).default(""),
});
export function fumigationEstimate(area: number, intensity: "standard" | "heavy") {
  const validArea = z.number().finite().min(20).max(1000).parse(area);
  return Math.round(Math.max(60000, validArea * 800) * (intensity === "heavy" ? 1.4 : 1));
}
