/**
 * PayResolve AI — Agent Execution Controller
 * Phase A — Four-agent orchestration state reflection.
 *
 * The investigation engine/orchestrator owns execution. This module is
 * presentation-only: it reads the current investigation and reflects the
 * persisted agent statuses onto the currently mounted workspace.
 */
import { applicationStateManager } from "../state/applicationStateManager.js";

const STATUS_SELECTOR =
  '[data-region="multi-agent-workspace"] .agent-card .agent-card__status';

const STATUS_TONE = Object.freeze({
  Pending: "pending",
  Running: "running",
  Completed: "completed",
  Failed: "failed",
  Blocked: "pending",
});

let containerEl = null;
let unsubscribe = null;

function statusPills() {
  const root =
    containerEl || (typeof document !== "undefined" ? document : null);
  if (root == null || typeof root.querySelectorAll !== "function") return [];
  return Array.from(root.querySelectorAll(STATUS_SELECTOR));
}

function setPill(pill, status) {
  if (!pill || !status) return;
  pill.textContent = status;
  if (!pill.classList) return;
  for (const tone of Object.values(STATUS_TONE)) {
    pill.classList.remove(`agent-card__status--${tone}`);
  }
  pill.classList.add(`agent-card__status--${STATUS_TONE[status] || "pending"}`);
}

function syncFromState() {
  const investigation = applicationStateManager.getState().currentInvestigation;
  const agents = investigation?.agents;
  const pills = statusPills();
  if (!Array.isArray(agents)) return;
  agents.forEach((agent, index) => setPill(pills[index], agent.status));
}

/**
 * Reflect current orchestration status. This function never schedules,
 * replays, mutates application state, or performs analysis.
 */
export function syncWorkspaceStatuses() {
  syncFromState();
}

/**
 * Subscribe once to the existing state refresh mechanism so the workspace
 * always reflects the investigation's actual agent statuses.
 */
export function activateAgentExecution(container) {
  if (container != null) containerEl = container;
  if (unsubscribe != null) {
    syncFromState();
    return deactivateAgentExecution;
  }
  unsubscribe = applicationStateManager.subscribe(syncFromState);
  syncFromState();
  return deactivateAgentExecution;
}

export function deactivateAgentExecution() {
  if (unsubscribe != null) {
    unsubscribe();
    unsubscribe = null;
  }
  containerEl = null;
}
