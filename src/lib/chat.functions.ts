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
    const { data: row, error } = await supabase
      .from("chat_leads")
      .insert({ name: data.name, email: data.email, phone: data.phone })
      .select("id")
      .single();

    if (error || !row) {
      console.error("Chat lead could not be saved:", error?.code);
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

    return { ok: true as const, leadId: row.id as string };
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

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => sendMessageSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error("ANTHROPIC_API_KEY is not set");
      return {
        ok: false as const,
        reply:
          "Sorry, I'm not able to chat right now — please use the contact form below and we'll get back to you.",
      };
    }

    const messages = [
      ...data.history.map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: data.message },
    ];

    try {
      let reply = "";
      // Allow one round of tool use (booking an appointment) before the final reply.
      for (let i = 0; i < 2; i++) {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-haiku-5-5",
            max_tokens: 512,
            system: SYSTEM_PROMPT,
            tools: [BOOK_APPOINTMENT_TOOL],
            messages,
          }),
        });

        if (!res.ok) {
          console.error("Anthropic API error:", res.status, await res.text());
          return {
            ok: false as const,
            reply: "Sorry, something went wrong on our end — please try again in a moment.",
          };
        }

        const json = await res.json();
        const toolUse = json.content?.find((b: { type: string }) => b.type === "tool_use");
        const text = json.content
          ?.filter((b: { type: string }) => b.type === "text")
          .map((b: { text: string }) => b.text)
          .join("\n");

        if (toolUse && toolUse.name === "book_appointment") {
          await bookAppointment(data.leadId, toolUse.input ?? {});
          messages.push({ role: "assistant", content: json.content });
          messages.push({
            role: "user",
            content: [
              {
                type: "tool_result",
                tool_use_id: toolUse.id,
                content: "Appointment request saved.",
              },
            ],
          } as { role: "user"; content: string });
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
