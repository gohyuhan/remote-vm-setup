---
name: run-pi-engineer
description: Launch and supervise a headless Pi coding agent (pi CLI, e.g. DeepSeek V4.1 Flash) that implements a brief, from Claude Code, without the run dying or going dark. Use whenever the user asks to let a pi agent / Pi engineer do the code changes, to hand an implementation to pi, or to resume or relaunch a pi run.
---

# Run a Pi engineer

Pi does the implementation; Claude writes the brief, launches, watches, and reviews. Every failure so far came from how Pi was run, not from Pi.

## Before launch

1. **Network rule.** Pi sends repository content to its model provider. Show the exact command and get the user's yes for that launch, unless a standing rule for that project says otherwise. A relaunch or continuation is a new launch.
2. **Model id from the catalog, never guessed:** `pi --list-models <search> < /dev/null`. Use the full `provider/id`, e.g. `opencode-go/deepseek-v4.1-flash`. Thinking `high`, never `max`.
3. **Brief on disk** (scratchpad, never the repo). Pass it **by path inside the message text**, never as `@file`: an `@file` attaches to the first message and stops `/skill:` expansion there.
4. The brief's rules block names: read the repo's AGENTS.md/CLAUDE.md first; no commit/push; no network but the build tool; no edits to off-limits folders; the gates to run after each task; and a final report with files changed, tests added by name, the exact commands run with pass counts, and anything not done with its reason.

## Launch command

```
pi -p --mode json --model <provider/id> --thinking high   -ne -e ~/.pi/agent/npm/node_modules/pi-web-access   -e ~/.pi/agent/npm/node_modules/@ff-labs/pi-fff   -e ~/.pi/agent/npm/node_modules/@juicesharp/rpiv-todo   --tools +grep,+find,+ls --no-prompt-templates --no-themes --no-mcp   --session-dir <scratchpad>/pi-sessions --name <run-name>   "<message 1>" "<message 2>" ...   < /dev/null > <scratchpad>/<run-name>.jsonl 2>&1
```

- `< /dev/null` always: with stdin open on a pipe Pi waits before its first turn and writes nothing.
- `--mode json` to a log file: the log is the only progress signal.
- `-ne` + the three extensions only (web access, fast file search, todo list). Drop any that `ls -d` does not find.
- Each quoted message is one turn, run in order. A message starting `/skill:<name>` expands to that skill (load it with `--skill <folder>`). Use skill turns first (e.g. grilling, planning) when the brief asks Pi to grill before coding.
- Run from the repo (or its worktree) as cwd.

## Run it in the background — never inside a blocking call

A REPL script or a foreground tool call has a hard wall-clock limit (2 h). Awaiting Pi inside one kills Pi when the limit hits. Start it so it detaches at once:

```js
const run = await $`pi ... < /dev/null > ${log} 2>&1`.cwd(repo).timeout(5000).nothrow();
// run.running.taskId — the handle to stop it (TaskStop); exitCode is null while it runs
```

Then confirm within 2 minutes that the log grows and shows the model's first turn (and every expected `<skill name=...>` block, if skills were sent). A launch without them is stopped and relaunched.

## Watch it

Each time you wake (end your turn between checks; results wake you):

- Log size and mtime. **Quiet 15 minutes = failed**, even if the process exists (`ps` may not list it from a sandbox; trust the task id and the log). First read the log's last `tool_execution_start`: a long command whose output Pi pipes through `grep`/`tail` (e.g. `cargo test --workspace | grep …`) stays silent until it ends. Look at its child processes: a test binary at 0% CPU for minutes, holding sockets (`lsof -p <pid>`), is a hung test. Kill that test process (not Pi) so the command ends and Pi sees the failure, and tell the user which test hung.
- The same tool call 5 times in a row (e.g. rerunning one failing test) = stop it now.
- A provider error, a refusal, or a usage-limit stop: tell the user at once; start no fallback until they say so.
- `git status --short` / `git diff --stat` to see which task it is on. Report progress to the user in a few lines when asked.

## Stopped or failed run

- The session is saved. Continue it in place with `--session <session .jsonl>` (default dir `~/.pi/agent/sessions/<cwd-encoded>/`) and a message stating what it had done, what is broken now (exact compiler/test errors), and what remains.
- If it was grilled through `/skill:` turns, send those skill messages again first, then the work.
- Before a relaunch in the same tree, the earlier run must have ended (task stopped, log quiet).

## After it reports

Pi's report is a claim. Claude then: reads the whole diff; checks every brief item landed and nothing outside scope changed; removes stray artifacts (e.g. `proptest-regressions/`); runs the project's gates itself with real counts; audits per the project's rules; sends defects back as a fix round to Pi (same launch rules), not fixes them silently.
