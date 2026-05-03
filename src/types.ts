export interface Commitment {
  person: string;
  commitment: string;
  deadline: string | null;
  conditions: string | null;
  confidence: "high" | "medium" | "low";
  source_quote: string;
}

export interface ExtractionResult {
  commitments: Commitment[];
  source_type: "transcript" | "email" | "sms" | "thread" | "unknown";
  participant_count: number;
}
