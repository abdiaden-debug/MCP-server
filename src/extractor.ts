import Anthropic from "@anthropic-ai/sdk";
import type { ExtractionResult } from "./types.js";

let _client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!_client) _client = new Anthropic();
  return _client;
}

const SYSTEM_PROMPT = `You are a commitment extraction engine. Given unstructured text from meetings, emails, or message threads, extract every explicit or strongly implied commitment made by a specific person to do something.

A commitment is: a person agreeing, promising, volunteering, or being assigned to take a specific action — optionally by a deadline and optionally under stated conditions.

Rules:
- Only extract commitments where a person is identifiable (name, role, or "I"/"we" with clear attribution).
- "I'll look into it" is a low-confidence commitment. "I'll send the report by Friday" is high.
- Deadlines should be expressed as written (e.g. "Friday", "end of Q2", "next week") — do not normalize to dates.
- Conditions are things that must be true for the commitment to apply (e.g. "if the budget is approved").
- source_quote should be the shortest verbatim excerpt that proves the commitment exists.
- Deduplicate: if the same commitment is restated, return it once at the higher confidence.
- participant_count is your best estimate of how many distinct speakers/authors appear in the text.
- source_type: classify the text as transcript, email, sms, thread, or unknown.`;

const EXTRACTION_TOOL: Anthropic.Tool = {
  name: "return_commitments",
  description: "Return the structured commitments extracted from the text.",
  input_schema: {
    type: "object" as const,
    properties: {
      commitments: {
        type: "array",
        items: {
          type: "object",
          properties: {
            person: {
              type: "string",
              description: "Name or identifier of the person who made the commitment.",
            },
            commitment: {
              type: "string",
              description: "Clear, concise description of what they committed to do.",
            },
            deadline: {
              type: ["string", "null"],
              description: "When they said they would do it, verbatim. Null if not stated.",
            },
            conditions: {
              type: ["string", "null"],
              description: "Any conditions under which the commitment applies. Null if unconditional.",
            },
            confidence: {
              type: "string",
              enum: ["high", "medium", "low"],
              description: "How certain you are this is a real commitment.",
            },
            source_quote: {
              type: "string",
              description: "Shortest verbatim excerpt proving the commitment.",
            },
          },
          required: ["person", "commitment", "deadline", "conditions", "confidence", "source_quote"],
        },
      },
      source_type: {
        type: "string",
        enum: ["transcript", "email", "sms", "thread", "unknown"],
        description: "The type of text provided.",
      },
      participant_count: {
        type: "number",
        description: "Estimated number of distinct speakers or authors.",
      },
    },
    required: ["commitments", "source_type", "participant_count"],
  },
};

export async function extractCommitments(text: string): Promise<ExtractionResult> {
  const response = await getClient().messages.create(
    {
      model: "claude-haiku-4-5",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      tools: [EXTRACTION_TOOL],
      tool_choice: { type: "any" },
      messages: [
        {
          role: "user",
          content: text,
        },
      ],
    },
    {
      headers: {
        "anthropic-beta": "prompt-caching-2024-07-31",
      },
    }
  );

  const toolUse = response.content.find((block: Anthropic.ContentBlock) => block.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("Model did not return structured commitments.");
  }

  return toolUse.input as ExtractionResult;
}
