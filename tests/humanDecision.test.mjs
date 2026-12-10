import assert from "node:assert/strict";

import { applicationStateManager } from "../src/state/applicationStateManager.js";
import { DecisionControl, recordHumanDecision } from "../src/investigation/decisionControl.js";
import { findPlaceholderCase } from "../src/queue/queuePlaceholders.js";
import {
  activateInvestigationEngine,
  deactivateInvestigationEngine,
} from "../src/investigation/investigationEngine.js";

const category = "Authentication Failure (3DS)";
const getCase = (id) => findPlaceholderCase(category, id);

function resetForCase(id) {
  applicationStateManager.clear();
  applicationStateManager.initialize();
  applicationStateManager.setSelectedCase(getCase(id));
  activateInvestigationEngine();
  const investigation = applicationStateManager.getState().currentInvestigation;
  assert.ok(investigation);
  assert.equal(investigation.status, "Investigation Complete");
  assert.equal(investigation.decision, undefined);
  return investigation;
}

// 1. Approve — records the human decision and outcome without changing AI output.
let investigation = resetForCase("AUTH-001");
const originalFinding = investigation.agents.find(
  (agent) => agent.name === "Pattern & Root Cause Agent"
).finding;
const originalEvidence = JSON.stringify(investigation.evidence);

const pendingHtml = DecisionControl(applicationStateManager.getState());
assert.match(pendingHtml, /Approve/);
assert.match(pendingHtml, /Override/);
assert.match(pendingHtml, /Escalate/);

recordHumanDecision("Approve");
let state = applicationStateManager.getState();
assert.equal(state.currentInvestigation.status, "Approved");
assert.equal(state.currentInvestigation.decision.type, "Approve");
assert.equal(state.currentInvestigation.investigationOutcome, "Approved");
assert.equal(state.investigationOutcome, "Approved");
assert.ok(state.currentInvestigation.decision.timestamp);
assert.equal(
  state.currentInvestigation.agents.find((agent) => agent.name === "Pattern & Root Cause Agent").finding,
  originalFinding
);
assert.equal(JSON.stringify(state.currentInvestigation.evidence), originalEvidence);
assert.match(DecisionControl(state), /Decision Recorded/);
assert.match(DecisionControl(state), /Approved/);
assert.doesNotMatch(DecisionControl(state), /data-decision-action="approve"/);
assert.throws(() => recordHumanDecision("Override", { rationale: "another decision" }), /already been recorded/);

// 2. Override — rationale is required and the AI recommendation remains intact.
resetForCase("AUTH-002");
assert.throws(() => recordHumanDecision("Override"), /Override rationale is required/);
recordHumanDecision("Override", {
  rationale: "Operations should investigate the provider configuration before applying the AI recommendation.",
});
state = applicationStateManager.getState();
assert.equal(state.currentInvestigation.status, "Approved with Override");
assert.equal(state.currentInvestigation.decision.type, "Override");
assert.equal(state.currentInvestigation.investigationOutcome, "Approved with Override");
assert.equal(state.investigationOutcome, "Approved with Override");
assert.match(state.currentInvestigation.decision.rationale, /provider configuration/);
assert.match(DecisionControl(state), /Approved with Override/);

// 3. Escalate — records the branch and pauses the decision path; it does not
// manufacture a final outcome or execute a recovery action.
resetForCase("AUTH-003");
recordHumanDecision("Escalate");
state = applicationStateManager.getState();
assert.equal(state.currentInvestigation.status, "Escalated");
assert.equal(state.currentInvestigation.decision.type, "Escalate");
assert.equal(state.currentInvestigation.investigationOutcome, undefined);
assert.equal(state.investigationOutcome, null);
assert.match(DecisionControl(state), /Escalated for Secondary Review/);
assert.match(DecisionControl(state), /No payment or recovery action was executed/);

// Decision is only allowed once per investigation.
assert.throws(() => recordHumanDecision("Approve"), /already been recorded/);

deactivateInvestigationEngine();
applicationStateManager.clear();

console.log("Human decision controls: PASS");
