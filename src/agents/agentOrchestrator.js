/**
 * PayResolve AI — Four-Agent Investigation Orchestrator
 * Phase A.
 *
 * Pure coordination: executes the fixed sequence, validates each result,
 * and returns immutable orchestration snapshots. State mutation remains
 * with Investigation Engine/Application State Manager.
 */
import { ManagerAgent } from "./managerAgent.js";
import { PatternRootCauseAgent } from "./patternRootCauseAgent.js";
import { BusinessImpactAgent } from "./businessImpactAgent.js";
import { OperationsRecoveryAgent } from "./operationsRecoveryAgent.js";

export const AGENT_SEQUENCE = Object.freeze([
  "Investigation Manager",
  "Pattern & Root Cause Agent",
  "Business Impact Agent",
  "Operations & Recovery Agent",
]);

function assertResult(result) {
  return Boolean(
    result &&
    result.finding &&
    Array.isArray(result.supportingEvidence) &&
    result.supportingEvidence.length > 0 &&
    result.confidence &&
    result.completionState === "Completed" &&
    result.validationState === "Validated"
  );
}

function snapshot(stage, results, status, activeStage = null, failure = null) {
  return Object.freeze({
    status,
    activeStage,
    executionOrder: Object.freeze([...AGENT_SEQUENCE]),
    outputs: Object.freeze({ ...results }),
    findings: Object.freeze(
      Object.fromEntries(
        Object.entries(results).filter(([, r]) => r?.finding).map(([k, r]) => [k, r.finding])
      )
    ),
    evidenceContributions: Object.freeze(
      Object.fromEntries(
        Object.entries(results).filter(([, r]) => r?.supportingEvidence)
          .map(([k, r]) => [k, Object.freeze([...r.supportingEvidence])])
      )
    ),
    confidence: Object.freeze(
      Object.fromEntries(
        Object.entries(results).filter(([, r]) => r?.confidence).map(([k, r]) => [k, r.confidence])
      )
    ),
    validationResults: Object.freeze(
      Object.fromEntries(
        Object.entries(results).map(([k, r]) => [k, r?.validationState || "Missing"])
      )
    ),
    currentStage: stage,
    failure,
  });
}

export class AgentOrchestrator {
  constructor({ manager = new ManagerAgent(), patternRootCause = new PatternRootCauseAgent(),
    businessImpact = new BusinessImpactAgent(), operationsRecovery = new OperationsRecoveryAgent() } = {}) {
    this.manager = manager;
    this.patternRootCause = patternRootCause;
    this.businessImpact = businessImpact;
    this.operationsRecovery = operationsRecovery;
  }

  run(investigation, { onTransition } = {}) {
    if (!investigation) throw new TypeError("AgentOrchestrator.run() requires an investigation.");

    const results = {};
    const emit = (state) => { if (typeof onTransition === "function") onTransition(state); };

    // Manager starts coordination.
    results["Investigation Manager"] = this.manager.run(investigation);
    emit(snapshot("Investigation Manager", results, "Running", "Investigation Manager"));
    if (!assertResult(results["Investigation Manager"])) {
      const failed = snapshot("Investigation Manager", results, "Failed", "Investigation Manager",
        "Investigation Manager output failed validation.");
      emit(failed); return failed;
    }
    results["Investigation Manager"] = Object.freeze({
      ...results["Investigation Manager"], validationState: "Validated"
    });
    emit(snapshot("Investigation Manager", results, "Running", "Pattern & Root Cause Agent"));

    const pattern = this.patternRootCause.run(investigation, results);
    results["Pattern & Root Cause Agent"] = pattern;
    emit(snapshot("Pattern & Root Cause Agent", results, "Running", "Pattern & Root Cause Agent"));
    if (!assertResult(pattern)) return this.#fail(results, "Pattern & Root Cause Agent", emit);

    emit(snapshot("Pattern & Root Cause Agent", results, "Running", "Business Impact Agent"));
    const impact = this.businessImpact.run(investigation, results);
    results["Business Impact Agent"] = impact;
    if (!assertResult(impact)) return this.#fail(results, "Business Impact Agent", emit);

    emit(snapshot("Business Impact Agent", results, "Running", "Operations & Recovery Agent"));
    const operations = this.operationsRecovery.run(investigation, results);
    results["Operations & Recovery Agent"] = operations;
    if (!assertResult(operations)) return this.#fail(results, "Operations & Recovery Agent", emit);

    const overall = this.manager.validateOverall(results);
    const finalStatus = overall.valid ? "Completed" : "Failed";
    const final = Object.freeze({
      ...snapshot(null, results, finalStatus, null, overall.valid ? null : overall.finding),
      managerValidation: overall,
    });
    emit(final);
    return final;
  }

  #fail(results, stage, emit) {
    const failure = snapshot(stage, results, "Failed", stage,
      `${stage} output failed validation; downstream agents are blocked.`);
    emit(failure);
    return failure;
  }
}
