# Wyrdken — Project Goal

*Set 2026-01-02, in conversation with the steward. This is the project's
telos — the direction, not a destination. Status: forming.*

## The goal, stated

Wyrdken builds and proves the **construct → train → inform** loop for a
single causal Bayesian network: semiurgically-extracted structure,
parameters trained on real coupling history, verdicts recorded
kept/slipped in the ledger — such that the CBN's predictions are scored
against observable outcomes.

Not a Bayesian network generator service (the 2025 framing). Not AGI,
not machine feelings. The first machine that learns from experience by
**compiling** it into circuits that run at fast-thinking speed — instead
of accumulating interpreted scripts that must be re-parsed every session.

## The claim this rests on

From the steward (2026-01-02): *without the capacity to build these
circuits, AI has no formal mechanism to learn from experience in a way
that compiles to a binary, instead of being an interpreted script.*

The human stack compiles: experience → consolidation → weights →
pre-deliberative verdicts (the "itty bitty shitty committee" — trained
CBN-analogs emitting truth/goodness/beauty indications at fast-thinking
speed, bound to sense and stake). The AI stack only interprets:
AGENTS.md, skills, memory files, conversation residue — source code
re-parsed every session, drifting, poisonable, correctible only through
a correctible steward.

Semiurgics supplies the basis for what the compiled circuits evaluate:
the transcendentals as modes of harmony — **truth** (harmony of
representation), **goodness** (harmony of telos), **beauty** (the
attractor to truth and goodness — possibly what "feels right" is).

## The pipeline

```
frame/domain description
  → semiurgic digestion        (extract implicits, priors, causal roles)
  → CBN skeleton               (nodes, directed edges, seeded CPTs)
  → coupling training          (observe → predict → verify → update)
  → verdicts                   (predictions, surprises, confidence)
  → ledger                     (kept / slipped — the fitness function)
  → narrative residue          (side effect: the identity surface)
```

Upstream horizon (not this milestone): constellations of circuits in
conversation producing emergent personas; the storytelling layer as the
serialization format for the self — a side effect of evaluative circuits,
not the goal.

## Division of labor

- **Semiurgics** — frame extraction: the five-step method produces
  exactly the artifacts a CBN needs (causal roles → edges, presuppositions
  → priors, entities → nodes, domain-bleed map → what must not be
  inherited unexamined).
- **Wyrdken** — the compiler and the organ: construct the CBN from the
  extraction, train parameters through coupling, emit verdicts.
- **Ledger / hearthstone** — the selection signal: kept/slipped decides
  what consolidates vs. stays episodic.
- **Steward** — supplies telos, stake, and the TGB audit; the
  introspective instrument.
- **Agent (Devin)** — supplies textual-structure inference: what's
  implicit in phrasing, what a frame smuggles in. The structural
  instrument.

The two instruments converge on the same frame; disagreement is the
correction signal. Semiurgic digestion is intersubjective verification —
implicits proposed by text, audited by felt sense.

## First milestone scoping

- **Structure**: seeded, not learned. Semiurgic extraction (steward +
  agent converged) produces the skeleton; causal-direction learning is
  deferred — it mirrors biology, where the genome seeds circuit shape
  and experience tunes the gains.
- **Parameters**: trained. CPTs updated from prediction-verification
  cycles against real observables — Bayesian updating, kept/slipped as
  the record.
- **Domain**: recommended — cogex ecosystem health (inbox/queue/cycle/
  question states per repo; outcomes observable daily in `.agent/`
  files and git history; verdicts matter to the steward). Alternatives:
  hearthstone life data (denser, more private), synthetic toy (proves
  mechanics, teaches nothing true — not recommended as first).

## Relationship to prior work

- `idea.md` — the 2025 originating concept; its "Embodiment Imperative"
  (action coupling, consequence tracking, accountability circuits)
  survives as coupling + audit; its BN-generator framing is superseded
  by this goal.
- `post-mortem.md` — its insights are load-bearing here: real-world
  coupling is the training signal; the BN is the communication/alignment
  layer, not the truth of decisions; intuition is earned, not asserted.
- `corrigibility-and-embodiment.md` — the note_25 import; the affect
  channel is now specified as *evaluative circuits seeded by the
  transcendentals*, with the steward supplying telos/stake.
- veraltheim `note_25` + `CorrigibilityGripAndPromotion` — provenance
  for the framing; the wavefront rule applies: this goal enters at the
  leading edge and earns permanence through the ledger.

## Decisions taken (2026-01-02)

- **Domain**: cogex ecosystem health — confirmed.
- **Structure**: seeded via semiurgic extraction; parameters trained —
  confirmed. First skeleton: 4 evidence nodes (`mail_load`,
  `blocked_load`, `cycle_lag`, `activity`) → target `backlog_trend`
  (shrinking/stable/growing over ~24h of actionable mail).
- **Parameter updates**: online Dirichlet — each scored prediction
  increments the CPT row for its evidence config toward the observed
  outcome.
- **Verdicts surface**: `data/predictions.jsonl` (append-only ledger:
  predictions + resolutions). Surfacing to hearthkeeper board reports
  is a later promotion, earned by kept/slipped record.
- **Toolchain**: npm (package-lock canonical; pnpm-lock is vestigial).
  `.tool-versions` corrected to installed nodejs 22.14.0.
- **Form**: library + CLI (`src/cli.ts`: observe / evidence / predict /
  score / status). Service-ification deferred until the loop proves out.

## Open questions

1. Evidence thresholds (band cuts) are seeded guesses — revisit after
   the first month of observations accumulates.
2. Should observations also emit cogex-store datoms (hearthstone
   `cogex.jsonl`) so other tools can query ecosystem state?
3. Does the CBN stay a standalone service, or become a library the
   exoskeleton embeds? (Currently: library + CLI; revisit after the
   loop has a kept/slipped record.)
