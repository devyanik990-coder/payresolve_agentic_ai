/**
 * PayResolve AI — src/casepreview/casePreviewScreen.js
 * Compact case snapshot presentation.
 *
 * Purpose:
 *   Answer one question only: "What case am I investigating?"
 *   Case Preview owns no state and reads the canonical case descriptor from
 *   currentInvestigation. Detailed evidence belongs to the Evidence and
 *   Transaction Evidence regions; agent conclusions belong to the workspace.
 */

const PLACEHOLDER = "—";

function val(v) {
  return v == null || v === "" ? PLACEHOLDER : v;
}

export function field(label, value) {
  return `
    <div class="case-field">
      <dt class="case-field__label">${label}</dt>
      <dd class="case-field__value">${val(value)}</dd>
    </div>`;
}

export function previewSection(title, fieldsHtml) {
  return `
    <section class="case-section" aria-label="${title}">
      <h4 class="case-section__title">${title}</h4>
      <dl class="case-field-grid">${fieldsHtml}</dl>
    </section>`;
}

function emptyPreview() {
  return `
    <div class="case-preview case-preview--empty" data-region="case-preview" data-selected-case="">
      <div class="case-empty" role="status">
        <div class="case-empty__glyph" aria-hidden="true">▢</div>
        <h4 class="case-empty__title">No case selected</h4>
        <p class="case-empty__text">Select a case from the queue to preview its details.</p>
      </div>
    </div>`;
}

export function CasePreviewScreen(snapshot = null) {
  const investigation = snapshot ? snapshot.currentInvestigation : null;
  if (investigation == null || investigation.case == null) return emptyPreview();

  const c = investigation.case;

  // Case Preview is intentionally a compact case-context strip. It keeps
  // only case-level operational information that would otherwise disappear:
  // priority, failure signal, assigned queue and region. Detailed financial
  // and transaction evidence belongs to the evidence/workspace layers.
  const caseContext = [
    field("Priority", c.priority),
    field("Failure Signal", c.failureReason),
    field("Assigned Queue", c.assignedQueue),
    field("Region", c.region),
  ].join("");

  return `
    <div class="case-preview case-preview--compact" data-region="case-preview" data-selected-case="${c.id}">
      <header class="case-preview__header">
        <div>
          <p class="case-preview__eyebrow">Case Preview</p>
          <h3 class="case-preview__id" data-field="caseId">${c.id}</h3>
          <p class="case-preview__sub">${val(c.merchant)} &nbsp;·&nbsp; ${val(c.category)}</p>
        </div>
        <span class="case-preview__badge" aria-label="Case status">${val(c.status)}</span>
      </header>

      <dl class="case-context-strip" aria-label="Case context">
        ${caseContext}
      </dl>
    </div>`;
}
