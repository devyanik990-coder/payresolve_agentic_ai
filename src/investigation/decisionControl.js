/**
 * PayResolve AI — Human Decision Control
 *
 * Minimal final MVP decision capability. The control records the human
 * decision on currentInvestigation and never executes a recovery action.
 * Approve and Override are final decisions; Escalate records a branch that
 * pauses the decision path for secondary review.
 */

import { applicationStateManager } from "../state/applicationStateManager.js";
import { updatePlaceholderCaseStatus } from "../queue/queuePlaceholders.js";

const ACTOR = "Payment Operations Analyst";

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function decisionLabel(decision) {
  if (!decision) return "No human decision recorded";
  if (decision.type === "Approve") return "Approved";
  if (decision.type === "Override") return "Approved with Override";
  if (decision.type === "Escalate") return "Escalated for Secondary Review";
  return decision.type;
}

/**
 * Record a human decision against the single currentInvestigation.
 * No payment/recovery action is executed.
 */
export function recordHumanDecision(type, payload = {}) {
  const state = applicationStateManager.getState();
  const investigation = state.currentInvestigation;

  if (!investigation) throw new Error("No active investigation is available.");
  if (investigation.decision) {
    throw new Error("A human decision has already been recorded for this investigation.");
  }
  if (investigation.status !== "Investigation Complete") {
    throw new Error("A decision can only be recorded after investigation completion.");
  }
  if (!["Approve", "Override", "Escalate"].includes(type)) {
    throw new Error(`Unsupported decision: ${type}.`);
  }

  const rationale = String(payload.rationale || "").trim();
  if (type === "Override" && !rationale) {
    throw new Error("Override rationale is required.");
  }

  const decision = Object.freeze({
    type,
    actor: ACTOR,
    timestamp: new Date().toISOString(),
    ...(rationale ? { rationale } : {}),
  });

  const outcome =
    type === "Approve"
      ? "Approved"
      : type === "Override"
        ? "Approved with Override"
        : null;
  const caseStatus = outcome || "Escalated";

  // Persist the status on the canonical queue case so the dashboard retains
  // decisions for previously reviewed cases when another case becomes active.
  updatePlaceholderCaseStatus(investigation.category, investigation.caseId, caseStatus);

  const nextCase = Object.freeze({ ...investigation.case, status: caseStatus });
  const next = Object.freeze({
    ...investigation,
    case: nextCase,
    status: caseStatus,
    decision,
    ...(outcome ? { investigationOutcome: outcome } : {}),
  });

  applicationStateManager.replaceCurrentInvestigation(next);
  if (outcome) applicationStateManager.updateStateObject("investigationOutcome", outcome);

  return next;
}

/** Pure presentation of the human decision controls. */
export function DecisionControl(snapshot = null) {
  const investigation = snapshot ? snapshot.currentInvestigation : null;
  if (!investigation) {
    return `<div class="decision-panel decision-panel--empty" data-region="human-decision"></div>`;
  }

  const decision = investigation.decision;
  if (decision) {
    return `
      <section class="decision-panel" data-region="human-decision" data-decision="${escapeHtml(decision.type)}">
        <header class="decision-panel__header">
          <div>
            <p class="decision-panel__eyebrow">Human Review &amp; Decision</p>
            <h3 class="decision-panel__title">Decision Recorded</h3>
          </div>
          <span class="decision-panel__badge">${escapeHtml(decisionLabel(decision))}</span>
        </header>
        <dl class="decision-panel__details">
          <div><dt>Decision</dt><dd>${escapeHtml(decisionLabel(decision))}</dd></div>
          <div><dt>Actor</dt><dd>${escapeHtml(decision.actor)}</dd></div>
          ${decision.rationale ? `<div><dt>Rationale</dt><dd>${escapeHtml(decision.rationale)}</dd></div>` : ""}
        </dl>
        <p class="decision-panel__note">No payment or recovery action was executed.</p>
      </section>`;
  }

  return `
    <section class="decision-panel" data-region="human-decision" data-decision="pending">
      <header class="decision-panel__header">
        <div>
          <p class="decision-panel__eyebrow">Human Review &amp; Decision</p>
          <h3 class="decision-panel__title">Review the AI recommendation</h3>
          <p class="decision-panel__description">Review the findings, evidence, confidence, and Operations &amp; Recovery recommendation before recording a decision.</p>
        </div>
      </header>
      <div class="decision-panel__actions">
        <button type="button" class="decision-button decision-button--approve" data-decision-action="approve">Approve</button>
        <button type="button" class="decision-button" data-decision-action="override">Override</button>
        <button type="button" class="decision-button" data-decision-action="escalate">Escalate</button>
      </div>
      <div class="decision-panel__override" data-override-form hidden>
        <label for="override-rationale">Override rationale</label>
        <textarea id="override-rationale" rows="3" placeholder="Explain why the operational conclusion should differ from the AI recommendation."></textarea>
        <div class="decision-panel__override-actions">
          <button type="button" class="decision-button decision-button--approve" data-decision-action="confirm-override">Confirm Override</button>
          <button type="button" class="decision-button" data-decision-action="cancel-override">Cancel</button>
        </div>
      </div>
      <p class="decision-panel__note">The human decision records the operational conclusion only; it does not execute a recovery action.</p>
    </section>`;
}

export { decisionLabel };
