/**
 * PayResolve AI — Investigation Workspace screen.
 *
 * Presentation order is intentionally non-repetitive:
 *   1. Case Preview — what case is this?
 *   2. Timeline — what happened during investigation?
 *   3. Evidence — what facts support the investigation?
 *   4. Multi-Agent Workspace — what did the agents conclude?
 *   5. Human Decision — what does the analyst decide?
 */

import { CasePreviewScreen } from "../casepreview/casePreviewScreen.js";
import { InvestigationTimeline } from "../timeline/investigationTimeline.js";
import { InvestigationEvidence } from "../evidence/investigationEvidence.js";
import { MultiAgentWorkspace } from "../workspace/multiAgentWorkspace.js";
import { DecisionControl } from "./decisionControl.js";

export function InvestigationScreen(snapshot = null) {
  return `
    <div class="investigation" data-screen="investigation-workspace">
      <header class="investigation__bar">
        <button type="button" class="investigation__back" data-nav="back">
          <span aria-hidden="true">←</span> Back to Queue
        </button>
      </header>

      <section class="dashboard__section case-preview-region" aria-label="Case Preview">
        ${CasePreviewScreen(snapshot)}
      </section>

      <section class="dashboard__section timeline-region" aria-label="Investigation Timeline">
        ${InvestigationTimeline(snapshot)}
      </section>

      <section class="dashboard__section evidence-region" aria-label="Investigation Evidence">
        ${InvestigationEvidence(snapshot)}
      </section>

      <section class="dashboard__section workspace-region" aria-label="Multi-Agent Investigation Workspace">
        ${MultiAgentWorkspace(snapshot)}
      </section>

      <section class="dashboard__section decision-region" aria-label="Human Review and Decision">
        ${DecisionControl(snapshot)}
      </section>
    </div>`;
}
