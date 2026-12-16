---
name: fix-end-to-end
description: >-
  Fix a bug, a failing test or a review finding at its root cause, end to end.
  Trace the failure from its trigger through every layer to what the person
  sees, find every cause and every other instance of the same defect, fix the
  whole class (redesign the mechanism when the cause is in its design), then
  prove the change breaks nothing else: no regression, no new issue, no harm to
  unrelated mechanisms. Use for any fix: "fix this", "fix end to end", a bug
  report, a crash, a failing check, a review comment, or "/fix-end-to-end".
  Language- and framework-agnostic.
---

# fix-end-to-end

A report names a symptom. The fix removes the cause, everywhere the cause lives, and leaves every other behaviour as it was.

The project's own rules (`AGENTS.md`, `CLAUDE.md`, contributing docs) win wherever they are stricter than this skill. Read them first.

## Core rules

1. **No code before the trace.** Do not edit a line until steps 1 to 4 are written down.
2. **Fix the cause, not the block.** A fix inside the reported function is right only when the trace proves the cause is there. Most causes sit upstream: a wrong model, a missing state, a shared function every caller trusts.
3. **Fix the whole class.** The reported line is one instance. Find every instance of the same defect in the whole codebase and fix each one in this pass.
4. **Nothing else changes.** Every behaviour the fix does not mean to change stays the same, and you prove it.
5. **Evidence, not belief.** Every claim cites `file:line`, a test, a probe's output or the vendor's official docs. Banned: "should be fine", "probably", "I think", "looks unrelated".

## Step 1: State the failure exactly

- Read the raw report: the full error, log, stack trace or comment. Do not work from a summary.
- Write the symptom as input → wrong result → expected result, with real values. Example: "`parse("a:b@c.com:pw")` returns `"[MASKED]:pw"`; expected `"[MASKED]"`".
- Reproduce it before you change anything: a failing test, or a probe that prints the wrong result. A failure you cannot reproduce is not understood yet; keep reading until you can.

## Step 2: Trace it end to end

- Follow the flow from its **trigger** (a request, an event, a timer, a user action, a retry, a restart) through **every layer** (entry point, validation, business logic, storage, queues, external calls, rendering) to **what each person sees**.
- Write the trace as a list of hops, each with `file:line` and the data it passes. Mark where the data first becomes wrong.
- List **every cause** that can produce the symptom, not just the first one you find. For each, say whether it is reachable, with proof.
- Find the wrong layer. Prove each layer that feeds the failing point. When unsure, run one experiment whose outcomes point at different layers.
- Name the defect in the model: what the design does wrong ("replace is ordered by row time, but the rule is about ask time"), not only which line is wrong. Keep asking "why does this line get this input?" until you reach a design decision.

## Step 3: Map the blast radius before you design

Write down everything the fix could touch:

- **Callers and consumers**: every caller of each function you may change, and every reader and writer of each piece of state (database rows, files, caches, config, messages, API responses).
- **Contracts**: public APIs, wire formats, stored data shapes, CLI output, events other systems consume.
- **Other paths into the same code**: retries, background jobs, recovery and cleanup passes, migrations, tests, scripts, other platforms or builds.
- **Time and concurrency**: two actors at once, a crash between two writes, a redelivered event, a restart mid-flow, a slow dependency.

Then write a **state table**: one row per input or condition, with its outcome today, its outcome after the fix, and the test that will prove it.

## Step 4: Find the whole class

- Describe the defect as a pattern ("an assert that discards the success value", "a value kept before it is masked", "a check that runs after the side effect").
- Search the whole codebase for the **pattern itself**, not only the callers of one function: grep, AST search, type search.
- List each hit with its verdict (same defect / not the same, and why) and its fix.
- Where a tool can hold the line (a type, a lint, a check script, a test), plan to add it, so a new instance fails the build.

## Step 5: Choose the fix

Take the first option that removes every cause from step 2:

1. **Delete the cause**: remove the wrong state, branch or copy.
2. **Fix it once where every path goes through**: the shared function, type or boundary, never one guard per caller.
3. **Redesign the mechanism** when the cause is in its design, when it needs a special case its siblings lack, or when this is the second defect found in the same mechanism. Redesign end to end; do not patch it again.

Rejected as fixes unless the trace proves the cause is transient: a retry, a sleep, a longer timeout, a catch-and-ignore, a special case for the reported input, a feature flag, a fallback that hides the error.

The fix must not make the normal path slower, costlier or more complex to cover a rare case. A rare case pays its own cost on its own path.

Before you write code, check the design against the step 3 map: for each caller, consumer and contract, say what it sees after the change.

## Step 6: Implement

- Write or keep the failing test from step 1 first.
- Make the change. Update every caller, consumer, doc, comment and stored-data migration the change affects, in the same pass.
- Add a test for every row of the state table, asserting exact values, never a wildcard that passes when the value is wrong.
- Add the check from step 4 that fails a new instance of the class.
- Touch nothing outside the fix's scope. Do not mix in unrelated refactors.

## Step 7: Prove nothing else broke

- The repro from step 1 now passes.
- **Mutation check**: undo the fix (or break the guarantee on purpose); the new tests fail. Restore it.
- Run the tests of every caller and consumer from step 3, and the full suites of every module the change touches. Read the real numbers.
- Re-walk the state table on the final code: every row matches, with its proof.
- Re-run the class search from step 4: zero instances left.
- Read the whole diff line by line. Every changed line traces to a cause, a class instance or a consumer update. Remove anything else.
- Check what the change leaves behind: dead code, unused parameters, stale comments, outdated docs. Remove them.
- Check cost: no new query in a loop, no extra round trip, no added work on the common path.

A surprising test result means your understanding is wrong. Go back to step 2. Do not rerun the test hoping for a different result.

## Report

1. **Symptom**: input → wrong result → expected result.
2. **Root cause**: the wrong layer and the model defect, with `file:line`.
3. **Trace**: the hops from trigger to result.
4. **Class**: every instance found and fixed, and the check that guards it.
5. **Fix**: the design and why it removes each cause.
6. **Blast radius**: each caller, consumer and contract checked, and what it sees now, with proof.
7. **Proof**: each test and check run, with real counts; the mutation check result; anything not run, and why.
8. **Open risks**: none, or each one with its trigger and what would fix it.

## Done when

- The failure is reproduced, then fixed, with a test that fails without the fix.
- Every cause in the trace is removed, and the class search finds no instance left.
- Every caller, consumer and contract in the blast-radius map is checked, with evidence.
- Every state-table row has a passing test or a `file:line` proof.
- The diff holds only the fix, its class, its consumers and its docs.
