---
name: record-work
description: Record completed work in the TS2I docs — CHANGELOG entry with traps, STATE.md rolling update, roadmap tick, and PROJECT-MAP / CONTENT-MODEL / DESIGN-SYSTEM updates when something new exists. Use at the end of ANY session that changed code, config, content or infrastructure, and whenever the user says "document this", "record this" or "update the docs".
---

# Record work

**Every change is documented, in the same commit as the change.** This skill routes each piece of
prose to exactly one file, so the docs stay a map instead of a pile.

## Step 0 — Look, don't remember
```bash
git status --short && git diff --stat && git log --oneline -5
```
Nothing changed → stop. No entries for work that was only discussed or abandoned.

## Step 1 — Route the prose
| You have | It goes to | Never |
|---|---|---|
| The write-up: what changed, why, every trap | `docs/CHANGELOG.md`, new entry at the top | not also in STATE |
| One headline + what is still **owed** | `docs/STATE.md` | not the write-up |
| A new file / module / route / section type / skill | `docs/PROJECT-MAP.md` | — |
| A new section shape, settings key, Project field | `docs/CONTENT-MODEL.md` | — |
| A new token, layout device, motion rule | `docs/DESIGN-SYSTEM.md` | — |
| A new convention | `docs/RULES.md` (and `CLAUDE.md` only if it is a top trap) | — |
| A decision with a rejected alternative | `docs/DECISIONS.md` (next `D<n>`) | — |
| Ops/production behaviour | `docs/LOCAL-STACK.md` / `docs/DEPLOYMENT.md` | — |
| A roadmap item done | tick it in `docs/IMPROVEMENT_ROADMAP.md` | — |
| A new hardening idea | new `R<n>` in the roadmap | not in STATE |

## Step 2 — CHANGELOG entry (top of the entries)
```markdown
## YYYY-MM-DD — <short title>            (lead with R<n> if it came from the roadmap)
**What**: one or two sentences — what changed and why.
**Files**: the files that matter.
**Traps**: what will bite the next person. Omit only if there genuinely are none.
```
The Traps line is the most valuable part: ordering dependencies, things that look broken but are
intentional, library footguns, steps that silently no-op.

## Step 3 — STATE.md stays small
Update **Last updated** + the status line. One headline per change under *In flight / recent*, keep
~10 (roll the oldest out; keep a one-liner under *Owed* only if something is still owed). Remove
finished owed items. Budget: **≤ 8 KB** (the Stop hook checks).

## Step 4 — Client content
If the change introduced or replaced placeholder content (photos, contact data, réalisations, specs),
update the *Owed — client content to validate* list in STATE.md.

## Step 5 — Check
```bash
node .claude/tools/doc-check.mjs
```
Budgets: `CLAUDE.md` ≤ 9 KB, `docs/STATE.md` ≤ 8 KB, `docs/PROJECT-MAP.md` ≤ 12 KB. Over budget means a
write-up landed where a headline belonged — move it to the changelog. Docs and code go in the same
commit; commit only when the user asks.

## Don't
Create new top-level docs (everything has a home above — a genuinely new one needs a line in
PROJECT-MAP's index); restate one doc in another (link instead); "fix" a doc that contradicts the code
without checking which is wrong — note the drift in the changelog entry.
