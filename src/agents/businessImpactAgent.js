/**
 * PayResolve AI — Business Impact Agent
 * Phase A: Four-agent investigation orchestration.
 */
export class BusinessImpactAgent {
  constructor() {
    this.name = "Business Impact Agent";
    this.role = "business-impact";
  }

  run(investigation, upstream) {
    if (!upstream?.["Pattern & Root Cause Agent"] ||
        upstream["Pattern & Root Cause Agent"].validationState !== "Validated") {
      return Object.freeze({
        agent: this.name, stage: "Business Impact", status: "Blocked",
        finding: null, supportingEvidence: Object.freeze([]), confidence: null,
        completionState: "Blocked", validationState: "Blocked",
        error: "Pattern & Root Cause output is not validated."
      });
    }
    const descriptor = investigation.agents?.find((a) => a.name === this.name);
    const analysis = descriptor?.analysis;
    if (!analysis || !analysis.primary || !Array.isArray(analysis.evidence) || !analysis.confidence) {
      return Object.freeze({
        agent: this.name, stage: "Business Impact", status: "Failed",
        finding: null, supportingEvidence: Object.freeze([]), confidence: null,
        completionState: "Failed", validationState: "Invalid",
        error: "Existing deterministic business-impact analysis is unavailable."
      });
    }
    return Object.freeze({
      agent: this.name, stage: "Business Impact", status: "Completed",
      finding: analysis.primary,
      supportingEvidence: Object.freeze([...analysis.evidence]),
      confidence: analysis.confidence,
      reasoning: analysis.reasoning,
      completionState: "Completed", validationState: "Validated"
    });
  }
}
