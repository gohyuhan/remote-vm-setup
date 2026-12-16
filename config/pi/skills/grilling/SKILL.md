---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any "grill" trigger phrases.
---

# Grilling

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask *now* without guessing at answers you have not heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** — **<question title>**: <question body, maybe multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** — **<question title>**: <question body, maybe multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts your recommended answer.

Finding facts is your job, never the user's. When a frontier question needs a fact from the environment, find it with the available tools. Do not ask the user for a fact you can look up. If the active agent policy permits delegation, dispatch a sub-agent to find it. Do not block the rest of the frontier on that exploration: only questions that depend on its result wait.

Each round, the user's answers reshape the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs in a subsequent round, not this one.

The session is done when the frontier is empty: every branch of the design tree is visited, and nothing remains silently assumed. Do not act on the result until the user confirms that you reached a shared understanding.
