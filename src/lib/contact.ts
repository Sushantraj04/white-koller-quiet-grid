import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  phone: z.string().trim().min(7).max(20).regex(/^[+\d\s()-]+$/),
  company: z.string().trim().min(1).max(160),
  message: z.string().trim().max(5000),
  trap: z.string().max(200).default(""),
});

export const WHATSAPP_URL = `https://wa.me/919911199032?text=${encodeURIComponent("Hi White Koller, I'd like to discuss your services and arrange a quick call.")}`;