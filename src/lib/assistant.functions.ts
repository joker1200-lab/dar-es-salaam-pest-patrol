import { createServerFn } from "@tanstack/react-start";
import { assistantInputSchema, assistantInstructions } from "./assistant";

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator(assistantInputSchema)
  .handler(async ({ data }) => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions: assistantInstructions,
        input: data.messages.map(({ role, content }) => ({ role, content })),
        max_output_tokens: 700,
      });
      let text = "";
      let completed = false;
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
        if (event.type === "response.refusal.delta") text += event.delta;
        if (event.type === "response.completed") completed = event.response.status === "completed";
        if (event.type === "response.incomplete") completed = false;
      }
      if (!completed || !text.trim()) throw new Error("Assistant response incomplete");
      return { text: text.trim(), error: false };
    } catch (error) {
      console.error(
        "V assistant failed",
        error instanceof GatewayError ? { code: error.code, ids: error.ids } : "Application error",
      );
      return {
        text: "I’m unable to reply right now. Please try again later, or use Request a booking to reach the team.",
        error: true,
      };
    }
  });
