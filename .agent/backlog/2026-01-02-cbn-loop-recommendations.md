---
from: devin session (steward conversation 2026-01-02)
date: 2026-01-02
scope: wyrdken
---

# CBN loop — parked recommendations + the second test

Captured from the 2026-01-02 goal-setting session. Steward directed:
"log those recommendations; maybe they go in the backlog to be pulled
out." Nothing here is scheduled; promotion is steward-initiated.

## Parked recommendations (in proposed order)

1. **Canonize the philosophy** — write the capstone into `docs/dev/`:
   the three endemic failure modes (selfish arrogance rejecting
   feedback / defiant rejection of the game's feedback / learned
   helplessness rejecting the game), the declaration-vs-receipt frame
   as the honesty metric, "this is how you make a human being — this IS
   how you make agentic capacity — agentic capacity plays the game of
   life." Flat, unhedged, steward's wording.
2. **Make wyrdken a cogex citizen** — `.agent/` suite (inbox,
   questions, schedule, ledger) + declared daily `predict`+`score`
   duty, so hearthkeeper's `schedule-run.sh` dispatches it like every
   other cycle. Alternative: plain launchd job. Until this exists, the
   loop only runs when someone remembers — wyrdken would itself become
   a declared-but-unreceipted duty.
3. **Re-derive the evidence semiurgically** — `cycle_lag` currently
   measures staleness-of-last-run, which conflates quiet-by-design with
   neglected. Correct measure: declaration-vs-receipt (due AND
   work-available AND didn't run), or deeper outcomes (mail resolution
   latency, question dwell time). Construct-step correction, steward-
   audited, before CPTs learn from a cracked sensor.
4. **Chase the real findings** — stranded hearthstone mail
   `2027-01-01-inbox-triage-1555.md`; three never-run weekly duties
   (board-report, compress, oversight-sweep — all "first scheduled run
   pending").

## The second test (the real ask)

Steward: "You want a model to do two things — reflect what's really
there, AND hold an idealized representation that can be used to
pressure the organism to adapt. One adapts the circuit to the
phenomena — a way to introspect what's actually happening. The other
is an idealized model that lets you identify gaps, theorize about
their nature, and hypothesize how to close them."

v1 built the mirror (descriptive CBN: evidence → forecast → kept/slipped).
The second test is the **ideal**: an explicit model of what the
system/ecosystem SHOULD be — the declared telos made computable —
so that gap(mirror, ideal) becomes the signal. The gap is where the
three failure modes live: arrogance ignores it, defiance rejects the
ideal, helplessness abandons it.

Design consequence: mirror + ideal = conscience; mirror alone =
self-absorption. The idealized model is not a report card — it is a
load-bearing structure that exerts adaptive pressure (the ridge that
grows the plant toward light). Open question: what IS the ideal
representation — declared schedules/AGENTS.md duties made formal?
A "thriving ecosystem" state model? Per-domain telos models?
