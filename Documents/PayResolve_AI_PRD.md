# PayResolve AI — Product Requirements Document (Current MVP)

**Document type:** Product Requirements Document  
**Product:** PayResolve AI — Agentic Payment Operations Investigation Platform  
**Status:** Draft for review  
**Version:** 1.5 (MVP presentation-aligned)  
**Last updated:** 10 December 2026

## 1. Product vision

PayResolve AI is an internal enterprise payment-operations investigation tool. It helps operations teams investigate clusters of failed payment authorizations, understand likely root causes, quantify business impact, recommend operational responses, and keep the human analyst responsible for the final decision.

The product is an **augmentation product, not an automation product**. It does not execute payments, retries, routing changes, refunds, configuration changes, or other recovery actions.

## 2. Core product principles

1. One case = one investigation.
2. One investigation = one source of truth.
3. AI assists; human decides.
4. Evidence precedes conclusions.
5. Recommendations are explainable.
6. Presentation layers do not own independent investigation state.
7. State changes refresh coherently across the application.
8. Case-level and transaction-level information have distinct presentation ownership and are not unnecessarily repeated.

## 3. Why agentic AI

Payment-failure investigation is a multi-step analytical process rather than a single prediction. The product therefore coordinates four role-bounded agents:

**Investigation Manager → Pattern & Root Cause → Business Impact → Operations & Recovery**

The value comes from sequential evidence-grounded investigation, validation, business-impact assessment, and operational recommendation—not from simply identifying that a payment failed.

## 4. Users

- **Payment Operations Analyst:** primary investigator and decision-maker.
- **Payment Operations Manager:** operational oversight and case review.
- **Risk Analyst:** secondary reviewer for escalated cases.

## 5. Current user journey

```text
Operations Dashboard
      ↓
Select Failure Category
      ↓
Investigation Queue (Dashboard region)
      ↓
Select Case
      ↓
Investigation Workspace
  ├─ Compact Case Context
  ├─ Investigation Timeline
  ├─ Investigation Evidence
  ├─ Four-Agent Workspace
  └─ Human Review & Decision
      ↓
Approve / Override / Escalate
```

There is no explicit Launch Investigation gate in the current MVP.

## 6. Business value

The product reduces manual investigation effort by bringing together grouped transaction evidence, structured multi-agent reasoning, business-impact analysis, operational recommendations, and a human decision point in one workflow.

The product does not force a recovery action. A valid investigation may conclude that no intervention is appropriate.

## 7. Investigation cases

A case represents a cluster of related failed authorization transactions. The current deterministic dataset contains:

- five categories;
- ten cases per category;
- 50 cases total;
- five failed transactions per case;
- 250 transactions total.

`transactions[]` is the authoritative transaction-level evidence set. `groupingContext` explains why transactions belong together; it does not establish root cause.

## 8. Active presentation model

### Case Context
Contains only:
- Priority
- Failure Signal
- Assigned Queue
- Region

### Investigation Evidence
Contains aggregate evidence characteristics and the underlying transaction evidence. A separate Evidence Traceability section is not part of the current MVP presentation.

Transaction Evidence includes Transaction, Timestamp, Amount, Merchant, Gateway, Issuer, and Network.

### Multi-Agent Workspace
Contains agent findings, reasoning, confidence, evidence contributions, timeline, and the Operations & Recovery recommendation.

### Human Decision
Contains Approve, Override, Escalate, decision actor, and override rationale where applicable.

Operational KPIs and Executive Investigation Report are not active presentation surfaces.

## 9. Human decision rules

- **Approve** → `Approved`.
- **Override** → `Approved with Override`; rationale required.
- **Escalate** → `Escalated`; no final outcome is assigned by the current MVP.
- Only a completed investigation can receive a decision.
- Only one decision can be recorded per investigation.
- Recording a decision does not execute a recovery action.
- Case status persists when another case is opened.

## 10. Product state model

The active MVP state progression is:

```text
Category Selected → Case Selected → Investigation Complete → Human Decision
                                                     ├─ Approved
                                                     ├─ Approved with Override
                                                     └─ Escalated
```

## 11. Out of scope for the current MVP

- Explicit Preview → Launch Investigation gate.
- Separate Queue screen or separate Case Preview screen.
- Executive Report generation.
- Case Closure.
- Archive.
- Durable business Audit Manager lifecycle.
- Full navigation graph/guard framework.
- Failure/retry/interruption lifecycle.
- Payment/recovery execution.
- Operational KPI calculations.

These may be future capabilities but must not be presented as implemented current functionality.

## 12. Success criteria

The MVP succeeds when:

- the correct case is investigated in isolation;
- all five case-owned transactions are available to the investigation;
- four agents execute in the fixed sequence with validation;
- agent findings retain their supporting evidence in the Multi-Agent Workspace;
- human decisions are controlled and persisted;
- changing cases does not leak prior-case data;
- the UI avoids unnecessary information repetition;
- no payment/recovery action is executed by the product.
