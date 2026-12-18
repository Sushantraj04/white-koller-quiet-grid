// Pushes a contact form submission into Zoho CRM as a new Lead, using Zoho's
// public "Web-to-Lead" endpoint (no API key / OAuth required). This is
// best-effort: if Zoho is briefly unreachable we log it and move on — the
// submission is already safely stored in Supabase either way.

const ZOHO_WEB_TO_LEAD_URL = "https://crm.zoho.in/crm/WebToLeadForm";

// Hidden identifiers from the generated Web-to-Lead form — these identify
// *which* Zoho CRM account/form to deliver the lead to. They are not
// secrets (Zoho's own public form embeds them in plain HTML), only the
// `aG9uZXlwb3Q` honeypot field must always stay empty.
const ZOHO_FORM_FIELDS = {
  xnQsjsdp: "b68e5e22ad4ef4e5e26725b2b48185f02084818af1cc89eb48691d21c40c7f1b",
  zc_gad: "",
  xmIwtLD:
    "62bed59fe7eebc5c2f9289c5fb49a13b737d7d83061b34da66c6c9d1890db7d4e6ee3d9bfed71319af6665ff0372b0ae",
  actionType: "TGVhZHM=",
  returnURL: "null",
  aG9uZXlwb3Q: "",
} as const;

export async function pushLeadToZoho(data: {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
}) {
  try {
    const parts = String(data.name).trim().split(/\s+/);
    const firstName = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
    const lastName =
      parts.length > 1 ? parts[parts.length - 1] : parts[0] || "Website Lead";

    const body = new URLSearchParams({
      ...ZOHO_FORM_FIELDS,
      "First Name": firstName,
      "Last Name": lastName,
      Company: data.company || "Not provided",
      Email: data.email,
      Mobile: data.phone || "",
      Description: data.message || "",
    });

    // Keep the visitor-facing form responsive if Zoho is slow or temporarily unavailable.
    // The lead is already safely stored in Supabase before this best-effort CRM sync runs.
    const response = await fetch(ZOHO_WEB_TO_LEAD_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(1500),
    });

    if (!response.ok && response.type !== "opaqueredirect") {
      console.error("Zoho lead push failed with status:", response.status);
    }
  } catch (err) {
    // Never let a Zoho hiccup break the contact form for the visitor.
    if (err instanceof Error && err.name === "TimeoutError") {
      console.warn("Zoho lead push timed out; the submission remains saved in Supabase.");
    } else {
      console.error("Zoho lead push threw an error:", err);
    }
  }
}
