# Episodes

<!-- Newest last. The gate appends FAIL|DONE|FINDING; past 100 entries it trims only its own oldest DONE|FAIL|learned
FINDING (git keeps them). Leads (LESSON, FINDING learn=none) stay until wrap settles them; doctor fails above 30.
Agents append `<UTC ISO> s=<session> LESSON <VAE-DIALECT>` only for a falsified HYPOTHESIS, a dead end, or a root cause.
Session start injects the 3 newest open entries: LESSON, FINDING learn=none, FAIL without a later DONE.
Wrap: EVERY lead becomes a test | .vae/VERIFY.py rule | one MEMORY line with BC, then delete; OR delete BC evidence. -->

2026-12-17T12:18:32Z s=85d60d5e FINDING scripts/check-browser.ts|chromium.launch learn=none: launch moved before the spawn; a missing browser is not reproduced in the gate
2026-12-17T13:08:04Z s=85d60d5e FINDING scripts/bench.ts|papers learn=none: now reads docs/papers.json; a benchmark input is not a testable defect
2026-12-17T13:30:42Z s=85d60d5e FINDING scripts/art.ts|heroMotion learn=none: the rationale and figures are in the code comment; a CPU threshold would be flaky in CI
2026-12-17T13:30:42Z s=85d60d5e FINDING scripts/art.ts|heroMotion head learn=none: explained in the code comment; a visual detail checked on screenshots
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
2026-12-18T04:22:07Z s=85d60d5e DONE fp=e547f3afc054 cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/style.css(+6)
2026-12-18T04:22:07Z s=85d60d5e FINDING src/style.css|.goal learn=none: a near miss, not a defect; axe checks contrast in the release review, and the check-browser helper only handles opaque backgrounds
2026-12-18T04:22:07Z s=85d60d5e FINDING src/style.css|.goal narrow learn=none: a visual detail checked on screenshots
2026-12-18T04:26:45Z s=85d60d5e DONE fp=230660771956 cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/style.css(+6)
2026-12-18T04:28:17Z s=85d60d5e DONE fp=0adbf22df6ba cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/style.css(+6)
2026-12-18T04:36:36Z s=85d60d5e DONE fp=040eb21f4f0b cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/problem-origins.json(+10)
2026-12-18T04:36:36Z s=85d60d5e FINDING scripts/art.ts|heroMotion pulses learn=none: the start offset and a two-sided gradient fix it; frames at phases 0, 0.2, 0.5, 0.8 and 0.9 were checked on screenshots, and a pixel test of an animation would 
2026-12-18T04:36:36Z s=85d60d5e FINDING src/style.css|meta edition learn=none: the two-row layout now starts at 26rem; checked on screenshots at 320, 390, 430 and 500 px
2026-12-18T05:07:44Z s=85d60d5e DONE fp=8142504f0d72 cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/problem-origins.json(+11)
2026-12-18T05:07:44Z s=85d60d5e FINDING src/style.css|.revisions learn=test: check-browser.ts opens every history and asserts that its heading stays and the page grows; it fails on the old rule
2026-12-18T05:20:35Z s=85d60d5e FAIL prose,lint
2026-12-18T05:20:57Z s=85d60d5e FAIL lint
2026-12-18T05:21:33Z s=85d60d5e DONE fp=068722307cec cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/problem-origins.json(+13)
2026-12-18T05:21:33Z s=85d60d5e FINDING src/style.css|subgrid cards learn=test: check-browser.ts asserts the first two history headings are level; it fails without the subgrid
2026-12-18T05:21:33Z s=85d60d5e FINDING scripts/figures.ts|goldenSquares pole learn=test: tests/figures.test.ts checks the spiral against every arc junction to nine decimal places
2026-12-18T05:21:33Z s=85d60d5e FINDING scripts/serve.ts|route map learn=none: documented behaviour of the read-only route map; restarting with make start serves new files
2026-12-18T05:35:11Z s=85d60d5e DONE fp=2d3ac2defbe6 cov=85.9% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+15)
2026-12-18T05:35:11Z s=85d60d5e FINDING scripts/art.ts|waveform, heroMotion learn=none: the user asked for round circles; checked on screenshots at 390 to 1920 px, and no rule can judge proportions in a rendered image
2026-12-18T05:35:11Z s=85d60d5e FINDING src/style.css|title-link overlay learn=test: check-browser.ts selects description text by dragging and fails without the layering
2026-12-18T05:35:11Z s=85d60d5e FINDING src/main.ts|CSS.supports learn=none: the script now checks before use; every browser has CSS.supports
2026-12-18T05:56:25Z s=85d60d5e DONE fp=f573f94e6358 cov=85.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+17)
2026-12-18T05:56:25Z s=85d60d5e FINDING scripts/build.ts|card title learn=test: check-browser.ts drags across the title, asserts a selection without navigation, then opens the paper with a click on the title
2026-12-18T07:19:50Z s=85d60d5e DONE fp=0075a187c3c4 cov=83.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+22)
2026-12-18T07:19:50Z s=85d60d5e FINDING src/style.css|.read-paper learn=none: replaced by the card footer at the user's request; the comment on .explain-body records the cascade for the remaining link styles
2026-12-18T07:19:50Z s=85d60d5e FINDING scripts/build.ts|read link label learn=none: the label now starts with the visible text; axe reports 0 violations with each explanation open in both themes
2026-12-18T07:19:50Z s=85d60d5e FINDING src/style.css|.explain-body .link learn=none: the underline is restated with a comment; axe reports 0 violations
2026-12-18T07:19:50Z s=85d60d5e FINDING src/style.css|.explain-art img learn=none: the image now fills the panel with object-fit contain; checked on screenshots at 390 and 1280 px
2026-12-18T07:19:50Z s=85d60d5e FINDING src/main.ts|explain click handler learn=none: the handler checks tag names like the rest of the script; the directory test covers it
2026-12-18T07:23:01Z s=85d60d5e DONE fp=1df91c6f335c cov=83.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+22)
2026-12-18T07:25:25Z s=85d60d5e DONE fp=832d31562524 cov=83.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+22)
2026-12-18T07:26:03Z s=85d60d5e DONE fp=ba0710aaccce cov=83.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+22)
2026-12-18T07:28:34Z s=85d60d5e DONE fp=20ed9fe86787 cov=83.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+22)
2026-12-18T07:31:23Z s=85d60d5e DONE fp=f1092cf53668 cov=83.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+22)
2026-12-18T07:39:47Z s=85d60d5e DONE fp=681d9ef85be8 cov=83.7% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+25)
2026-12-18T07:39:47Z s=85d60d5e FINDING src/main.ts|dialog close handler learn=test: the close now waits for the opening navigation; tests/directory.test.ts opens and closes About and then searches, and check-browser.ts walks deep links, Back an
2026-12-18T07:51:05Z s=85d60d5e FAIL lint
2026-12-18T07:52:57Z s=85d60d5e DONE fp=34acdf017921 cov=83.4% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+28)
2026-12-18T07:52:57Z s=85d60d5e FINDING src/main.ts|showDialog learn=none: showStep now runs after showModal; a screenshot of ?paper=ramsey-c4&step=8 shows the step at the top of the column
2026-12-18T07:52:57Z s=85d60d5e FINDING src/about.html|table-container learn=none: the container is a named, focusable region; axe reports 0 violations for About, the metrics and the last step at 390 and 1280 px in both themes
2026-12-18T07:52:57Z s=85d60d5e FINDING src/style.css|.about-layout .paper-toc learn=none: display grid is restated with a comment; checked on screenshots at 1440 and 390 px
2026-12-18T08:09:59Z s=85d60d5e DONE fp=4097aba97c41 cov=83.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+30)
2026-12-18T08:09:59Z s=85d60d5e FINDING src/style.css|.masthead nav .more learn=none: below 520 px the About entry shows its first word and keeps its full name as aria-label; checked on a 360 px screenshot
2026-12-18T08:09:59Z s=85d60d5e FINDING scripts/explain-art.ts|transfers labels learn=none: a label longer than 16 characters breaks at the space nearest its middle; checked on screenshots of both application figures
2026-12-18T08:15:51Z s=85d60d5e FAIL lint,tests.unit,tests.e2e.1,coverage,publications.preserve-originals
2026-12-18T08:17:00Z s=85d60d5e DONE fp=e0a17f4f9607 cov=83.7% paths=ARCH.md,docs/404.html,docs/directory.js,docs/index.html(+33)
2026-12-18T08:24:02Z s=85d60d5e FAIL env.example
2026-12-18T08:25:31Z s=85d60d5e DONE fp=78e79585580f cov=83.7% paths=ARCH.md,docs/404.html,docs/directory.js,docs/index.html(+90)
2026-12-18T08:25:31Z s=85d60d5e FINDING scripts/papers.py|citation check learn=none: the check ignores BibTeX braces; python3 scripts/papers.py verifies all three revision-3 archives
2026-12-18T08:25:31Z s=85d60d5e FINDING src/style.css|.origin-credit .institution learn=none: the separator is generated before the institution, which takes its own line without it in narrow cards; checked on 360 and 1280 px screenshots
2026-12-18T08:25:31Z s=85d60d5e FINDING src/explainers.json|binary-probes applications learn=none: removed; motion control and digital communications remain, each checked against the revision-3 model
2026-12-18T08:26:39Z s=85d60d5e DONE fp=a17b35adad48 cov=83.7% paths=ARCH.md,docs/404.html,docs/directory.js,docs/index.html(+90)
2026-12-18T08:32:50Z s=85d60d5e FAIL lint
2026-12-18T08:34:39Z s=85d60d5e DONE fp=e79d542f927f cov=84.2% paths=ARCH.md,docs/404.html,docs/directory.js,docs/index.html(+90)
2026-12-18T08:34:39Z s=85d60d5e FINDING src/main.ts|About contents marking learn=test: the current section is measured on scrolled frames with a line that slides to the bottom near the end, and a clicked entry stays marked until the reader scrolls
2026-12-18T08:34:39Z s=85d60d5e FINDING src/style.css|.stage > .motion learn=test: the ring layer ends 1px above the stage bottom; check-browser.ts compares every ring centre with its dot and fails by 1px without the fix
2026-12-18T08:36:48Z s=85d60d5e DONE fp=28b4e550243f cov=84.2% paths=ARCH.md,docs/404.html,docs/directory.js,docs/index.html(+90)
2026-12-18T08:43:30Z s=85d60d5e FAIL tests.e2e.1
2026-12-18T08:44:16Z s=85d60d5e DONE fp=ca2f8e508ac0 cov=84.2% paths=ARCH.md,README.md,docs/404.html,docs/directory.js(+91)
2026-12-18T08:44:16Z s=85d60d5e FINDING src/style.css|.card-footer.actions learn=none: narrow footers put Read paper on its own line, then drop the Share label and the button icons; measured scrollWidth equals clientWidth at 320 and 390 px for car
2026-12-18T08:44:16Z s=85d60d5e FINDING README.md|paper links learn=none: links point to paper.html and paper.pdf; the prose check passes
2026-12-18T08:44:41Z s=85d60d5e DONE fp=b2c1ff5322c3 cov=84.2% paths=ARCH.md,README.md,docs/404.html,docs/directory.js(+91)
2026-12-18T08:49:43Z s=85d60d5e DONE fp=0310d524977f cov=84.2% paths=ARCH.md,README.md,docs/404.html,docs/directory.js(+91)
2026-12-18T09:15:16Z s=85d60d5e FAIL prose
2026-12-18T09:18:21Z s=85d60d5e DONE fp=776b27597b20 cov=84.2% paths=ARCH.md,README.md,docs/404.html,docs/directory.js(+91)
2026-12-18T09:18:21Z s=85d60d5e FINDING scripts/preview.ts|README header learn=none: the header capture removes the card and restores the single-column flex layout; the re-rendered header shows the subtitle under the title
2026-12-18T09:19:13Z s=85d60d5e DONE fp=16a44e537c74 cov=84.2% paths=ARCH.md,README.md,docs/404.html,docs/directory.js(+91)
2026-12-18T09:21:20Z s=85d60d5e DONE fp=8e3b12181427 cov=84.2% paths=ARCH.md,README.md,docs/404.html,docs/directory.js(+91)
2026-12-18T09:36:55Z s=85d60d5e FAIL prose
2026-12-18T09:40:25Z s=85d60d5e DONE fp=c06458c26a29 cov=84.7% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+19)
2026-12-18T09:40:25Z s=85d60d5e FINDING src/style.css|.paper .card-media learn=test: the illustration now has z-index 3 above the overlay and keeps the explanation click through the card script; check-browser clicks the call to action and assert
2026-12-18T09:40:25Z s=85d60d5e FINDING src/style.css|a:not(.btn) learn=none: the rule now applies to links that are not buttons, like the button rule beside it; screenshots of the process dialog and the share popover in both themes show 
2026-12-18T09:49:59Z s=85d60d5e FAIL coverage
2026-12-18T09:50:00Z s=85d60d5e FAIL tests.unit
2026-12-18T09:50:43Z s=85d60d5e DONE fp=adc1ca5e2bc1 cov=84.7% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+19)
2026-12-18T09:56:44Z s=85d60d5e DONE fp=20f535970565 cov=84.7% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+19)
2026-12-18T09:56:44Z s=85d60d5e FINDING scripts/papers.py|verify learn=none: the check ignores exactly .DS_Store by name at any depth; the build passed with the file still present. No test: papers.py works on the published tree, which a 
