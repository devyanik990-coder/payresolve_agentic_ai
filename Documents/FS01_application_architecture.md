# PayResolve AI — Functional Specification
# FS-01 — Application Architecture (Current MVP)

**Spec ID:** FS-01  
**Title:** Application Architecture  
**Status:** Draft for review  
**Version:** 1.4 (MVP implementation-aligned)  
**Last updated:** 27 September 2026

> This is the current active architecture contract. Older full-lifecycle architecture sections are retained in historical records only. The current MVP ends at Human Decision.

## 1. Architectural principles

1. **Single source of truth.** `applicationStateManager` owns application state and the single `currentInvestigation`.
2. **One case, one investigation.** The selected case maps to one active investigation object.
3. **AI assists, human decides.** AI investigates and recommends; the analyst records the final operational decision.
4. **Evidence before conclusions.** Findings are supported by transaction evidence and agent-contributed evidence.
5. **Stateless presentation.** Screens and regions render from the current state snapshot.
6. **Case isolation.** Changing case destroys the previous investigation before rebuilding the new one.
7. **No recovery execution.** The product records recommendations and human decisions but executes no payment/recovery action.

## 2. Active application screens

Only two top-level screens are active:

| Screen | Responsibility |
|---|---|
| Operations Dashboard | Failure categories + Investigation Queue region |
| Investigation Workspace | Case context, timeline, evidence, four-agent workspace, human decision |

The Investigation Queue is a Dashboard region, not a separate screen. Case Preview is a compact region inside the Investigation Workspace.

## 3. Active navigation

```text
Operations Dashboard
  ├─ select Failure Category
  ├─ select Queue Case
  │      ↓
  └── Investigation Workspace
          ├─ Case Context
          ├─ Timeline
          ├─ Investigation Evidence
          ├─ Four-Agent Workspace
          └─ Human Decision
                ↓
          Back to Dashboard
```

Selecting a queue case immediately opens the Investigation Workspace and creates/rebuilds `currentInvestigation`. There is no separate Launch Investigation gate in the current MVP.

`screenNavigator` is the active lightweight coordinator for Dashboard ↔ Investigation Workspace. The full navigation graph/guard framework remains deferred.

## 4. Global state

The central state manager maintains a closed state container. The active MVP relies on:

- `selectedCategory`
- `selectedCase`
- `currentInvestigation`

`currentInvestigation` contains the case-owned transaction set, derived aggregate context, evidence, timeline, four-agent outputs, and human decision when recorded.

The implementation retains reserved state slots for future lifecycle constructs such as Executive Report, Closure, and Archive. These slots are not active MVP behaviour.

## 5. Investigation lifecycle

### 5.1 Creation
A queue case selection updates `selectedCase`. The Investigation Engine then creates `currentInvestigation` for that case.

### 5.2 Execution
The fixed sequence is:

**Investigation Manager → Pattern & Root Cause → Business Impact → Operations & Recovery → Investigation Complete**

Each downstream stage is gated by validated upstream output.

### 5.3 Human Decision
After Investigation Complete, the analyst can record exactly one of:

- Approve → Approved
- Override + rationale → Approved with Override
- Escalate → Escalated

No decision executes a recovery/payment action.

## 6. Evidence and presentation ownership

| Region | Responsibility |
|---|---|
| Case Preview | Priority, Failure Signal, Assigned Queue, Region |
| Investigation Evidence | Aggregate evidence characteristics and transaction evidence |
| Transaction Evidence | Transaction, Timestamp, Amount, Merchant, Gateway, Issuer, Network |
| Agent Workspace | Findings, reasoning, confidence, recommendation |
| Human Decision | Decision, actor, rationale, resulting case status |

No region should repeat information owned by another region unless the field is inherently part of the lower-level evidence being displayed.

## 7. Deferred capabilities

The following are not active MVP architecture capabilities:

- explicit Launch Investigation boundary;
- separate Queue and Case Preview top-level screens;
- Executive Report generation;
- Closure;
- Archive;
- durable Audit Manager lifecycle;
- full navigation graph/guards;
- failure/retry/interruption lifecycle.

Placeholder source modules may remain for future implementation and historical traceability.

## 8. Architecture acceptance

The current architecture is conformant when the active MVP behaviour above is preserved, the four-agent sequence remains fixed, state remains singular, and human decision remains the final implemented business gate.
