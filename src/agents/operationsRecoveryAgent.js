/**
 * PayResolve AI — Operations & Recovery Agent
 * Phase A: Four-agent investigation orchestration.
 */
export class OperationsRecoveryAgent {
  constructor() {
    this.name = "Operations & Recovery Agent";
    this.role = "operations-recovery";
  }

  run(investigation, upstream) {
    if (!upstream?.["Business Impact Agent"] ||
        upstream["Business Impact Agent"].validationState !== "Validated") {
      return Object.freeze({
        agent: this.name, stage: "Operations & Recovery", status: "Blocked",
        finding: null, supportingEvidence: Object.freeze([]), confidence: null,
        completionState: "Blocked", validationState: "Blocked",
        error: "Business Impact output is not validated."
      });
    }
    const descriptor = investigation.agents?.find((a) => a.name === this.name);
    const analysis = descriptor?.analysis;
    if (!analysis || !analysis.primary || !Array.isArray(analysis.evidence) || !analysis.confidence) {
      return Object.freeze({
        agent: this.name, stage: "Operations & Recovery", status: "Failed",
        finding: null, supportingEvidence: Object.freeze([]), confidence: null,
        completionState: "Failed", validationState: "Invalid",
        error: "Existing deterministic operations analysis is unavailable."
      });
    }
    return Object.freeze({
      agent: this.name, stage: "Operations & Recovery", status: "Completed",
      finding: analysis.primary,
      supportingEvidence: Object.freeze([...analysis.evidence]),
      confidence: analysis.confidence,
      reasoning: analysis.reasoning,
      completionState: "Completed", validationState: "Validated"
    });
  }
}
