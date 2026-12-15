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
    // Zoho CRM me lead bhejo (fail ho to bhi form chalta rahe)
    try {
      const parts = String(data.name).trim().split(/\s+/);
      const firstName = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
      const lastName =
        parts.length > 1 ? parts[parts.length - 1] : parts[0] || "Website Lead";

      const body = new URLSearchParams({
        xnQsjsdp: "5377d5d47b0173c091c4a04408786da760569be55a08c0b5a94d57444c1fad04",
        xmIwtLD: "24e33a478dfc13004686da45abbf0d6fd4bb743e546f4b22c16a6c5f97497bb9060d4f384cb8a05b10037bafec7d54c4",
        actionType: "TGVhZHM=",
        returnURL: "null",
        "First Name": firstName,
        "Last Name": lastName,
        Company: data.company || "Not provided",
        Email: data.email,
        Phone: data.phone || "",
        Description: data.message || "",
      });

      await fetch("https://crm.zoho.in/crm/WebToLeadForm", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        redirect: "manual",
      });
    } catch (e) {
      console.error("Zoho CRM error:", e);
    }
    return { ok: true };
  });
