---
name: sokoban-stage-review
description: Review AI-generated Sokoban stage candidates for structural validity, solver reachability, constraint fit, difficulty fit, and gameplay quality. Use when evaluating candidate manifests, deciding approve/reject/regenerate, or running a subagent-based review loop for newly generated worlds and stages.
---

# Sokoban Stage Review

Use this skill after AI has produced a candidate manifest for a constraint family.

The purpose is not only to ask "is the map legal?" but also "does this puzzle actually express the intended constraint and deserve promotion?"

## Review Flow

1. Read the candidate manifest in `data/pipeline/candidates/`.
2. Read the corresponding constraint intent from:
   - `docs/puzzle-constraint-framework.md`
   - `docs/puzzle-generation-spec.md`
   - `docs/letslogic-research-notes.md`
3. Run the deterministic checker:
   - `node .codex/skills/sokoban-stage-review/scripts/review_candidates.mjs <candidate-manifest>`
4. Inspect the generated JSON report.
5. Perform AI gameplay review on each candidate.
6. Mark each candidate as one of:
   - `approve`
   - `reject`
   - `regenerate`

## Deterministic Checks

The script verifies:

- supported tile tokens only
- exactly one player
- equal yarn and goal counts
- stage parses under current engine rules
- solver can find at least one solution
- reported solution length
- duplicate layout signals can be compared across sibling candidates

This is necessary but not sufficient. A solvable stage can still be bad.

## AI Gameplay Review

For each candidate, judge the following:

- `constraintFit`
  - Does the puzzle clearly express the intended constraint family?
- `coreQuestionClarity`
  - Can a player feel the intended question within the first few moves?
- `difficultyFit`
  - Does the puzzle belong in the requested difficulty band?
- `novelty`
  - Is it meaningfully different from siblings in the same candidate set?
- `deadlockNoise`
  - Is the puzzle interesting, or just packed with cheap failure states?
- `teachingValue`
  - If used in a world, does it teach or reinforce the right lesson?
- `antiCheese`
  - Does the puzzle have an obviously simpler unintended route than the intended one?
- `difficultyEvidence`
  - Do solution length, push count, branching pressure, or solver effort support the claimed difficulty?

Reject or regenerate when the answer to any of these is weak.

## Review States

Track candidates as explicit gates:

1. `generated`
2. `legality-pass`
3. `solver-pass`
4. `quality-review`
5. `difficulty-placement`
6. final verdict:
   - `approved`
   - `rejected`
   - `regenerate`

Do not skip from `generated` straight to approval.

## Regenerate Rules

Use `regenerate` instead of `reject` when the puzzle idea is close but needs a stricter rewrite.

Typical regenerate cases:

- valid and solvable, but the intended constraint is weak
- valid and solvable, but difficulty is clearly off-band
- one promising idea appears repeatedly with minor variations
- the puzzle teaches the wrong lesson for its world position
- the puzzle is good in structure but has an obvious cheese route that suggests a guided rewrite

Use `reject` when:

- the puzzle is invalid or unsolved
- the puzzle is dominated by deadlock traps without insight
- the puzzle is too derivative to justify iteration
- the puzzle's best available solution does not express the intended insight

## Subagent Review Pattern

When the user asks for subagent validation, use this two-pass structure:

1. Local pass
   - run deterministic checker
   - summarize candidate intent and visible risks
2. Independent subagent pass
   - send only the candidate manifest, intended constraint, and requested difficulty
   - do not send your conclusions first
   - ask the subagent to classify each candidate as `approve`, `reject`, or `regenerate` with reasons
3. Reconcile
   - if both passes reject or regenerate, do not promote
   - if both approve, promote tentatively
   - if they disagree, keep the stricter verdict unless there is a concrete reason not to

Use an `explorer` subagent for read-only review.

## Output Format

Write a review report to `data/pipeline/reviews/` with:

- candidate manifest path
- constraint family
- difficulty
- deterministic results per stage
- duplicate or near-duplicate observations
- anti-cheese observations
- difficulty evidence
- AI verdict per stage
- overall set verdict
- regeneration notes

## Prompt Template For Review

Use this shape when asking an AI reviewer or subagent to judge a candidate set:

```text
Review this Sokoban candidate set.

Constraint family: <family>
Target difficulty: <difficulty>
World learning goal: <goal>

For each candidate:
1. Judge whether it clearly expresses the target constraint.
2. Judge whether its difficulty matches the requested band.
3. Judge whether it seems interesting rather than merely fragile.
4. Classify it as approve, reject, or regenerate.
5. Give one short regeneration instruction if not approved.

Be strict about weak constraint identity and repetitive layouts.
```
