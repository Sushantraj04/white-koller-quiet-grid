import { describe, expect, it } from "vitest";
import { contactSchema, WHATSAPP_URL } from "@/lib/contact";

describe("Contact requests", () => {
  it("opens WhatsApp for the business's requested number", () => {
    expect(new URL(WHATSAPP_URL).pathname).toBe("/919667043123");
  });
  it("rejects invalid contact emails", () => {
    expect(contactSchema.safeParse({ name: "Customer", email: "invalid", phone: "+91 96670 43123", company: "Acme", message: "" }).success).toBe(false);
  });
  it("accepts a valid enquiry", () => {
    expect(contactSchema.safeParse({ name: "Customer", email: "customer@example.com", phone: "+91 96670 43123", company: "Acme Pvt Ltd", message: "Please get in touch." }).success).toBe(true);
  });
  it("requires a phone number", () => {
    expect(contactSchema.safeParse({ name: "Customer", email: "customer@example.com", phone: "", company: "Acme", message: "" }).success).toBe(false);
  });
  it("requires a company name", () => {
    expect(contactSchema.safeParse({ name: "Customer", email: "customer@example.com", phone: "+91 96670 43123", company: "   ", message: "" }).success).toBe(false);
  });
});