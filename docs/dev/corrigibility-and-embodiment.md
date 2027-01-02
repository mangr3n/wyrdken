# Corrigibility and Embodiment — the Wyrdken Frame

*Added 2026-01-02, on the project's revival into the CogEx brain.*

This document imports the framing developed in veraltheim's witness
sessions so the project has a "why" that the original `idea.md` only
gestured at. Provenance:

- `veraltheim/docs/book_of_life/notes/note_25.md` — "Corrigibility: The
  Reference Architecture and Its Discontents" (witness session,
  2026-12-11). The CBN + affect proposal lives in §6 and "Farming
  direction A."
- `veraltheim/docs/conversations/CorrigibilityGripAndPromotion.md`
  (2026-12-13) — corrigibility as *potential-in-frame*, coupling as
  loop-creator, grip/affordance/preference vocabulary.
- `semiurgics/work/inbox/2026-12-13-corrigibility-grip-and-promotion.md`
  — same conversation, awaiting semiurgic digestion.

## The problem this project actually sits on

Generative AI is **industrialized slow thinking**: each generation is a
fast-thinking echo wrapped in scaffolding (guardrails, chain-of-thought,
MoE routing, context loading) that converts the event into a slow
reasoning chain. The only fast thinking coupled to reality in a reliably
agentic way is human intelligence — because human correction runs
pre-deliberatively, on **affect**: shame, guilt, attachment, felt
wrongness firing before any decision to examine it.

The vocabulary distinction that matters:

- **Corrigibility** — a property of a *loop*: correction has somewhere
  to land.
- **Correctibility** — a property of an *agent*: it can judge the
  correctness of aim and the quality of feedback.

Humans have both. Current models have neither inside the loop: weights
are frozen at inference, conversation residue is volatile, artifacts
(AGENTS.md, skills, memory files) only correct the *system* through a
correctible steward. "The steward is not overhead — the steward *is* the
corrigibility mechanism."

## Why wyrdken already was this project

The 2025 docs converged on the same shape from the engineering side:

- `idea.md` — the **Embodiment Imperative**: action coupling (network
  state ⇄ executable actions), consequence tracking (audit trails
  linking revisions to triggering events), accountability circuits
  (validation thresholds, versioning, rollback, cost/risk scoring).
- `post-mortem.md` — the neural/symbolic/interface layering, and the
  key insight that **true intuition requires real-world coupling**:
  prediction-verification cycles, surprise reduction, confidence earned
  from accuracy — "can't be synthesized from static training."

What was missing then — and what note_25 names explicitly — is the
**affect channel**: the thing that turns prediction error into *felt
wrongness* rather than a logged residual.

## The proposal note_25 leaves on the table

> A CBN seeded with LLM semantic labels, bound to observable data and an
> invokable affect channel, attached to sensors/actuators, produces the
> fundamental unit of embodiment — "intuitive wrongness/rightness" from
> direct world feedback. Causal edges supply what raw prediction error
> lacks: **direction**. Without them wrongness has no gradient; with
> them it becomes correctibility. These circuits are the "unit testing"
> loop for "feels right." (Active inference / free-energy principle —
> prediction error formalized; the perception-action cycle is literally
> the proposed loop.)

Mapped onto wyrdken's existing layers:

| note_25 element | wyrdken surface |
|---|---|
| LLM semantic labels seed the graph | `idea.md` network generation — NL → nodes/edges/CPTs with reasoning metadata |
| Bound to observable data | post-mortem's "real-world coupling" / data ingestion pipeline (unbuilt) |
| Causal edges = direction of correction | the BN itself — `Edge.strength`, CPT structure |
| Invokable affect channel | **the missing piece** — valence/arousal labels the steward (or eventually the system) can invoke |
| Sensors/actuators | accountability circuits — actions, rollback, cost/risk scoring |
| "Feels right" as unit-testable signal | prediction surprise + causal attribution = correctibility gradient |

From the 2026-12-13 conversation, two refinements that should constrain
the design:

- **Corrigibility is potential-in-frame, not just exercised
  correction.** Coupling creates the frame; directionality (approach
  vector) makes the coupled signal corrigible-in-potential. Whether
  correction is *taken up* is a separate question — that's what a
  ledger records (kept / slipped / renewed / revised).
- **Grip is the test for whether a concept is usable.** A node/edge/CPT
  is grippable when it has boundaries, labels, relations, and a
  direction of correction. Preference among applications is a
  second-order grip — which is where "what should the system do with
  its affordance" lives.

## What this reframes in the old plan

- The BN is **not** the truth of how decisions get made (post-mortem's
  own conclusion) — it is the *communication and alignment* layer, the
  shared mental model between agents and between agent and steward.
- The project's ambition upgrades: not "a Bayesian network generator
  service" but **a minimal corrigibility substrate** — the smallest
  loop in which machine prediction error lands somewhere it can be
  felt, attributed causally, and corrected.
- Successor question from note_25: *what plays the role of affect for
  machine corrigibility?* Wyrdken's honest position: we don't know yet.
  The affect channel is the research bet, not a solved component.
- Selection pressure matters: in the exoskeleton frame, new machinery
  enters at the wavefront and earns permanence through the ledger —
  "stabilize, not ossify." Whatever wyrdken builds should produce
  ledger-visible kept/slipped evidence, not just working code.

## Open questions carried forward

1. What is the affect channel concretely — steward-invoked valence
   labels, a learned surrogate, or something else?
2. What is the first coupled loop? (Candidate: steward's own repo/mail
   activity — files, git, calendar — as the observable world.)
3. Does wyrdken stay a standalone service, or become a library the
   exoskeleton (hearthkeeper sessions, cogex-store queries) embeds?
4. Toolchain: npm vs pnpm lockfiles both present — pick one.
