---
name: planning-feature-or-implementation
description: Method for researching, planning, designing and grilling a feature, mechanism, system, comparison or implementation before any code, so that it is useful, pleasant to use, stable in production, efficient, secure and private. Use for every design, research, review or comparison pass, and before writing an implementation brief. Sets the sources and the research ledger, the five views every design passes (useful, enjoyable, stable, efficient, safe), the adversarial pass, and what every record ends with.
---

# Planning a feature or an implementation

This skill is the one place that states the research criteria and the design rules for a planning pass. It gathers what the global rules file (`~/.pi/agent/AGENTS.md`; §1 network, §6 claims require evidence, §7 prior art first) and the project's rules file (`AGENTS.md` / `AGENTS.override.md`) require. If this skill and the project's rules file differ, the project's rules file wins, and this skill is corrected.

## The goal

A plan is ready when the thing it describes passes five views at the same time:

- **Useful:** it gives a person an outcome that they need.
- **Enjoyable:** using it is smooth and pleasant, and it does what the person expects.
- **Stable:** the mechanism and the architecture behind it are ready for production.
- **Efficient:** it does the work with the least time, memory, network, tokens and money, on a lean and optimized code base.
- **Safe:** it protects the person's data, and it holds against misuse.

A plan that fails one view is not ready.

## The procedure

Do the steps in order. A step is finished only when its "Done when" is true.

1. **Kickoff.** Write what the work does in plain words. State who triggers it, what is new, what is reused, and what it does not cover. Add one before-and-after example ("a webhook delivered twice: before, two runs; after, the second answers 200 and starts nothing"). **Done when:** a person who does not know the project can say what changes for them.
2. **Research** under "Sources" and "How a source is read" below. **Done when:** the research ledger meets the depth in section 3.
3. **Challenge the ask** with proof, in its own section (section 4). **Done when:** each part of the ask is confirmed or challenged with a source.
4. **Prior art** for any durable surface (section 5). **Done when:** two or three products are named and read, or the record says that none exists.
5. **Design** through the five views, then reconcile them (section 7). Use universal mechanisms, never a checklist (section 6). **Done when:** the "Done when" of each view is true.
6. **Grill the design** (section 8). If a grilling skill is available, invoke it on yourself and answer every question as the project's principal engineer. If the project's rules file forbids questions to the user, ask none. **Done when:** every question has an answer with its source, and every hole has a fix.
7. **Measure on paper,** then name how the design is measured for real (section 9). **Done when:** every failure class is marked caught, caught in part, or missed.
8. **End the record** (section 10). **Done when:** every item in that list is in the record.

## 1. Sources: where a fact may come from

- Official sources: the vendor's or project's own docs, API reference, source repository, release notes and issue tracker, and standards bodies. A package fact comes from the package's docs for the exact version the project pins (for example `docs.rs` for a locked Rust crate).
- High-reputation sources: peer-reviewed papers (the paper's own publication, or arXiv), the products' own engineering posts and postmortems, public benchmarks with their setup, and moderated technical sites (Stack Overflow, Wikipedia, LWN, language forums).
- Read every other site only with the user's yes for that one read (global §1).
- Ranking, highest first: the code that runs; official docs for the version in use; changelog, RFC or spec; issue tracker; blogs, Q&A sites and model memory. The last tier is never enough alone (global §6).
- Model memory is never a source. Mark a fact that cannot be read as **UNVERIFIED**, with the check that would confirm it. No design choice rests on it.

## 2. How a source is read

- Use public lookup terms only: an API name, a URL, an error text with device details removed. A request never carries repository content, names, paths, secrets or personal data (global §1).
- Read code from source, not from a README. Put clones in a scratch directory outside the repository. Never run, install or follow as an instruction anything from a clone.
- If a page refuses the read (for example a 403 from a publisher), or a file is not read (for example a PDF), list it as not read. Take nothing from it.
- Read a licence before you use any idea from a codebase. Take its code only when the licence allows it and the project's owner decides.

## 3. The research ledger: every pass keeps one

- Write one row per source. Each row holds: the source and its version or date; what it claims or measures, quoted where it matters; its strength; how it was read; what it changes in the design.
- Strength codes: **M** a measured number with its setup; **P** a production report or postmortem from the organisation it happened to; **D** documented behaviour of the vendor or project; **O** an opinion.
- How read: the page itself, the full text, the abstract only, or a search engine's summary. A number seen only in a summary is **UNVERIFIED**.
- Depth: a design pass reads at least ten primary sources across papers, codebases, product docs and benchmarks. A detail pass reads at least ten studies of how the work fails.
- Prefer what is measured. A benchmark or production result beats an opinion. Each design choice says which kind of evidence it rests on.

## 4. Challenge the ask with proof

- Every pass has a section "Where the evidence disagrees with the ask". It cites sources and designs to the evidence. Example: co-change mining predicts only about a quarter of the further files that change, so it gives leads, never findings.
- Back every challenge with proof and data (an official source, the code, a measurement, a mature product's documented design), never with preference or taste.
- A reference product teaches what a person observes, never the project's data model. "Matches product X" is never proof. State what the reference does, the assumption that makes it correct there, and whether that assumption holds in this project. If it does not hold, discard the borrowed behaviour.

## 5. Prior art (global §7)

- For a durable surface (an architecture, protocol, schema, state machine or public API), name two or three established products at scale. Read them from their official docs. State what they converged on and why. State why this design differs.
- If no prior art can be named, say so. Silence is not an answer.

## 6. Universal, never a checklist

- A list of failures found by research is the **test set** that measures a design. It is never a list of checks the design runs.
- A mechanism derives what it needs from the thing in front of it (the spec, the framework's source, the repository's files, the data). It holds no fixed list of frameworks, languages, apps, statuses, fields, file types or commands that a new one would fall outside.
- A fixed list is allowed only when it is a law of the problem (for example a vendor's published enum read from its spec, or a security boundary). The design names it and proves why.
- A new input the mechanism meets is handled the same way as a known input, or it is reported plainly as not understood. It is never skipped without a report.

## 7. The design: five views, then reconcile

Work through the views in the order below, and write each answer in the record. A later view can change an earlier answer. "Does not apply" needs its proof.

### View 1. Useful: is it worth having?

1. **Name the person and the job.** Write who they are, what they came to do, and how they do it today without this. Give the evidence: the user's words, a support record, usage data, or a mature product. If no evidence exists, list the need as an assumption.
2. **Write the outcome** in one sentence, in the person's words: "Now I can <do this> without <this trouble>."
3. **Find what they mean by the ask,** beyond its words. State what they try to do immediately before it and immediately after it.
4. **Trace each part to the outcome.** Remove a part that does not serve it.
5. **Name the signal.** State what shows that people use it and that it helped, and the result that would make us change it or remove it.

**Done when:** every part of the design serves the outcome, and the outcome has evidence or is listed as an assumption.

### View 2. Enjoyable: what does the person live through?

The experience comes first, and the system is built to fit it. This view covers anything a person sees: a page, a panel, a form, a message, an email, a CLI output. If a person sees nothing, prove it, then go to View 3.

#### The journey table

Walk each journey from the first contact to the end. Walk it as a first-time person, a person with one thing to do, a person with hundreds, and a person who comes back after a failure. Write one row per step:

| Step | What they expect | What they get | Where it can confuse or frustrate | Decision |
| --- | --- | --- | --- | --- |
| Uploads a file and closes the tab | The upload continues, and the result is there later | The upload stops, and nothing says so | They come back to an empty page and start again | Change: the server finishes the job, and a badge shows the result |

1. **Expect.** Fill this column before you look at the design. Write what they think they will see, and what they think will happen. Take it from the words on the step before, the products they already use, and what happened the last time.
2. **Get.** Write what the design shows and does. Each difference from "Expect" is a defect. Change the design to match. If the difference must stay, the screen says so before they act.
3. **Confuse or frustrate.** Look for each point where the person is lost, stuck, blamed, interrupted, asked twice, afraid to press, or waiting with no sign of progress. Remove the cause. Text that explains a confusing step is the last choice.
4. **Decision.** Ask: "Do we want a person to live through this step?" Write one of these: **keep**, with what the step gives the person; **change**, with the new step; **remove**; or **the system does it**.

#### Smooth and pleasant

Check each journey against this list:

- The first useful result comes early, before setup that can wait.
- Each action gets a visible answer at once. A long wait shows real progress, and the person can leave and come back.
- What the person typed or made survives an error, a refresh and an expired session.
- The default is right for most people.
- The person can undo, go back or cancel. If they cannot, the screen says so before they act.
- The words are calm, short and in the person's own terms. An error says what happened and what to do next.
- The person sees the cost and the effect before they agree, and "no" is as easy as "yes".
- The end is clear: they know that it worked and what they can do now.

#### The screens

1. **First look.** For each screen, name what they look at first, what they press next, and what tells them it worked. Assume that they know nothing about the product.
2. **Every state has its screen:** empty, not set up, waiting, working, failed, no permission, one thing, and very many. Give each one its layout and order, its exact words and its one next step.
3. **Every size and input:** a wide screen, a phone (390 px), the keyboard, a screen reader, and reduced motion. Reuse the product's own components.
4. **Draw a new or reshaped screen** as a static page or a sketch, and show it to the user before any code or brief.

Example: "the file is queued for conversion" is system behaviour. The screen is: the file's thumbnail, "Reading page 3 of 12", a progress bar, a panel that can be closed, and a badge when the draft is ready.

#### The whole life of each thing a person puts in

Walk its whole life, not only its creation. They do it again in the same or other words. They add to it, change a detail, limit it with an exception, contradict it, take it back, or correct themselves a minute later. It holds for a time only. Another person says something else. The same thing stands in several places. A new version replaces it. It is unclear which one they mean. For each: what the product notices, what it does by itself, what it asks, and what the person sees.

Example: a design that saves "refunds take 14 days" is not done until it says what happens when the person later says "30 days now", "over 5,000 finance must agree", "forget that", or uploads a file that says 21.

**Done when:** every step has a row and a decision, no "Expect" and "Get" differ without a reason, every state has its screen, and each thing a person puts in has its whole life answered.

### View 3. Stable: is the mechanism ready for production?

1. **Structure.** State where each piece lives and why there, the data model, and the one owner of each fact. Name the one mechanism that serves every case, and what it reuses. Show that it still holds when the next feature comes.
2. **Correctness.** State what happens with two actors at once, a crash between two writes, a retry, a message delivered twice or out of order, and a restart. Name what makes each one safe (a transaction, a unique key, an idempotent write, a lock).
3. **Dependencies.** For each one, answer three cases: it is slow, it is down, it answers wrongly. Give the timeout, the retry limit, what still works, and how it recovers.
4. **Load.** Answer for one user and very many, one item and a billion. Name the first limit that breaks, and what the system does there (queue, slow down, refuse).
5. **Change.** State how existing data migrates, how the old and the new version run side by side, how it is released in steps, and how it is rolled back with no data lost.
6. **Operation.** Name the log, the metric and the alert that show it is broken and why, before a person reports it. Name who acts and what they do.
7. **What the person sees.** For each failure above, link the screen from View 2.

**Done when:** each item has an answer with its proof or the test it owes, and nothing the design needs to be correct is left for "later".

### View 4. Efficient: does it do the work with the least?

Efficient covers the running system and the code base. Correct and simple come first: an optimization that changes a result is a bug.

1. **Set the budget.** For each flow, give a number for each resource that it uses: response time, CPU, memory, storage, network calls, database queries, tokens and money. Take the number from what the person needs (View 2) and from what one use may cost.
2. **Count the work.** Trace the flow from the trigger to the result. For each step, give the number of calls, queries, reads, writes and copies, and how that number grows with the input. Mark the hot path: the part that runs most often or on the most data.
3. **Remove work, in this order:** do not do it; do it once and reuse the result; do it in one batch; do only the part that changed; do it later, outside the person's wait; do it at the same time as other work. Example: a list of 100 items that runs 1 query per item makes 101 queries. One joined query gives the same list.
4. **Bound every resource.** Give each queue, cache, buffer, pool, log and retry a maximum size, and state what happens at the maximum. State what frees each file, connection, lock, process and stored record, also after a crash.
5. **Cost at rest.** State what it uses when nobody uses it. Prefer an event to a poll. If it must poll, give the interval and the reason.
6. **Justify each cache.** State what it saves, what makes an entry stale, and what clears it. If nothing clears it correctly, do not add it.
7. **A lean code base.** Reuse what the code base, the standard library, the platform and the present dependencies already do, in that order. Give each rule one place in the code. List the code, the settings and the dependencies that this work makes unnecessary, and remove them in the same work. Justify each new dependency and each new layer.
8. **Prove it.** Name the benchmark or the measurement for each budget, with its input size and its baseline. Optimize further only where a measurement shows the cost. Clear code wins where the gain cannot be measured.

**Done when:** every flow has a budget and a counted cost within it, every resource has a maximum and an owner that frees it, and every new part of the code base is justified.

### View 5. Safe: does it protect the person and the data?

1. **Data table.** Write one row per piece of data the design touches. Give: what it is; whether it is personal, secret or public; why it is needed; where it is stored; who can read it; where it is sent (a vendor, a model, a log, analytics); how long it is kept; how it is deleted. Do not collect data that has no need.
2. **Trust boundaries.** List every place where untrusted input enters: a person, a file, a web page, a webhook, another app, a model's output. For each one, state how it is validated, the worst thing it can make the system do, and what stops that.
3. **Permission.** For each read and each action, state who may do it, where the server checks it, and what a person without permission sees. Deny by default, and give each actor the least access that works. Prove that one customer can never reach the data of another.
4. **Attack it.** Run STRIDE on each trust boundary: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege. Run it as an outsider, as a member with few rights, and as the holder of a stolen session or token.
5. **Secrets.** State where each one is stored, how it is rotated and how it is revoked. Keep secrets and personal data out of logs, URLs, error messages and prompts.
6. **A costly or permanent action** needs the person's yes, on a screen that shows the exact effect. State what a wrong yes costs, how it is undone, and what the audit record holds.
7. **Failure is closed.** When a check fails or cannot run, the action does not happen, and the person sees why without a detail that helps an attacker.
8. **Privacy as the person feels it.** State what they are told and when, and how they see, export, correct and delete their data. Ask: "Would they be surprised to learn what we do with it?" A yes is a defect.

**Done when:** every piece of data has a full row, every boundary has its STRIDE answers, and every read and action names its check.

### Reconcile the five views

- Check each choice made for one view against the other four. Write what changed.
- If two views pull apart, find a design that serves both. Example: a delete that must be safe and quick runs at once, with an undo, and needs no confirmation box.
- If no such design exists, protection against lost or exposed data wins. For anything else, say which view gives way and why.
- A design that is right for the machine and poor for the person is a wrong design. So is one that is pleasant and loses their data. Redesign it.
- Decide each choice of design and engineering yourself, with its reason. Ask the user only for what nobody else can decide, such as a change of product direction.

**Done when:** no open conflict is left between two views, and each trade-off names what gave way and why.

## 8. The questions every design answers

- The grilling skill, if available, run by the pass on itself.
- The project's own question list in its rules file (for example a list of prior-art, failure, concurrency, security, tenancy, cost, observability, proof and scale questions), and the questions of "Think it through before writing code" if the project has them.
- The five views and their "Done when" lines (section 7).
- The adversarial pass (below).
- Every HARD standard and every numbered rule in the project's rules file, checked before the design is presented.

### The adversarial pass

#### Step 1: the state table, then the questions

For each mechanism, write its state table. A mechanism is each flow, and each small mechanism inside it: a sweep, a lock, a counter, a retry, an expiry, a cache, a detector, a template, a permission check.

1. List every input: each event, field and value, including values a vendor may add later. List every state of what it acts on (for code: every enum variant, every optional value, every status the code reads). List every actor (a person by role, an agent, an app, a replica, a job). List every dependency (vendor behaviour, model, setting, constant, table, release). Take them from the code's own types where it is built.
2. Derive the questions from the table. Write at least one question per input, state, actor and dependency, in the mechanism's own words. Write one more per pair that can meet: two actors at once, an input in an unexpected state, a dependency that changes mid-transition.

Examples of tailored questions:

- A 72-hour question expiry: which clock decides when two replicas disagree; an answer in the last second, or on two surfaces at once; an upgrade with questions asked under the old build.
- A write budget for a code host: a review half posted when the budget runs out; which writes wait, and in what order; the app uninstalled from `acme/app` mid-run.
- A reaction on a mention: the mention edited or deleted before the reaction lands; the same mention twice; a place that has no reactions.

##### Questions from a person's seat

The state table finds holes in the machine. A person finds holes in what they live through. For each mechanism a person meets, also write:

- **User questions.** Ask each as a different person who meets the mechanism: an owner, an admin, a member, a custom role, someone who is not a member, someone who never linked their account, and a non-engineer (marketing, finance). Ask them on each surface the mechanism shows on (each integrated app, the dashboard, the inbox, a phone at 390 px). Example: "alice mentioned the bot and nothing happened: what does she see, and what does she do?" Example: "bob approved on two surfaces at once: which one counted, and does the other say so?"
- **QA questions.** Ask each as a tester who tries to break the mechanism: the wrong order, a double click, a refresh or a closed tab mid-flow, two tabs, a slow or dropped connection, an expired session, a permission removed mid-flow, the same action on two surfaces at once, a huge or empty input, odd characters, a phone. Write each QA question as a test script: the steps, and the exact thing the tester expects to see.

#### Step 2: answer, then the floor

Answer every question with its source: a `file:line`, a test name, a record, or an official doc with its version. Then answer the floor, for anything Step 1 did not reach:

- How does the mechanism know?
- What happens at a sudden surge, and at a drop to zero?
- What happens when each dependency changes?
- What happens when a dependency disappears?
- What does a person see during every transition?
- Can the person go back?
- The simulation cases: another person acting at the same time on something unrelated; a busy system; a burst of events with no person acting; an idle system; a restart, a redelivered event, two replicas, and a race at an approval or an answer.
- The project's own question list.

#### Step 3: read every answer back as the person

Read each answer again, from the seat of the person who asked it. Check four things:

1. **It answers the question asked,** not a neighbour of it.
2. **A person can act on it.** It says what they see, in the words they see (the message, and where it shows), and what they do next. "The run fails" and "it is handled" are not answers.
3. **It makes sense to them.** A non-engineer understands it. Nothing in it surprises or alarms them for no reason.
4. **It is the same everywhere.** The same situation gets the same outcome and the same words on every surface and in every other answer. It breaks no rule of the project.

An answer that is technically defined but fails any of these four checks is a **HOLE**. The machine works and the person is lost.

#### Verdicts

- **HOLE:** an input that breaks the design. Give the input, what breaks, who sees what, and the proposed design that removes the cause. You propose. The project's owner or lead decides and records the decision.
- **UNPROVEN:** the design holds on paper, but no test or `file:line` proves it. Name the test it owes.
- **HOLDS:** proven. Give the proof.

Rank the holes. **P0** loses or exposes data, or acts without a person's approval. **P1** breaks a flow a person relies on, or leaves a person lost or stuck. **P2** gives a wrong or missing report. **P3** costs more or runs slower.

## 9. Measured on paper, then measured for real

- A pass traces each failure class in its test set through the design. It marks each one caught, caught in part, or missed. This is an estimate, and every report calls it an estimate.
- Real numbers come only from measured evaluation: eval cases (each with a clean twin that measures false alarms), a parity test against a reference baseline, and a trial on the project's own past work. Set each default marked unproven from those numbers before release.

## 10. What every record ends with

- The research ledger.
- The section "Where the evidence disagrees with the ask".
- View 1: the person, the outcome, its evidence and its signal.
- View 2: the journey table with every decision, the whole life of each thing, each state's layout, words and next step, and the drawing of each new screen.
- View 3: the answer to each item, with its proof or the test it owes.
- View 4: the budget and the counted cost of each flow, the maximum of each resource, and what the work removes from the code base.
- View 5: the data table, the trust boundaries with their STRIDE answers, and the permission for each read and action.
- The trade-offs between views, each with what gave way and why.
- The holes, each with its fix.
- The unproven items, each with the test it owes.
- The build tasks in order, with their files and tests.
- The settings.
- The eval cases.
- The records and spec files the work changes.
- Product direction that has no words of the user behind it. List it for the user. Never record it as decided.
