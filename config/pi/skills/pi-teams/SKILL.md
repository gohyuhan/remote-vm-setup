---
name: pi-teams
description: Multi-model orchestration for non-trivial work. Sol handles research, architecture planning, critique, review, and verification. Luna handles repository scouting, implementation, and reporting. Use when the user invokes /skill:pi-teams or asks to run the pi team on a multi-step task.
compatibility: Requires Pi's pi-subagents extension and configured OpenAI Codex Sol and Luna models.
disable-model-invocation: true
---

# pi-teams

This skill runs a bounded team through the `pi-subagents` extension.

Use it for work with several moving parts, a broad review surface, or an
architecture decision. Do not use it for a short lookup or a single-file edit.

The parent agent remains the orchestrator and the final decision-maker. Child
agents return evidence and work products. Child agents do not launch children.

This skill does not override repository rules, network approval, file access,
user consent, or the prohibition on worktrees. If a repository forbids
subagents, run the work inline instead.

## Model routing

Use the exact model ids below unless the user supplies configured ids in the
workflow arguments:

| Role | Model | Thinking |
| --- | --- | --- |
| Researcher | `openai-codex/gpt-5.6-sol` | `high` for standard, `xhigh` for hard, `max` for ultra |
| Architect | `openai-codex/gpt-5.6-sol` | `high` for standard, `xhigh` for hard, `max` for ultra |
| Critic | `openai-codex/gpt-5.6-sol` | `high` for standard, `xhigh` for hard, `max` for ultra |
| Reviewer | `openai-codex/gpt-5.6-sol` | `high` for standard, `xhigh` for hard, `max` for ultra |
| Scout | `openai-codex/gpt-5.6-luna` | `xhigh` for standard and hard, `max` for ultra |
| Builder | `openai-codex/gpt-5.6-luna` | `xhigh` for standard and hard, `max` for ultra |
| Verifier | `openai-codex/gpt-5.6-sol` | `high` for standard, `xhigh` for hard, `max` for ultra |
| Reporter | `openai-codex/gpt-5.6-luna` | `xhigh` for standard and hard, `max` for ultra |

Use `complexity: "standard"`, `complexity: "hard"`, or
`complexity: "ultra"`. The default is `hard`.

Example: a hard authentication change uses Sol at `xhigh` for research,
planning, critique, review, and gates, and Luna at `xhigh` for scouting,
coding, and reporting. An ultra state machine change uses `max` for both model
lanes.

Before launch, confirm that `pi-subagents` is loaded and that both exact model
ids resolve in the current Pi registry. Do not silently replace either model.

## Pipeline

1. **Scout** — Luna maps files, symbols, conventions, consumers, tests, and gates.
2. **Research** — Sol answers only questions that local evidence cannot answer.
3. **Plan** — Sol creates a machine-shaped blueprint from the gathered facts.
4. **Critique** — Sol tries to disprove the blueprint with source evidence.
5. **Build** — Luna implements blueprint units serially in the active checkout.
6. **Verify** — Sol runs gates and reviews the actual diff.
7. **Fix** — Luna fixes only proven defects. Sol re-reviews each fix.
8. **Report** — Luna records the evidence, failures, unresolved questions, and sources.

Stop before building when the blueprint or its critique remains unresolved.
Stop after planning when the user asks for a plan only.

## Cost and latency policy

Independent scouts and verification lanes run in parallel. Research questions are
batched into one Sol call per stage. Builders run serially because they share
one checkout. The workflow allows one evidence-recovery pass per stage and two
fix rounds. It reports unresolved work instead of spending unbounded tokens.

## Evidence rules

- Facts require a repository path and line range, command output, or an official URL.
- Scout reads the repository and runs read-only local checks. Scout does not use the web.
- Research uses primary documentation, specifications, or dependency source.
- A defect requires a real call trace, verbatim evidence, a reachable trigger, and a concrete consequence.
- An unknown is `unverified`, not a defect and not a reason to guess.
- Gate failures are copied exactly into the final report.
- The workflow never claims success when a gate fails, a builder fails, or a reviewer remains unresolved.

## Sibling skill alignment

The workflow adopts the strongest checks from the installed skills without
nesting their full loops. Code review uses a cold read before a warm comparison.
Implementation audit checks the model, consumers, public contracts, edge cases,
and gates. Ground truth requires a source or a controlled probe. Unit testing
requires exact behavior and failure-path checks. Simplicity and optimization
run only when the task asks for them, because nested quality loops duplicate
work and increase token cost.

## Invocation

Invoke the skill explicitly, then pass the workflow body below to
`subagent({ async: true, context: "fresh", workflowScript: ... })`. The input can be a string task or an object with these fields:

```js
{
  task: "the complete user request",
  complexity: "standard" | "hard" | "ultra",
  solModel: "openai-codex/gpt-5.6-sol",
  lunaModel: "openai-codex/gpt-5.6-luna",
  planOnly: true | false
}
```

Use `context: "fresh"` for child sessions. Use `worktree: false` and keep all
writers serial. This keeps the active checkout consistent and prevents review
agents from reading a different source tree.

```js
const input = typeof args === "string" ? { task: args } : (args ?? {});
const task = input.task;
const complexity = input.complexity ?? "hard";
const planOnly = input.planOnly === true;

if (typeof task !== "string" || task.trim() === "") {
  return { done: false, error: "pi-teams requires a non-empty task." };
}

if (!["standard", "hard", "ultra"].includes(complexity)) {
  return { done: false, error: `Unknown complexity: ${complexity}` };
}

const solModel = input.solModel ?? "openai-codex/gpt-5.6-sol";
const lunaModel = input.lunaModel ?? "openai-codex/gpt-5.6-luna";
const thinking = complexity === "ultra" ? "max" : complexity === "hard" ? "xhigh" : "high";
const lunaThinking = complexity === "standard" ? "xhigh" : thinking;

const FACTS_SCHEMA = {
  type: "object",
  required: ["findings", "notFound"],
  properties: {
    findings: {
      type: "array",
      items: {
        type: "object",
        required: ["origin", "where", "what", "quote"],
        properties: {
          origin: { type: "string", enum: ["repo", "command", "web"] },
          where: { type: "string" },
          what: { type: "string" },
          quote: { type: "string" },
          version: { type: "string" }
        }
      }
    },
    notFound: { type: "array", items: { type: "string" } }
  }
};

const BLUEPRINT_SCHEMA = {
  type: "object",
  required: ["summary", "units"],
  properties: {
    summary: { type: "string" },
    risks: { type: "array", items: { type: "string" } },
    needFacts: { type: "array", items: { type: "string" } },
    units: {
      type: "array",
      items: {
        type: "object",
        required: ["id", "goal", "files", "steps"],
        properties: {
          id: { type: "string" },
          goal: { type: "string" },
          files: { type: "array", items: { type: "string" } },
          contract: { type: "string" },
          steps: { type: "array", items: { type: "string" } },
          dontTouch: { type: "array", items: { type: "string" } },
          verify: { type: "string" }
        }
      }
    }
  }
};

const VERDICT_SCHEMA = {
  type: "object",
  required: ["kind", "reason"],
  properties: {
    kind: { type: "string", enum: ["clean", "defect", "unverified"] },
    reason: { type: "string" },
    trace: { type: "array", items: { type: "string" } },
    evidence: {
      type: "array",
      items: {
        type: "object",
        required: ["where", "quote"],
        properties: {
          where: { type: "string" },
          quote: { type: "string" }
        }
      }
    },
    trigger: { type: "string" },
    consequence: { type: "string" },
    reachedFrom: { type: "string" },
    fix: { type: "string" },
    needFacts: { type: "array", items: { type: "string" } }
  }
};

const REPORT_SCHEMA = {
  type: "object",
  required: ["done", "built", "failures", "unresolved", "openRisks"],
  properties: {
    done: { type: "boolean" },
    built: { type: "array", items: { type: "string" } },
    failures: { type: "array", items: { type: "string" } },
    unresolved: { type: "array", items: { type: "string" } },
    openRisks: { type: "array", items: { type: "string" } },
    unproven: { type: "array", items: { type: "string" } },
    sources: { type: "array", items: { type: "string" } }
  }
};

function lane(model, level) {
  const suffix = `:${level}`;
  const resolvedModel = model.endsWith(suffix) ? model : `${model}${suffix}`;
  return { model: resolvedModel, thinking: level, context: "fresh", worktree: false };
}

function job(agent, laneConfig, taskText, schema) {
  const result = {
    agent,
    task: taskText,
    model: laneConfig.model,
    thinking: laneConfig.thinking,
    context: laneConfig.context,
    worktree: laneConfig.worktree
  };
  if (schema) result.outputSchema = schema;
  return result;
}

function parseText(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function valueOf(result) {
  if (result && result.structuredOutput !== undefined) return result.structuredOutput;
  if (result && result.output !== undefined) {
    return typeof result.output === "string" ? parseText(result.output) : result.output;
  }
  if (result && typeof result.finalOutput === "string") return parseText(result.finalOutput);
  return { raw: JSON.stringify(result) };
}

function textOf(result) {
  if (result && typeof result.finalOutput === "string") return result.finalOutput;
  if (result && typeof result.output === "string") return result.output;
  const value = valueOf(result);
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

function uniqueStrings(values) {
  return [...new Set(values.filter((value) => typeof value === "string" && value.trim() !== ""))];
}

function notFoundOf(packets) {
  return uniqueStrings(packets.flatMap((packet) => Array.isArray(packet?.notFound) ? packet.notFound : []));
}

function researchJob(questions, tag) {
  return job(
    "researcher",
    lane(solModel, thinking),
    `Task: ${task}

Answer each question below in one evidence packet:
${questions.map((question, index) => `${index + 1}. ${question}`).join("\n")}

Use the repository first. Use the web only when the repository cannot answer.
Use primary documentation, specifications, or dependency source only. If
network approval is unavailable, do not fetch and put the question in notFound.
Return exact file ranges, command output, or URL quotes. Do not plan, judge,
or edit files. If a question remains unanswered, put it in notFound.
Research pass: ${tag}.`,
    FACTS_SCHEMA
  );
}

const scoutPrompts = [
  `Task: ${task}

Map the repository surface for this task. Locate files, symbols, callers,
state, and tests. Return facts only with exact paths, line ranges, and quotes.
Do not plan, judge, use the web, or edit files.`,
  `Task: ${task}

Report the existing conventions in the touched area: naming, file layout,
error handling, state ownership, public contracts, and test style. Return facts
only with exact paths, line ranges, and quotes. Do not plan, judge, use the web,
or edit files.`,
  `Task: ${task}

Find the repository's build, test, lint, format, and documentation gates. Find
locked dependency versions that the task touches and existing call sites.
Return facts only with exact command output or source quotes. Do not plan,
judge, use the web, or edit files.`
];

const scoutJobs = [];
for (let index = 0; index < scoutPrompts.length; index += 1) {
  scoutJobs.push({
    key: `scout-${index + 1}`,
    ...job("scout", lane(lunaModel, lunaThinking), scoutPrompts[index], FACTS_SCHEMA)
  });
}

console.log("pi-teams: Scout");
const scoutResults = await runs.all(scoutJobs);
const factPackets = scoutResults.map(valueOf);
let openQuestions = notFoundOf(factPackets);

if (openQuestions.length > 0) {
  console.log(`pi-teams: Research (${openQuestions.length} question(s))`);
  const researchResult = await runs.run("research-initial", researchJob(openQuestions, "initial"));
  const researchPacket = valueOf(researchResult);
  factPackets.push(researchPacket);
  openQuestions = notFoundOf(factPackets);
}

let factsText = JSON.stringify(factPackets, null, 2);

function planPrompt(label) {
  return `Task: ${task}

FACTS — the only ground truth:
${factsText}

Create a machine-shaped blueprint. Use only paths, symbols, signatures, and
behaviors present in FACTS. Include exact units, files, contracts, steps,
dontTouch boundaries, and verification. Use the smallest design that solves
the task. Put missing facts in needFacts. Prefix blocking design questions in
risks with `DESIGN UNRESOLVED:`. Do not write implementation code.
Plan pass: ${label}.`;
}

console.log("pi-teams: Plan");
let blueprintResult = await runs.run(
  "architect",
  job("oracle", lane(solModel, thinking), planPrompt("initial"), BLUEPRINT_SCHEMA)
);
let blueprint = valueOf(blueprintResult);

if (Array.isArray(blueprint?.needFacts) && blueprint.needFacts.length > 0) {
  const planQuestions = uniqueStrings(blueprint.needFacts);
  console.log(`pi-teams: Research (${planQuestions.length} planning question(s))`);
  const researchResult = await runs.run("research-plan", researchJob(planQuestions, "plan"));
  const researchPacket = valueOf(researchResult);
  factPackets.push(researchPacket);
  openQuestions = uniqueStrings([...openQuestions, ...notFoundOf([researchPacket])]);
  factsText = JSON.stringify(factPackets, null, 2);
  blueprintResult = await runs.run(
    "architect-facts",
    job("oracle", lane(solModel, thinking), planPrompt("after research"), BLUEPRINT_SCHEMA)
  );
  blueprint = valueOf(blueprintResult);
}

function validBlueprint(value) {
  if (!value || !Array.isArray(value.units)) return false;
  const ids = new Set();
  return value.units.every((unit) => {
    if (!unit || typeof unit.id !== "string" || unit.id.trim() === "") return false;
    if (ids.has(unit.id)) return false;
    ids.add(unit.id);
    return typeof unit.goal === "string"
      && Array.isArray(unit.files)
      && unit.files.every((file) => typeof file === "string")
      && Array.isArray(unit.steps)
      && unit.steps.every((step) => typeof step === "string");
  });
}

function blueprintBlockers(value) {
  if (!validBlueprint(value)) return ["The blueprint shape is invalid."];
  const risks = Array.isArray(value.risks) ? value.risks : [];
  const missingFacts = Array.isArray(value.needFacts) ? value.needFacts : [];
  return [
    ...risks.filter((risk) => typeof risk === "string" && risk.startsWith("DESIGN UNRESOLVED:")),
    ...uniqueStrings(missingFacts)
  ];
}

const initialBlueprintBlockers = blueprintBlockers(blueprint);
if (initialBlueprintBlockers.length > 0) {
  return {
    done: false,
    stage: "plan",
    error: "The blueprint still has unresolved design questions or facts.",
    blueprint,
    facts: factPackets,
    rawBlueprint: textOf(blueprintResult),
    unresolved: uniqueStrings([...openQuestions, ...initialBlueprintBlockers])
  };
}

function criticPrompt(label) {
  return `Task: ${task}

BLUEPRINT:
${JSON.stringify(blueprint, null, 2)}

FACTS:
${factsText}

Try to disprove the blueprint. Check unsupported assumptions, missing units,
wrong contracts, scope expansion, existing-consumer breakage, and simpler
correct designs. A defect requires a complete call trace, verbatim evidence,
a reachable concrete trigger, and a concrete consequence. Use unverified when
a fact is missing. Use clean only after tracing the design end to end.
Critique pass: ${label}.`;
}

console.log("pi-teams: Critique");
let planVerdictResult = await runs.run(
  "critic-plan",
  job("reviewer", lane(solModel, thinking), criticPrompt("initial"), VERDICT_SCHEMA)
);
let planVerdict = valueOf(planVerdictResult);

if (planVerdict?.kind === "unverified") {
  const critiqueQuestions = uniqueStrings(planVerdict.needFacts ?? [planVerdict.reason]);
  console.log(`pi-teams: Research (${critiqueQuestions.length} critique question(s))`);
  const researchResult = await runs.run("research-plan-critique", researchJob(critiqueQuestions, "plan critique"));
  const researchPacket = valueOf(researchResult);
  factPackets.push(researchPacket);
  openQuestions = uniqueStrings([...openQuestions, ...notFoundOf([researchPacket])]);
  factsText = JSON.stringify(factPackets, null, 2);
  planVerdictResult = await runs.run(
    "critic-plan-facts",
    job("reviewer", lane(solModel, thinking), criticPrompt("after research"), VERDICT_SCHEMA)
  );
  planVerdict = valueOf(planVerdictResult);
}

if (planVerdict?.kind === "defect") {
  console.log("pi-teams: Revise plan");
  blueprintResult = await runs.run(
    "architect-revise",
    job(
      "oracle",
      lane(solModel, thinking),
      `Revise this blueprint only where the Critic proved a defect.

BLUEPRINT:
${JSON.stringify(blueprint, null, 2)}

CRITIC VERDICT:
${JSON.stringify(planVerdict, null, 2)}

FACTS:
${factsText}

Preserve the requested scope. Do not invent missing facts. Return the complete
revised blueprint.`,
      BLUEPRINT_SCHEMA
    )
  );
  blueprint = valueOf(blueprintResult);
  const revisedBlueprintBlockers = blueprintBlockers(blueprint);
  if (revisedBlueprintBlockers.length > 0) {
    return {
      done: false,
      stage: "critique",
      error: "The revised blueprint still has unresolved design questions or facts.",
      blueprint,
      facts: factPackets,
      unresolved: uniqueStrings([...openQuestions, ...revisedBlueprintBlockers])
    };
  }
  planVerdictResult = await runs.run(
    "critic-plan-revised",
    job("reviewer", lane(solModel, thinking), criticPrompt("revised blueprint"), VERDICT_SCHEMA)
  );
  planVerdict = valueOf(planVerdictResult);
}

if (planVerdict?.kind !== "clean") {
  return {
    done: false,
    stage: "critique",
    blueprint,
    verdict: planVerdict,
    facts: factPackets,
    unresolved: uniqueStrings([...openQuestions, ...(planVerdict?.needFacts ?? [])])
  };
}

if (planOnly) {
  return {
    done: true,
    stage: "plan",
    blueprint,
    verdict: planVerdict,
    facts: factPackets,
    unresolved: openQuestions
  };
}

const built = [];
for (const unit of blueprint.units) {
  console.log(`pi-teams: Build ${unit.id}`);
  const builderResult = await runs.run(
    `build-${unit.id}`,
    job(
      "worker",
      lane(lunaModel, lunaThinking),
      `Task: ${task}

Implement exactly this blueprint unit.

GOAL: ${unit.goal}
FILES YOU MAY EDIT: ${unit.files.join(", ")}
DO NOT TOUCH: ${(unit.dontTouch ?? []).join(", ") || "anything outside the listed files"}
CONTRACT: ${unit.contract ?? "none"}
STEPS:
${unit.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}
VERIFY: ${unit.verify ?? "run the focused repository checks"}

Read each relevant definition before editing. Do not redesign the blueprint,
add scope, create a worktree, commit, push, publish, or launch subagents.
Report changed files, checks, failures, and any contract mismatch.`,
      null
    )
  );
  built.push({ id: unit.id, result: builderResult });
}

function failedResult(result) {
  return [
    "failed",
    "timed_out",
    "cancelled",
    "interrupted",
    "turn_budget_exhausted",
    "tool_budget_exhausted",
    "structured_output_failed",
    "acceptance_failed",
    "invalid_request",
    "unavailable_context",
    "duplicate_node"
  ].includes(result?.status)
    || result?.structuredOutputFailed === true
    || result?.contextOverflow === true
    || result?.timedOut === true
    || result?.stopped === true
    || result?.interrupted === true
    || result?.error !== undefined
    || (typeof result?.exitCode === "number" && result.exitCode !== 0);

function verificationJobs(roundLabel, keySuffix) {
  return [
    {
      key: `verify-gates-${keySuffix}`,
      ...job(
        "delegate",
      lane(solModel, thinking),
      `Run the repository build, test, lint, format, and documentation gates that
FACTS identifies for this task: ${task}

Review the current active checkout after ${roundLabel}. Do not edit files.
Paste exact failing output. State every gate that ran and every gate that did
not run, with the reason.`,
        null
      )
    },
    {
      key: `verify-review-${keySuffix}`,
      ...job(
        "reviewer",
      lane(solModel, thinking),
      `Review the current uncommitted diff for this task: ${task}

Use two passes. First read the changed files, their direct consumers, and the
relevant tests without relying on the blueprint. Then compare the cold findings
against the blueprint and FACTS below. Check model state, completeness, error
paths, ordering, re-entry, public contracts, platform differences, exact test
coverage, and efficiency. Report only evidence-backed defects. Each defect
must include a trace, exact quotes, a reachable trigger, a consequence, and a
smallest safe fix. Use clean when no defect is proven. Use unverified when a
required fact is missing. Do not edit files.

BLUEPRINT:
${JSON.stringify(blueprint, null, 2)}

FACTS:
${factsText}`,
        VERDICT_SCHEMA
      )
    }
  ];
}

console.log("pi-teams: Verify");
let verificationResults = await runs.all(verificationJobs("the initial build", "initial"));
let gateOutputs = [textOf(verificationResults[0])];
let diffVerdict = valueOf(verificationResults[1]);
let round = 0;

while (diffVerdict?.kind !== "clean" && round < 2) {
  round += 1;

  if (diffVerdict?.kind === "unverified") {
    const diffQuestions = uniqueStrings(diffVerdict.needFacts ?? [diffVerdict.reason]);
    console.log(`pi-teams: Research (${diffQuestions.length} diff question(s))`);
    const researchResult = await runs.run(`research-diff-${round}`, researchJob(diffQuestions, `diff round ${round}`));
    const researchPacket = valueOf(researchResult);
    factPackets.push(researchPacket);
    openQuestions = uniqueStrings([...openQuestions, ...notFoundOf([researchPacket])]);
    factsText = JSON.stringify(factPackets, null, 2);
    const recheck = await runs.run(
      `review-diff-${round}`,
      job("reviewer", lane(solModel, thinking), verificationJobs(`diff research round ${round}`, `research-${round}`)[1].task, VERDICT_SCHEMA)
    );
    diffVerdict = valueOf(recheck);
    continue;
  }

  if (diffVerdict?.kind !== "defect") break;

  console.log(`pi-teams: Fix round ${round}`);
  await runs.run(
    `fix-${round}`,
    job(
      "worker",
      lane(lunaModel, lunaThinking),
      `Fix exactly this proven defect in the current checkout.

VERDICT:
${JSON.stringify(diffVerdict, null, 2)}

Read every file in the trace before editing. Preserve the blueprint scope.
Do not fix an unproven concern. Do not commit, push, publish, or launch
subagents. Run focused checks and report the changed files.`,
      null
    )
  );

  verificationResults = await runs.all(verificationJobs(`fix round ${round}`, `fix-${round}`));
  gateOutputs.push(textOf(verificationResults[0]));
  diffVerdict = valueOf(verificationResults[1]);
}

console.log("pi-teams: Report");
const reportResult = await runs.run(
  "report",
  job(
    "delegate",
    lane(lunaModel, lunaThinking),
    `Write the final evidence report for this task: ${task}

Set done to false when any gate failed, any builder failed, any required fact
remains unresolved, or the last reviewer verdict is not clean. Copy all gate
failures exactly. Do not claim success from expectation. List unresolved and
unproven questions plainly. List every external source with its URL and
version.

BLUEPRINT:
${JSON.stringify(blueprint, null, 2)}

BUILD RESULTS:
${JSON.stringify(built, null, 2)}

GATE OUTPUTS:
${JSON.stringify(gateOutputs, null, 2)}

LAST REVIEW VERDICT:
${JSON.stringify(diffVerdict, null, 2)}

OPEN QUESTIONS:
${JSON.stringify(openQuestions, null, 2)}`,
    REPORT_SCHEMA
  )
);
const report = valueOf(reportResult);
const builderFailed = built.some((entry) => failedResult(entry.result));

return {
  done: report?.done === true && !builderFailed && diffVerdict?.kind === "clean",
  report,
  blueprint,
  built,
  gates: gateOutputs,
  verdict: diffVerdict,
  facts: factPackets,
  unresolved: uniqueStrings([...openQuestions, ...(diffVerdict?.needFacts ?? [])])
};
```

## Reporting contract

Relay the returned report without strengthening it. Preserve failed gate output,
unresolved questions, unproven claims, and source URLs. Never call a run done
when `done` is false or the last review verdict is not `clean`.
