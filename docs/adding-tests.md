# Adding a test: from a manual check to automation

New tests come from manual testing: someone checks something by hand, finds it
worth keeping, and it becomes an automated test that runs on every push. This
is the path it takes.

```mermaid
flowchart LR
    M[Manual tester] -->|"New test case" issue| I[GitHub issue]
    I --> O[Orchestrator]
    O -->|test-plan row with an ID| P[docs/test-plan.md]
    O -->|case ID + files| W[script-writer]
    W --> V[validator]
    V -->|REJECT + reasons| W
    V -->|PASS| O
    O -->|commit 'Closes #N'| CI[CI on 4 browsers]
```

## 1. File the case

Open an issue with the **New test case** template (Issues > New issue). Give
the area, numbered steps, test data, and an expected result specific enough to
assert: an exact message, URL, count or total. If the site did something else
when you ran it, say so: that may be a bug, not a test.

## 2. The orchestrator plans it

The orchestrator (see CLAUDE.md) reads the issue and:

- gives the case the next free ID in its area (e.g. CART-03) and a type
  (happy, negative, edge, data-driven, resilience, accessibility, contract);
- adds a row to docs/test-plan.md with status `planned`;
- decides where it lives: an existing spec and page object, or a new one;
- if the expected behaviour does not happen today, decides with a human
  whether it is a known defect (recorded with `test.fail()` and a note, see
  DEFECT-01/02) or a mistake in the case.

## 3. script-writer automates it

It gets only the case ID and the file paths. It confirms messages and test IDs
on the live site first, adds locators to pages/ and assertions to tests/, and
runs the case on every browser project.

## 4. validator checks it

A fresh validator, without the writer's reasoning, passes it only if the title
starts with the ID, it asserts a real outcome, it passes three repeats with no
retries, it follows the locator rules, and it **fails when its expected result
is deliberately broken**. On REJECT the reasons go back to the writer; after
two rejections the case is marked `blocked` with the reason.

## 5. Commit and CI

The orchestrator marks the case `pass`, logs both verdicts in
docs/run-log.md, and commits with `Closes #N` so the issue closes when it
reaches main. CI then runs it on Chromium, Firefox, WebKit and mobile, and the
published report shows it.

## Rules that always apply

- Never weaken, skip or loosen a test to get a pass.
- getByRole, getByLabel or getByTestId first; no brittle XPath.
- No sleeps; unique data for each run; clean up anything created (API).
- Public demo values only; no real secrets.
