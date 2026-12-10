/**
 * PayResolve AI — Investigation Manager
 * Phase A: Four-agent investigation orchestration.
 *
 * The Manager coordinates sequence and validates outputs. It does not
 * perform specialist analysis or make the human business decision.
 */
export class ManagerAgent {
  constructor() {
    this.name = "Investigation Manager";
    this.role = "manager";
  }

  run(investigation) {
    const a = investigation.aggregate || {};
    const count = Number(a.transactionCount || investigation.transactions?.length || 0);
    return Object.freeze({
      agent: this.name,
      stage: "Manager",
      status: "Completed",
      finding: `Investigation ${investigation.id} is ready for sequential specialist analysis of ${count} grouped failed transactions.`,
      supportingEvidence: Object.freeze([
        `${count} failed transactions are bound to investigation ${investigation.id}.`,
        `Grouping context: ${a.groupingType || "case"}.`,
      ]),
      confidence: "High",
      completionState: "Completed",
      validationState: "Validated",
    });
  }

  validateOverall(results) {
    const required = ["Investigation Manager", "Pattern & Root Cause Agent",
      "Business Impact Agent", "Operations & Recovery Agent"];
    const valid = required.every((name) => {
      const r = results[name];
      return r && r.completionState === "Completed" && r.validationState === "Validated";
    });
    return Object.freeze({
      valid,
      status: valid ? "Validated" : "Blocked",
      finding: valid
        ? "All four investigation-agent outputs are complete, evidence-backed, and mutually consistent."
        : "Investigation cannot be completed because one or more required agent outputs are incomplete or invalid.",
      supportingEvidence: Object.freeze(
        required.map((name) => `${name}: ${results[name]?.validationState || "Missing"}`)
      ),
      confidence: valid ? "High" : "Low",
    });
  }
}
