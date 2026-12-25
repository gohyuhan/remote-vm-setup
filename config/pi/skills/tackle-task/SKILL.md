---
name: tackle-task
description: Take the next task off the tracker and run it to production quality until it earns an LGTM.
disable-model-invocation: true
---

# tackle-task

Honor Pi's active repository, command, network, delegation, worktree, and commit policies.

Pull the next task from the repository's documented tracker and run it to production quality. Do not infer a task from an external issue system unless the repository explicitly uses it.
`lgtm` owns the loop and decides when the work is done.

## 0. The instruction files govern every step (HARD)

Before step 1, read every instruction file that applies to this task:

1. The global `~/.pi/agent/AGENTS.md`, and every file it imports.
2. The repository's `AGENTS.md`, `AGENTS.override.md`, and `.pi/AGENTS.md`, if one exists.
3. Any `AGENTS.md` that Pi loads from a parent directory.

When two files disagree, the file closer to the repository wins over the global file, and `AGENTS.override.md` replaces the `AGENTS.md` in the same directory. Follow every rule in those files, strictly, at every step of this skill and of every skill it invokes. No rule is skipped, bent, or traded for speed. No step of this skill and no skill it invokes overrides a rule: where one seems to, the rule wins.

Before you call any step done, check the work against each rule that applies to it. A rule not met means the step is not done: go back and meet it before you report anything to the owner.

**Done when:** you have read each file above and can name the rules that apply to this task.

## 1. Name the task

Read the project's task tracker and state the next task in one line: what it
does, and who triggers it. When the tracker names no clear next task, ask which
one.

**Done when:** the owner has seen the task named and agreed it is the one.

## 2. Clear the fog before any code

Answer all four, from the task text and the code it touches:

- What is the observable behavior, as a before → after with real values?
- Which existing modules does it touch, and what do they already guarantee?
- Which forks does it open, and which option wins, and why over the others?
- What does each person see and do, screen by screen: what they look at first, what they press next, what tells them it worked, and the screen for each state (empty, not set up, working, failed, no permission, very many), on a wide screen and a phone? Design the screen first and the system to fit it. A task nobody sees says so.

An answer that stays fuzzy is a stop, not a warning. Clear it before any code:

| What is fuzzy | What clears it |
| --- | --- |
| The plan, the decision, the assumption under it | State the assumption and the check that would prove it wrong. If the check is not runnable here, ask the owner. |
| The terms, the entities, what a word means here | Write the one-line definition of each term, taken from the code that already uses it. Conflicting uses go to the owner. |
| The screen, the layout, the words, the journey | `/skill:ui-ux-pro-max`, then `/skill:ux-copy` for the words. Draw a new screen and show it to the owner before any code. |
| The seam, the interface, where a module boundary sits | Name the boundary and what crosses it, in both directions. If moving it later means touching every call site, ask the owner first. |
| The shape of the whole codebase around this task | Out of scope for one task. Say so and ask the owner whether to widen it. |

**Done when:** every question above has an answer with a concrete example
behind it, and every genuine fork is resolved with the owner.

## 3. Run the work under LGTM rules

Invoke `/skill:lgtm` to govern the work. `lgtm` owns the loop and the verdict.
Each round runs correctness first, then `/skill:code-simplicity`,
`/skill:optimize-code`, `/skill:docs-writer`, `/skill:unit-tester`, then the
audit. A verdict short of LGTM sends the change back for another round, scoped
to what that round changed.

Do the implementation yourself, in this session, unless the owner names a
delegation tool to use. See §16 of `~/.pi/agent/AGENTS.md`.

**Done when:** a round closes on a genuine LGTM, with the gates green and their
real numbers reported, and every screen the task changed was looked at in the
running app, in each state, on a wide screen and a phone.
