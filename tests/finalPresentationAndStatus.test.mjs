import assert from "node:assert/strict";

import { applicationStateManager } from "../src/state/applicationStateManager.js";
import { DashboardScreen } from "../src/dashboard/dashboardScreen.js";
import { InvestigationScreen } from "../src/investigation/investigationScreen.js";
import { CasePreviewScreen } from "../src/casepreview/casePreviewScreen.js";
import { InvestigationEvidence } from "../src/evidence/investigationEvidence.js";
import { findPlaceholderCase } from "../src/queue/queuePlaceholders.js";
import { recordHumanDecision } from "../src/investigation/decisionControl.js";
import {
  activateInvestigationEngine,
  deactivateInvestigationEngine,
} from "../src/investigation/investigationEngine.js";
import { requestCaseSelection } from "../src/queue/queueController.js";

const category = "Authentication Failure (3DS)";
const getCase = (id) => findPlaceholderCase(category, id);

function reset() {
  applicationStateManager.clear();
  applicationStateManager.initialize();
  activateInvestigationEngine();
}

reset();

// Presentation cleanup: KPI and Executive Report are no longer active UI.
const dashboard = DashboardScreen(applicationStateManager.getState());
assert.doesNotMatch(dashboard, /Operational KPIs/);
assert.doesNotMatch(dashboard, /Authorization Rate/);
assert.doesNotMatch(dashboard, /Merchant Health Score/);
assert.doesNotMatch(dashboard, /Total Cases|queue-summary|data-figure=/);
assert.match(dashboard, /Revenue at Risk/); // case-level queue column remains

applicationStateManager.setSelectedCase(getCase("AUTH-001"));
let state = applicationStateManager.getState();
assert.ok(state.currentInvestigation);

const investigationScreen = InvestigationScreen(state);
assert.doesNotMatch(investigationScreen, /Executive Investigation Report/);
assert.doesNotMatch(investigationScreen, /data-region="executive-report"/);

// Case Preview owns case context only; detailed processing fields belong to evidence.
const preview = CasePreviewScreen(state);
assert.match(preview, /Case Preview/);
assert.match(preview, /aria-label="Case status"/);
assert.match(preview, /Priority/);
assert.match(preview, /Failure Signal/);
assert.match(preview, /Assigned Queue/);
assert.match(preview, /Region/);
assert.doesNotMatch(preview, /Amount/);
assert.doesNotMatch(preview, /Revenue at Risk/);
assert.doesNotMatch(preview, /case-section/);
assert.doesNotMatch(preview, /Gateway/);
assert.doesNotMatch(preview, /Issuer/);
assert.doesNotMatch(preview, /Acquirer/);
assert.doesNotMatch(preview, /Authorization Timestamp/);

// Investigation Evidence owns aggregate evidence characteristics and the
// transaction-level record, not the case-level queue metadata.
const evidence = InvestigationEvidence(state);
assert.match(evidence, /Failed transactions/);
assert.match(evidence, /Grouping basis/);
assert.doesNotMatch(evidence, /Assigned queue/);
assert.doesNotMatch(evidence, /Failure signal/);
assert.match(evidence, /Transaction/);
assert.match(evidence, /Merchant/);
assert.match(evidence, /Gateway/);
assert.doesNotMatch(evidence, /Evidence Traceability|evidence-traceability/);

// Status persistence across cases: decision on A must remain on the queue
// after B becomes active and receives a different decision.
recordHumanDecision("Approve");
assert.equal(getCase("AUTH-001").status, "Approved");

requestCaseSelection("AUTH-002");
state = applicationStateManager.getState();
assert.equal(state.selectedCase.id, "AUTH-002");
recordHumanDecision("Override", { rationale: "Use a different operational response after analyst review." });
assert.equal(getCase("AUTH-002").status, "Approved with Override");

requestCaseSelection("AUTH-003");
state = applicationStateManager.getState();
assert.equal(state.selectedCase.id, "AUTH-003");
recordHumanDecision("Escalate");
assert.equal(getCase("AUTH-003").status, "Escalated");

// Previously decided cases retain their status in the queue source.
assert.equal(getCase("AUTH-001").status, "Approved");
assert.equal(getCase("AUTH-002").status, "Approved with Override");
assert.equal(getCase("AUTH-003").status, "Escalated");

// Dashboard queue rendering exposes all persisted statuses simultaneously.
const finalDashboard = DashboardScreen(applicationStateManager.getState());
assert.match(finalDashboard, /Approved/);
assert.match(finalDashboard, /Approved with Override/);
assert.match(finalDashboard, /Escalated/);

// Reset mutated test records so this test does not leak decisions into a
// subsequent test process when modules are reused in the same runtime.
getCase("AUTH-001").status = "Open";
getCase("AUTH-002").status = "Open";
getCase("AUTH-003").status = "Open";
deactivateInvestigationEngine();
applicationStateManager.clear();

console.log("Final presentation cleanup + persistent status tests: PASS");
