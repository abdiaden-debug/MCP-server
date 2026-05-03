import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { extractCommitments } from "./extractor.js";

const server = new McpServer({
  name: "mcp-server-coordinate",
  version: "0.1.0",
});

server.tool(
  "extract_commitments",
  "Extract structured commitments from unstructured text (meeting transcripts, email threads, SMS logs). Returns who promised what, by when, and under what conditions.",
  {
    text: z.string().min(1).describe("The unstructured text to extract commitments from."),
  },
  async ({ text }) => {
    const result = await extractCommitments(text);

    const formatted = result.commitments.length === 0
      ? "No commitments found in the provided text."
      : result.commitments
          .map((c, i) => {
            const lines = [
              `**Commitment ${i + 1}**`,
              `Person: ${c.person}`,
              `Committed to: ${c.commitment}`,
              `Deadline: ${c.deadline ?? "not stated"}`,
              `Conditions: ${c.conditions ?? "none"}`,
              `Confidence: ${c.confidence}`,
              `Quote: "${c.source_quote}"`,
            ];
            return lines.join("\n");
          })
          .join("\n\n");

    const summary = [
      `Source type: ${result.source_type}`,
      `Participants: ~${result.participant_count}`,
      `Commitments found: ${result.commitments.length}`,
      "",
      formatted,
    ].join("\n");

    return {
      content: [{ type: "text", text: summary }],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Server error:", err);
  process.exit(1);
});
