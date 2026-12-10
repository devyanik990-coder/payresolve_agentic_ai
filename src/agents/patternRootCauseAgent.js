/**
 * PayResolve AI — Pattern & Root Cause Agent
 * Phase A: Four-agent investigation orchestration.
 */
export class PatternRootCauseAgent {
  constructor() {
    this.name = "Pattern & Root Cause Agent";
    this.role = "pattern-root-cause";
  }

  run(investigation) {
    const descriptor = investigation.agents?.find((a) => a.name === this.name);
    const analysis = descriptor?.analysis;
    if (!analysis || !analysis.primary || !Array.isArray(analysis.evidence) || !analysis.confidence) {
      return Object.freeze({
        agent: this.name, stage: "Pattern & Root Cause", status: "Failed",
        finding: null, supportingEvidence: Object.freeze([]), confidence: null,
        completionState: "Failed", validationState: "Invalid",
        error: "Existing deterministic pattern/root-cause analysis is unavailable."
      });
    }
    return Object.freeze({
      agent: this.name, stage: "Pattern & Root Cause", status: "Completed",
      finding: analysis.primary,
      supportingEvidence: Object.freeze([...analysis.evidence]),
      confidence: analysis.confidence,
      reasoning: analysis.reasoning,
      completionState: "Completed", validationState: "Validated"
    });
  }
}
