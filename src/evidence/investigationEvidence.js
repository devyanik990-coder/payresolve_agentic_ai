/**
 * PayResolve AI — src/evidence/investigationEvidence.js
 * Compact, evidence-specific presentation.
 *
 * Information hierarchy:
 *   Case Preview      = case identity / business context / ownership
 *   Investigation Evidence = aggregate evidence characteristics
 *   Transaction Evidence   = underlying transaction records
 *   Multi-Agent Workspace  = conclusions and recommendations
 *
 * The same case-level fields are deliberately not repeated across these
 * surfaces unless the transaction-level record itself requires the field.
 */

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function emptyEvidence() {
  return `
    <div class="evidence-panel evidence-panel--empty" data-region="investigation-evidence" data-investigation="">
      <div class="evidence-empty" role="status">
        <div class="evidence-empty__glyph" aria-hidden="true">▢</div>
        <h4 class="evidence-empty__title">No active investigation</h4>
        <p class="evidence-empty__text">Select a case from the queue to view its supporting evidence.</p>
      </div>
    </div>`;
}

function metricCard(label, value) {
  return `
    <div class="evidence-metric">
      <dt class="evidence-metric__label">${escapeHtml(label)}</dt>
      <dd class="evidence-metric__value">${escapeHtml(value)}</dd>
    </div>`;
}

function renderAggregateContext(investigation) {
  const aggregate = investigation.aggregate || {};
  const transactions = Array.isArray(investigation.transactions) ? investigation.transactions : [];
  const issuers = aggregate.issuers || [];
  const networks = aggregate.networks || [];
  const gateways = aggregate.gateways || [];
  const acquirers = aggregate.acquirers || [];

  // These metrics describe the evidence set rather than repeating the case
  // snapshot shown above.
  const metrics = [
    ["Failed transactions", aggregate.transactionCount ?? transactions.length],
    ["Grouping basis", aggregate.groupingType || "case"],
    ["Issuer diversity", `${issuers.length} issuer${issuers.length === 1 ? "" : "s"}`],
    ["Network diversity", `${networks.length} network${networks.length === 1 ? "" : "s"}`],
    ["Gateway consistency", gateways.length === 1 ? "Single gateway observed" : `${gateways.length} gateways observed`],
    ["Acquirer diversity", `${acquirers.length} acquirer${acquirers.length === 1 ? "" : "s"}`],
  ];
  return metrics.map(([label, value]) => metricCard(label, value)).join("");
}

function renderTransactionRows(transactions = []) {
  if (!transactions.length) {
    return `<p class="evidence-empty-inline">No transaction-level evidence is available.</p>`;
  }

  return transactions.map((tx) => `
    <tr>
      <td>${escapeHtml(tx.transactionId)}</td>
      <td>${escapeHtml(tx.authorizationTimestamp)}</td>
      <td>${escapeHtml(`${tx.amount ?? "—"} ${tx.currency ?? ""}`.trim())}</td>
      <td>${escapeHtml(tx.merchant)}</td>
      <td>${escapeHtml(tx.gateway)}</td>
      <td>${escapeHtml(tx.issuer)}</td>
      <td>${escapeHtml(tx.network)}</td>
    </tr>`).join("");
}

function renderEvidenceTraceability(investigation) {
  const agents = Array.isArray(investigation.agents) ? investigation.agents : [];
  const contributors = agents
    .map((agent) => ({
      name: agent.name || "Agent",
      finding: agent.finding || agent.analysis?.primary || "No finding recorded",
      evidence: Array.isArray(agent.supportingEvidence)
        ? agent.supportingEvidence
        : Array.isArray(agent.analysis?.evidence)
          ? agent.analysis.evidence
          : [],
      status: agent.validationState || agent.status || "Unknown",
    }))
    .filter((item) => item.evidence.length > 0);

  if (!contributors.length) {
    return `<p class="evidence-empty-inline">No validated evidence traceability has been recorded.</p>`;
  }

  return `
    <div class="evidence-traceability" role="table" aria-label="Evidence traceability">
      <div class="evidence-traceability__header" role="row">
        <div role="columnheader">Contributor</div>
        <div role="columnheader">Finding supported</div>
        <div role="columnheader">Evidence</div>
      </div>
      ${contributors.map((item) => `
        <details class="evidence-traceability__row">
          <summary>
            <span class="evidence-traceability__agent">${escapeHtml(item.name)}</span>
            <span class="evidence-traceability__finding">${escapeHtml(item.finding)}</span>
            <span class="evidence-traceability__count">${item.evidence.length} item${item.evidence.length === 1 ? "" : "s"}</span>
          </summary>
          <div class="evidence-traceability__details">
            <p class="evidence-traceability__status">Validation: ${escapeHtml(item.status)}</p>
            <ul>${item.evidence.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul>
          </div>
        </details>`).join("")}
    </div>`;
}

export function InvestigationEvidence(snapshot = null) {
  const investigation = snapshot ? snapshot.currentInvestigation : null;
  if (!investigation) return emptyEvidence();

  const transactions = Array.isArray(investigation.transactions)
    ? investigation.transactions
    : [];

  return `
    <div class="evidence-panel" data-region="investigation-evidence" data-investigation="${escapeHtml(investigation.id)}">
      <header class="evidence-panel__header">
        <div>
          <p class="evidence-panel__eyebrow">Investigation Evidence</p>
          <h3 class="evidence-panel__id" data-field="investigationId">${escapeHtml(investigation.id)}</h3>
          <p class="evidence-panel__subtitle">Aggregate evidence characteristics and traceability for the investigation.</p>
        </div>
        <span class="evidence-panel__badge" aria-label="Evidence">Evidence</span>
      </header>

      <section class="evidence-section" aria-label="Evidence context">
        <div class="evidence-section__heading">
          <div>
            <h4>Evidence Context</h4>
            <p>What the grouped transaction set tells the investigation before agent conclusions are considered.</p>
          </div>
        </div>
        <dl class="evidence-metrics">${renderAggregateContext(investigation)}</dl>
      </section>

      <section class="evidence-section" aria-label="Transaction evidence">
        <div class="evidence-section__heading">
          <div>
            <h4>Transaction Evidence</h4>
            <p>The underlying transactions that form the investigation evidence set.</p>
          </div>
          <span class="evidence-section__count">${transactions.length} transactions</span>
        </div>
        <div class="evidence-table-wrap">
          <table class="evidence-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Timestamp</th>
                <th>Amount</th>
                <th>Merchant</th>
                <th>Gateway</th>
                <th>Issuer</th>
                <th>Network</th>
              </tr>
            </thead>
            <tbody>${renderTransactionRows(transactions)}</tbody>
          </table>
        </div>
      </section>

      <section class="evidence-section" aria-label="Evidence traceability">
        <div class="evidence-section__heading">
          <div>
            <h4>Evidence Traceability</h4>
            <p>Expand a finding only when its supporting facts need inspection.</p>
          </div>
        </div>
        ${renderEvidenceTraceability(investigation)}
      </section>
    </div>`;
}
