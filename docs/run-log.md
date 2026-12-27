# Run log

Every validator verdict and every manual intervention, newest last.

| Date | Stage | Case IDs | Event | Verdict / detail |
|------|-------|----------|-------|------------------|
| 2026-12-26 | 0 Setup | - | Setup | Repo, Playwright (Chromium), ad-block fixture, CI workflow and test plan created. Awaiting human review. |
| 2026-12-26 | 0 Setup | - | Human review | Approved stage 0 as set up; asked for progress notes as goals complete. Committed. |
| 2026-12-26 | 1 Login | - | Workaround | Project agents in `.claude/agents/` did not load (session was opened in the parent folder). Ran general-purpose agents on Sonnet with each agent's instructions copied verbatim. |
| 2026-12-26 | 1 Login | LOGIN-01..03 | script-writer | Wrote `pages/login-page.ts`, `fixtures/test-user.ts` (API create/delete user, checks `responseCode`), `tests/login.spec.ts`. First run failed (locators initialised before `page` was set); fixed in the page object, no assertion changed. Then 3/3 passed. |
| 2026-12-26 | 1 Login | LOGIN-01..03 | validator | **PASS** on first review. `--repeat-each=3 --retries=0`: 9/9 passed. Every case failed when its expected result was broken; file restored byte-identical. Locators: data-qa and getByRole; getByText for the error message. |
