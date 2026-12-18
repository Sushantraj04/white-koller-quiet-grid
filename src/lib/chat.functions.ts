import { createServerFn } from "@tanstack/react-start";
import {
  BOOK_APPOINTMENT_TOOL,
  SYSTEM_PROMPT,
  chatLeadSchema,
  sendMessageSchema,
} from "./chat";

export const submitChatLead = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => chatLeadSchema.parse(data))
  .handler(async ({ data }) => {
    if (data.trap) return { ok: false as const };
    const { supabase } = await import("@/integrations/supabase/client");
    // Generate the id ourselves so we never need to read the row back —
    // the public key only has INSERT permission on this table, no SELECT.
    const leadId = crypto.randomUUID();
    const { error } = await supabase
      .from("chat_leads")
      .insert({ id: leadId, name: data.name, email: data.email, phone: data.phone });

    if (error) {
      console.error("Chat lead could not be saved:", error.code);
      return { ok: false as const };
    }

    const { pushLeadToZoho } = await import("@/lib/zoho.server");
    await pushLeadToZoho({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: "Not provided",
      message: "Started a conversation with the website chat assistant.",
    });

    return { ok: true as const, leadId };
  });

async function bookAppointment(
  leadId: string,
  input: { service?: string; preferred_time?: string; notes?: string },
) {
  const { supabase } = await import("@/integrations/supabase/client");
  await supabase.from("appointment_requests").insert({
    lead_id: leadId,
    service: input.service ?? "",
    preferred_time: input.preferred_time ?? "",
    notes: input.notes ?? "",
  });
}

type GeminiPart =
  | { text: string }
  | { functionCall: { name: string; args: Record<string, unknown> } }
  | { functionResponse: { name: string; response: { result: string } } };
type GeminiContent = { role: "user" | "model" | "function"; parts: GeminiPart[] };

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => sendMessageSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not set");
      return {
        ok: false as const,
        reply:
          "Sorry, I'm not able to chat right now — please use the contact form below and we'll get back to you.",
      };
    }

    const contents: GeminiContent[] = [
      ...data.history.map((m) => ({
        role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
        parts: [{ text: m.content }],
      })),
      { role: "user", parts: [{ text: data.message }] },
    ];

    // "gemini-flash-latest" always points at Google's current recommended Flash
    // model, so this keeps working even as they retire/rename specific versions.
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

    try {
      let reply = "";
      // Allow one round of tool use (booking an appointment) before the final reply.
      for (let i = 0; i < 2; i++) {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            tools: [{ functionDeclarations: [BOOK_APPOINTMENT_TOOL] }],
            generationConfig: {
              maxOutputTokens: 300,
              // Keep replies fast — this is a short, conversational enquiry
              // chat, not a task needing deep multi-step reasoning.
              thinkingConfig: { thinkingLevel: "MINIMAL", thinkingBudget: 0 },
            },
          }),
        });

        if (!res.ok) {
          console.error("Gemini API error:", res.status, await res.text());
          return {
            ok: false as const,
            reply: "Sorry, something went wrong on our end — please try again in a moment.",
          };
        }

        const json = await res.json();
        const parts: GeminiPart[] = json.candidates?.[0]?.content?.parts ?? [];
        const call = parts.find((p): p is Extract<GeminiPart, { functionCall: unknown }> => "functionCall" in p);
        const text = parts
          .filter((p): p is Extract<GeminiPart, { text: string }> => "text" in p)
          .map((p) => p.text)
          .join("\n");

        if (call && call.functionCall.name === "book_appointment") {
          await bookAppointment(data.leadId, call.functionCall.args as { service?: string; preferred_time?: string; notes?: string });
          contents.push({ role: "model", parts: [{ functionCall: call.functionCall }] });
          contents.push({
            role: "function",
            parts: [{ functionResponse: { name: "book_appointment", response: { result: "Appointment request saved." } } }],
          });
          continue; // let the model produce its confirmation message
        }

        reply = text || "Got it — thanks for sharing that.";
        break;
      }

      return { ok: true as const, reply };
    } catch (err) {
      console.error("Chat message failed:", err);
      return {
        ok: false as const,
        reply: "Sorry, something went wrong on our end — please try again in a moment.",
      };
    }
  });
