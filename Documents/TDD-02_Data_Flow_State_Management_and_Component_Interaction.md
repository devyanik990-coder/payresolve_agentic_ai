# PayResolve AI — Technical Design Document
# TDD-02 — Data Flow, State Management & Component Interaction (Current MVP)

**Version:** 1.4 (MVP-aligned)  
**Last updated:** 27 September 2026

## 1. Active data flow

```text
Category
  ↓
selectedCategory
  ↓
Queue cases
  ↓
selectedCase
  ↓
currentInvestigation
  ↓
transactions[] + derived aggregate
  ↓
Four-agent orchestration
  ↓
Evidence + Findings + Confidence + Timeline
  ↓
Investigation Complete
  ↓
Human Decision
  ↓
Queue case status
```

## 2. State ownership

`applicationStateManager` is the sole owner/mutator of application state. The active MVP uses:

- `selectedCategory`
- `selectedCase`
- `currentInvestigation`
- investigation-scoped decision/outcome information held with the investigation.

Reserved state slots for future report/closure/archive constructs are not active MVP behaviour.

## 3. Investigation construction

Selecting a case destroys any previous investigation and creates a new investigation for that case. The complete five-transaction case-owned set is copied into the investigation input and aggregate values are derived from it.

## 4. Agent interaction

The orchestrator executes four stages sequentially and validates upstream output before downstream execution. Agent output contributes findings, supporting evidence and confidence to the investigation.

## 5. Presentation interaction

The Investigation Workspace renders from the current state snapshot. Its regions are:

1. Compact Case Context
2. Timeline
3. Investigation Evidence
4. Four-Agent Workspace
5. Human Decision

## 6. Human decision flow

After Investigation Complete, `recordHumanDecision()` validates the action, records the decision on `currentInvestigation`, persists the resulting case status, and re-renders the workspace.

Approve → Approved. Override + rationale → Approved with Override. Escalate → Escalated.

No recovery action is executed.

## 7. Case switching

When the user selects another case, the previous investigation and its investigation-scoped state are destroyed before the new investigation is created. Queue status for previously decided cases remains persisted on the case record.

## 8. Information ownership

Transaction-level Merchant and Gateway are rendered only in Transaction Evidence. Case-level Priority, Failure Signal, Assigned Queue and Region remain in Compact Case Context. The product intentionally avoids duplicate summary layers.

## 9. Deferred flow

Executive Report, Closure, Archive, durable Audit lifecycle, explicit Launch gate, full navigation graph/guards, and failure/retry/interruption are deferred and are not current data-flow requirements.
