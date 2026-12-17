# Episodes

<!-- Newest last. The gate appends FAIL|DONE|FINDING; past 100 entries it trims only its own oldest DONE|FAIL|learned
FINDING (git keeps them). Leads (LESSON, FINDING learn=none) stay until wrap settles them; doctor fails above 30.
Agents append `<UTC ISO> s=<session> LESSON <VAE-DIALECT>` only for a falsified HYPOTHESIS, a dead end, or a root cause.
Session start injects the 3 newest open entries: LESSON, FINDING learn=none, FAIL without a later DONE.
Wrap: EVERY lead becomes a test | .vae/VERIFY.py rule | one MEMORY line with BC, then delete; OR delete BC evidence. -->

2026-12-17T12:08:08Z s=85d60d5e FAIL prose,layout,wiring
2026-12-17T12:18:32Z s=85d60d5e DONE fp=da1a3270c481 cov=96.3% paths=.github/workflows/verify.yml,AGENTS.md,ARCH.md,Makefile(+8)
2026-12-17T12:18:32Z s=85d60d5e FINDING scripts/serve.ts|siteHandler learn=test: tests/serve.test.ts compares HEAD with GET
2026-12-17T12:18:32Z s=85d60d5e FINDING scripts/serve.ts|import.meta.main learn=test: scripts/check-browser.ts asserts the log format
2026-12-17T12:18:32Z s=85d60d5e FINDING .gitattributes learn=verifier: rule papers.no-eol-conversion
2026-12-17T12:18:32Z s=85d60d5e FINDING .github/workflows/verify.yml learn=verifier: rule ci.docs-drift
2026-12-17T12:18:32Z s=85d60d5e FINDING Makefile|BUN learn=verifier: rule make.pinned-bun
2026-12-17T12:18:32Z s=85d60d5e FINDING package.json|scripts.e2e learn=test: scripts/check-browser.ts; two mutations were caught
2026-12-17T12:18:32Z s=85d60d5e FINDING scripts/papers.py|verify learn=test: tests/python.test.ts
2026-12-17T12:18:32Z s=85d60d5e FINDING scripts/import-session.py|timing learn=test: tests/python.test.ts round-trips src/session.json
2026-12-17T12:18:32Z s=85d60d5e FINDING scripts/check-browser.ts|chromium.launch learn=none: launch moved before the spawn; a missing browser is not reproduced in the gate
2026-12-17T12:44:35Z s=85d60d5e DONE fp=3224e8426498 cov=92.9% paths=.github/workflows/verify.yml,AGENTS.md,ARCH.md,Makefile(+8)
2026-12-17T13:04:10Z s=85d60d5e FAIL prose,env.example
2026-12-17T13:08:04Z s=85d60d5e DONE fp=027982969e7b cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+53)
2026-12-17T13:08:04Z s=85d60d5e FINDING scripts/markup.ts|shortDate learn=test: tests/static.test.ts short dates; the Linux build is identical to docs/
2026-12-17T13:08:04Z s=85d60d5e FINDING scripts/serve.ts|listen learn=test: tests/serve.test.ts covers the default and a chosen port
2026-12-17T13:08:04Z s=85d60d5e FINDING scripts/check-browser.ts|dialogs learn=test: check-browser.ts opens metrics and all source dialogs, with and without JavaScript
2026-12-17T13:08:04Z s=85d60d5e FINDING scripts/bench.ts|papers learn=none: now reads docs/papers.json; a benchmark input is not a testable defect
2026-12-17T13:30:42Z s=85d60d5e DONE fp=013db1763211 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:30:42Z s=85d60d5e FINDING scripts/art.ts|heroMotion learn=none: the rationale and figures are in the code comment; a CPU threshold would be flaky in CI
2026-12-17T13:30:42Z s=85d60d5e FINDING scripts/art.ts|heroMotion head learn=none: explained in the code comment; a visual detail checked on screenshots
2026-12-17T13:31:59Z s=85d60d5e DONE fp=4d5fc4b816b4 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:32:05Z s=85d60d5e DONE fp=ca04fcca67f4 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:32:12Z s=85d60d5e DONE fp=c39d70046716 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:33:21Z s=85d60d5e DONE fp=9839d08e82bf cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:35:21Z s=85d60d5e DONE fp=20ab5794da2e cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:36:35Z s=85d60d5e DONE fp=9534a094b205 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+54)
2026-12-17T13:39:29Z s=85d60d5e DONE fp=e2809646d0ed cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+55)
2026-12-17T13:40:32Z s=85d60d5e DONE fp=3a60ad5176a9 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+55)
2026-12-17T13:42:52Z s=85d60d5e DONE fp=edb52e4968d7 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+55)
2026-12-17T13:44:06Z s=85d60d5e DONE fp=309fc687f6c0 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+55)
2026-12-17T13:45:33Z s=85d60d5e DONE fp=2e49fd56b331 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+55)
2026-12-17T13:47:50Z s=85d60d5e DONE fp=e46e94d7a290 cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+55)
2026-12-17T13:55:41Z s=85d60d5e DONE fp=21c18f5ce05e cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+56)
2026-12-17T13:55:41Z s=85d60d5e FINDING src/style.css|button color learn=test: check-browser.ts measures the contrast of the reset button; it fails on the old rule
2026-12-17T13:55:41Z s=85d60d5e FINDING src/papers.json|singer-c59 problem learn=none: a wording error; src/origins.json keeps the scope and no rule can judge it
2026-12-17T13:55:41Z s=85d60d5e FINDING scripts/origins.ts|problemPanel learn=none: the panel is a plain div now, its heading remains
2026-12-17T13:56:28Z s=85d60d5e FAIL tests.unit,coverage
2026-12-17T13:59:45Z s=85d60d5e DONE fp=7b33214b1a2b cov=85.9% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+56)
2026-12-17T14:02:52Z s=85d60d5e FAIL coverage
2026-12-17T14:04:21Z s=85d60d5e DONE fp=b9c4af8f5756 cov=87.3% paths=.github/workflows/verify.yml,.oxfmtrc.json,AGENTS.md,ARCH.md(+58)
2026-12-17T14:04:21Z s=85d60d5e FINDING scripts/art.ts|ramsey, probes learn=test: tests/figures.test.ts checks the packing, the color sets and the strategy that the cards draw
2026-12-17T14:06:09Z s=85d60d5e DONE fp=38c26daba645 cov=87.3% paths=scripts/build.ts,tests/static.test.ts
2026-12-17T14:06:22Z s=85d60d5e DONE fp=21d67fdd2f52 cov=87.3% paths=ARCH.md,scripts/build.ts,tests/static.test.ts
2026-12-17T14:14:16Z s=85d60d5e DONE fp=fa6228100a23 cov=87.3% paths=docs/index.html,docs/style.css,scripts/build.ts,src/style.css(+1)
2026-12-17T14:19:14Z s=85d60d5e DONE fp=304fcdab5124 cov=87.3% paths=ARCH.md,Makefile,docs/index.html,scripts/build.ts(+2)
2026-12-17T14:19:14Z s=85d60d5e FINDING scripts/build.ts|head learn=test: tests/static.test.ts checks the description, the addresses and the size of the preview image
2026-12-17T14:21:53Z s=85d60d5e DONE fp=fb791a5c0ee8 cov=87.3% paths=ARCH.md,Makefile,docs/index.html,scripts/build.ts(+2)
