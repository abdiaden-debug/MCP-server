import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractCommitments } from "../extractor.js";
import { fixtures } from "./fixtures.js";

describe("extractCommitments", () => {
  it("extracts commitments from a meeting transcript", async () => {
    const fix = fixtures.meeting_transcript;
    const result = await extractCommitments(fix.text);

    assert.equal(result.source_type, fix.expect.source_type);
    assert.ok(
      result.commitments.length >= fix.expect.minCommitments,
      `Expected at least ${fix.expect.minCommitments} commitments, got ${result.commitments.length}`
    );

    const persons = result.commitments.map((c) => c.person);
    for (const expected of fix.expect.persons) {
      assert.ok(
        persons.some((p) => p.toLowerCase().includes(expected.toLowerCase())),
        `Expected person "${expected}" to appear in commitments`
      );
    }

    for (const c of result.commitments) {
      assert.ok(c.person.length > 0, "person should not be empty");
      assert.ok(c.commitment.length > 0, "commitment should not be empty");
      assert.ok(c.source_quote.length > 0, "source_quote should not be empty");
      assert.ok(["high", "medium", "low"].includes(c.confidence), "confidence must be valid");
    }
  });

  it("extracts commitments from an email thread", async () => {
    const fix = fixtures.email_thread;
    const result = await extractCommitments(fix.text);

    assert.equal(result.source_type, fix.expect.source_type);
    assert.ok(
      result.commitments.length >= fix.expect.minCommitments,
      `Expected at least ${fix.expect.minCommitments} commitments, got ${result.commitments.length}`
    );
  });

  it("extracts commitments from an SMS chain", async () => {
    const fix = fixtures.sms_chain;
    const result = await extractCommitments(fix.text);

    assert.equal(result.source_type, fix.expect.source_type);
    assert.ok(
      result.commitments.length >= fix.expect.minCommitments,
      `Expected at least ${fix.expect.minCommitments} commitments, got ${result.commitments.length}`
    );

    const persons = result.commitments.map((c) => c.person.toLowerCase());
    assert.ok(
      persons.some((p) => p.includes("jordan")),
      "Jordan should be identified as the committer"
    );
  });

  it("returns zero commitments for text with no commitments", async () => {
    const fix = fixtures.no_commitments;
    const result = await extractCommitments(fix.text);

    assert.equal(result.commitments.length, 0, "Should find no commitments in unrelated text");
  });

  it("distinguishes high-confidence from low-confidence commitments", async () => {
    const fix = fixtures.weak_vs_strong;
    const result = await extractCommitments(fix.text);

    assert.ok(
      result.commitments.length >= fix.expect.minCommitments,
      `Expected at least ${fix.expect.minCommitments} commitments`
    );

    const confidences = result.commitments.map((c) => c.confidence);
    assert.ok(confidences.includes("high"), "Should have at least one high-confidence commitment");
    assert.ok(
      confidences.includes("low") || confidences.includes("medium"),
      "Should have at least one low/medium-confidence commitment"
    );
  });

  it("captures conditions on conditional commitments", async () => {
    const fix = fixtures.conditional;
    const result = await extractCommitments(fix.text);

    assert.ok(
      result.commitments.length >= fix.expect.minCommitments,
      `Expected at least ${fix.expect.minCommitments} commitments`
    );

    for (const c of result.commitments) {
      assert.ok(
        c.conditions !== null && c.conditions.length > 0,
        `Commitment by ${c.person} should have a condition`
      );
    }
  });

  it("always returns required fields on every commitment", async () => {
    const fix = fixtures.sms_chain;
    const result = await extractCommitments(fix.text);

    for (const c of result.commitments) {
      assert.ok("person" in c, "Missing field: person");
      assert.ok("commitment" in c, "Missing field: commitment");
      assert.ok("deadline" in c, "Missing field: deadline");
      assert.ok("conditions" in c, "Missing field: conditions");
      assert.ok("confidence" in c, "Missing field: confidence");
      assert.ok("source_quote" in c, "Missing field: source_quote");
    }
  });
});
