#!/usr/bin/env node
import { readFileSync } from "fs";
import { extractCommitments } from "./extractor.js";

async function main() {
  const args = process.argv.slice(2);

  let text: string;

  if (args[0] === "--file" && args[1]) {
    text = readFileSync(args[1], "utf-8");
  } else if (args[0] && args[0] !== "--help") {
    text = args.filter((a) => !a.startsWith("--")).join(" ");
  } else if (!process.stdin.isTTY) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk as Buffer);
    }
    text = Buffer.concat(chunks).toString("utf-8");
  } else {
    console.log(`Usage:
  mcp-server-coordinate "Sarah said she'd send the report by Friday."
  mcp-server-coordinate --file transcript.txt
  cat transcript.txt | mcp-server-coordinate
`);
    process.exit(0);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("Error: ANTHROPIC_API_KEY environment variable is required.");
    process.exit(1);
  }

  console.log("Extracting commitments...\n");

  const result = await extractCommitments(text);

  if (result.commitments.length === 0) {
    console.log("No commitments found.");
    return;
  }

  console.log(`Source type: ${result.source_type}`);
  console.log(`Participants: ~${result.participant_count}`);
  console.log(`Commitments found: ${result.commitments.length}\n`);

  for (const [i, c] of result.commitments.entries()) {
    console.log(`--- Commitment ${i + 1} ---`);
    console.log(`Person:      ${c.person}`);
    console.log(`Committed:   ${c.commitment}`);
    console.log(`Deadline:    ${c.deadline ?? "not stated"}`);
    console.log(`Conditions:  ${c.conditions ?? "none"}`);
    console.log(`Confidence:  ${c.confidence}`);
    console.log(`Quote:       "${c.source_quote}"`);
    console.log();
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
