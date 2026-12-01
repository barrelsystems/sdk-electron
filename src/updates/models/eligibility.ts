export type UpdateEligibility =
  | { type: "unrestricted"; issuedAt: string; environment: string; releaseNotes?: string }
  | {
      type: "held";
      issuedAt: string;
      environment: string;
      reason?: string;
      until?: string;
      releaseNotes?: string;
    }
  | {
      type: "eligible";
      issuedAt: string;
      environment: string;
      priority?: "normal" | "high";
      releaseNotes?: string;
    };
