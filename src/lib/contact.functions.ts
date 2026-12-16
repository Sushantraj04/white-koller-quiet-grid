import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    if (data.trap) return { ok: true };
    const { supabase } = await import("@/integrations/supabase/client");
    const { error } = await supabase.from("contact_submissions").insert({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      message: data.message,
    });
    if (error) {
      console.error("Contact message could not be saved:", error.code);
      return { ok: false };
    }

    const { pushLeadToZoho } = await import("@/lib/zoho.server");
    await pushLeadToZoho({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      message: data.message,
    });

    return { ok: true };
  });
