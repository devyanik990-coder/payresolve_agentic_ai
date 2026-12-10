import assert from "node:assert/strict";
import { applicationStateManager } from "../src/state/applicationStateManager.js";
import {
  PLACEHOLDER_CASES,
  findPlaceholderCase,
} from "../src/queue/queuePlaceholders.js";
import {
  activateInvestigationEngine,
  deactivateInvestigationEngine,
} from "../src/investigation/investigationEngine.js";

applicationStateManager.initialize();
const category = "Authentication Failure (3DS)";
const selected = findPlaceholderCase(category, "AUTH-001");
assert.ok(selected, "AUTH-001 must exist in IDS-02 dataset");

const allCases = Object.values(PLACEHOLDER_CASES).flat();
assert.equal(allCases.length, 50);
assert.equal(allCases.reduce((n, c) => n + c.transactions.length, 0), 250);
assert.equal(
  new Set(allCases.flatMap((c) => c.transactions.map((t) => t.transactionId))).size,
  250
);

activateInvestigationEngine();
applicationStateManager.setSelectedCategory(category);
applicationStateManager.setSelectedCase(selected);

const investigation = applicationStateManager.getState().currentInvestigation;
assert.ok(investigation);
assert.equal(investigation.agents.length, 4);
assert.deepEqual(
  investigation.agents.map((a) => a.name),
  [
    "Investigation Manager",
    "Pattern & Root Cause Agent",
    "Business Impact Agent",
    "Operations & Recovery Agent",
  ]
);
assert.equal(investigation.status, "Investigation Complete");

assert.deepEqual(
  investigation.timeline.map((event) => event.title),
  [
    "Investigation Manager Completed",
    "Pattern & Root Cause Agent Completed",
    "Business Impact Agent Completed",
    "Operations & Recovery Agent Completed",
    "Investigation Completed",
  ]
);
assert.equal(
  new Set(investigation.timeline.map((event) => event.title)).size,
  investigation.timeline.length,
  "timeline must not contain duplicate milestones"
);
assert.equal(
  investigation.evidence.some((item) => item.label === "Failed Transactions"),
  false,
  "raw initialization context must not be stored as investigation evidence"
);
assert.equal(
  investigation.evidence.some((item) => item.label === "Revenue at Risk"),
  false,
  "raw aggregate context must not be duplicated into investigation evidence"
);
assert.ok(investigation.evidence.length > 0, "validated agent evidence must accumulate");
assert.ok(
  investigation.evidence.every((item) => item.label.endsWith(" Evidence")),
  "investigation evidence must come from agent contributions"
);
assert.equal(investigation.orchestration.status, "Completed");
assert.equal(investigation.orchestration.executionOrder.length, 4);
assert.ok(investigation.orchestration.managerValidation.valid);

for (const agent of investigation.agents) {
  assert.equal(agent.status, "Completed");
  assert.equal(agent.completionState, "Completed");
  assert.equal(agent.validationState, "Validated");
}

for (const name of [
  "Pattern & Root Cause Agent",
  "Business Impact Agent",
  "Operations & Recovery Agent",
]) {
  const output = investigation.orchestration.outputs[name];
  assert.ok(output.finding);
  assert.ok(output.supportingEvidence.length > 0);
  assert.ok(output.confidence);
  assert.equal(output.completionState, "Completed");
  assert.equal(output.validationState, "Validated");
}

assert.equal(investigation.transactions.length, 5);
assert.equal(investigation.aggregate.transactionCount, 5);
assert.equal(investigation.aggregate.revenueAtRisk, 4343.45);
assert.equal(investigation.agents.some((a) => a.name === "Executive Agent"), false);
assert.equal(investigation.agents.some((a) => a.name === "Classification Agent"), false);
assert.equal(investigation.agents.some((a) => a.name === "Revenue Impact Agent"), false);
assert.equal(investigation.agents.some((a) => a.name === "Recovery Agent"), false);

// Switching cases destroys the previous investigation and creates an
// independent investigation without leaking agent outputs.
const nextCase = findPlaceholderCase(category, "AUTH-002");
applicationStateManager.setSelectedCase(nextCase);
const second = applicationStateManager.getState().currentInvestigation;
assert.equal(second.caseId, "AUTH-002");
assert.equal(second.orchestration.status, "Completed");
assert.notEqual(second.id, investigation.id);
assert.equal(second.orchestration.findings["Pattern & Root Cause Agent"] !== undefined, true);
assert.equal(
  second.orchestration.findings["Pattern & Root Cause Agent"],
  second.agents.find((a) => a.name === "Pattern & Root Cause Agent").finding
);

deactivateInvestigationEngine();
applicationStateManager.resetInvestigation();

console.log("Phase A four-agent orchestration tests: PASS");

// Evidence/workspace presentation boundary: Evidence is the detailed source/audit
// view; Workspace remains the agent finding/reasoning view.
import { InvestigationEvidence } from "../src/evidence/investigationEvidence.js";
import { MultiAgentWorkspace } from "../src/workspace/multiAgentWorkspace.js";

const evidenceHtml = InvestigationEvidence({ currentInvestigation: second });
assert.match(evidenceHtml, /Evidence Context/);
assert.match(evidenceHtml, /Transaction Evidence/);
assert.match(evidenceHtml, /Evidence Traceability/);
assert.equal((evidenceHtml.match(/class="evidence-traceability__row"/g) || []).length, 4);
assert.doesNotMatch(evidenceHtml, /Agent Evidence Contributions/);
assert.match(evidenceHtml, /TXN-2026002-01/);
assert.match(evidenceHtml, /Transaction/);
assert.doesNotMatch(evidenceHtml, /class="agent-analysis__confidence/);
assert.match(evidenceHtml, /Finding supported/);
assert.match(evidenceHtml, /item/);
assert.doesNotMatch(evidenceHtml, /<dt class="agent-analysis__label">Primary<\/dt>/);

const workspaceHtml = MultiAgentWorkspace({ currentInvestigation: second });
assert.match(workspaceHtml, /Multi-Agent Investigation Workspace/);
assert.match(workspaceHtml, /Primary/);
assert.match(workspaceHtml, /Confidence/);
