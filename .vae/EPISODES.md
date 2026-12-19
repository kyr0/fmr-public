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
2026-12-17T13:55:41Z s=85d60d5e FINDING src/papers.json|singer-c59 problem learn=none: a wording error; src/origins.json keeps the scope and no rule can judge it
2026-12-17T13:55:41Z s=85d60d5e FINDING scripts/origins.ts|problemPanel learn=none: the panel is a plain div now, its heading remains
2026-12-18T04:22:07Z s=85d60d5e FINDING src/style.css|.goal learn=none: a near miss, not a defect; axe checks contrast in the release review, and the check-browser helper only handles opaque backgrounds
2026-12-18T04:22:07Z s=85d60d5e FINDING src/style.css|.goal narrow learn=none: a visual detail checked on screenshots
2026-12-18T04:36:36Z s=85d60d5e FINDING scripts/art.ts|heroMotion pulses learn=none: the start offset and a two-sided gradient fix it; frames at phases 0, 0.2, 0.5, 0.8 and 0.9 were checked on screenshots, and a pixel test of an animation would 
2026-12-18T04:36:36Z s=85d60d5e FINDING src/style.css|meta edition learn=none: the two-row layout now starts at 26rem; checked on screenshots at 320, 390, 430 and 500 px
2026-12-18T05:21:33Z s=85d60d5e FINDING scripts/serve.ts|route map learn=none: documented behaviour of the read-only route map; restarting with make start serves new files
2026-12-18T05:35:11Z s=85d60d5e FINDING scripts/art.ts|waveform, heroMotion learn=none: the user asked for round circles; checked on screenshots at 390 to 1920 px, and no rule can judge proportions in a rendered image
2026-12-18T05:35:11Z s=85d60d5e FINDING src/main.ts|CSS.supports learn=none: the script now checks before use; every browser has CSS.supports
2026-12-18T07:19:50Z s=85d60d5e FINDING src/style.css|.read-paper learn=none: replaced by the card footer at the user's request; the comment on .explain-body records the cascade for the remaining link styles
2026-12-18T07:19:50Z s=85d60d5e FINDING scripts/build.ts|read link label learn=none: the label now starts with the visible text; axe reports 0 violations with each explanation open in both themes
2026-12-18T07:19:50Z s=85d60d5e FINDING src/style.css|.explain-body .link learn=none: the underline is restated with a comment; axe reports 0 violations
2026-12-18T07:19:50Z s=85d60d5e FINDING src/style.css|.explain-art img learn=none: the image now fills the panel with object-fit contain; checked on screenshots at 390 and 1280 px
2026-12-18T07:19:50Z s=85d60d5e FINDING src/main.ts|explain click handler learn=none: the handler checks tag names like the rest of the script; the directory test covers it
2026-12-18T07:52:57Z s=85d60d5e FINDING src/main.ts|showDialog learn=none: showStep now runs after showModal; a screenshot of ?paper=ramsey-c4&step=8 shows the step at the top of the column
2026-12-18T07:52:57Z s=85d60d5e FINDING src/about.html|table-container learn=none: the container is a named, focusable region; axe reports 0 violations for About, the metrics and the last step at 390 and 1280 px in both themes
2026-12-18T07:52:57Z s=85d60d5e FINDING src/style.css|.about-layout .paper-toc learn=none: display grid is restated with a comment; checked on screenshots at 1440 and 390 px
2026-12-18T08:09:59Z s=85d60d5e FINDING src/style.css|.masthead nav .more learn=none: below 520 px the About entry shows its first word and keeps its full name as aria-label; checked on a 360 px screenshot
2026-12-18T08:09:59Z s=85d60d5e FINDING scripts/explain-art.ts|transfers labels learn=none: a label longer than 16 characters breaks at the space nearest its middle; checked on screenshots of both application figures
2026-12-18T08:25:31Z s=85d60d5e FINDING scripts/papers.py|citation check learn=none: the check ignores BibTeX braces; python3 scripts/papers.py verifies all three revision-3 archives
2026-12-18T08:25:31Z s=85d60d5e FINDING src/style.css|.origin-credit .institution learn=none: the separator is generated before the institution, which takes its own line without it in narrow cards; checked on 360 and 1280 px screenshots
2026-12-18T08:25:31Z s=85d60d5e FINDING src/explainers.json|binary-probes applications learn=none: removed; motion control and digital communications remain, each checked against the revision-3 model
2026-12-18T08:44:16Z s=85d60d5e FINDING src/style.css|.card-footer.actions learn=none: narrow footers put Read paper on its own line, then drop the Share label and the button icons; measured scrollWidth equals clientWidth at 320 and 390 px for car
2026-12-18T08:44:16Z s=85d60d5e FINDING README.md|paper links learn=none: links point to paper.html and paper.pdf; the prose check passes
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
2026-12-18T13:13:44Z s=85d60d5e FAIL prose
2026-12-18T13:15:13Z s=85d60d5e DONE fp=cf26fd11d25b cov=83.0% paths=ARCH.md,docs/index.html,docs/papers.json,docs/papers/binary-probes/examples/verify_binary_probes.py(+20)
2026-12-18T13:15:13Z s=85d60d5e FINDING scripts/check-browser.ts|contents scroll check learn=test: the check scrolls in 40px steps, below the closest heading gap; it passes and still marks every entry in order
2026-12-18T13:15:13Z s=85d60d5e FINDING scripts/explainers.ts|question learn=none: only a paragraph that is a single question gets the serif; the rebuilt explanation shows step 3 in the body type
2026-12-18T13:41:44Z s=85d60d5e DONE fp=5c3e4bd8e719 cov=83.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+27)
2026-12-18T13:48:41Z s=85d60d5e DONE fp=c6a7f9ca650e cov=83.1% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+27)
2026-12-18T13:48:41Z s=85d60d5e FINDING src/style.css|.process li::before learn=none: a registered custom property (@property --process-line) carries the text line height into the pseudo-element; pixel measurement puts circle, digit and capital c
2026-12-18T13:48:41Z s=85d60d5e FINDING src/style.css|.wanted:hover learn=none: the hover keeps a near-white background and a visible border; screenshots of rest and hover compared
2026-12-18T13:49:13Z s=85d60d5e DONE fp=c6a7f9ca650e cov=83.1% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+27)
2026-12-18T13:54:36Z s=85d60d5e DONE fp=4a69a6f1b735 cov=82.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+27)
2026-12-18T13:54:36Z s=85d60d5e FINDING scripts/prospect.ts|stepFigures learn=test: each drawing is written to a temporary file and renamed over the old one, stale ones are removed afterwards; 6,000 requests during three rebuilds all returned 2
2026-12-18T13:56:59Z s=85d60d5e DONE fp=a3917f5b4571 cov=82.8% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+27)
2026-12-18T14:00:11Z s=85d60d5e DONE fp=5a50974b2f8c cov=83.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+27)
2026-12-18T14:05:45Z s=85d60d5e FAIL tests.e2e.1
2026-12-18T14:09:59Z s=85d60d5e DONE fp=c268c5258a3c cov=85.9% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+30)
2026-12-18T14:09:59Z s=85d60d5e FINDING scripts/math.ts|mathml learn=test: math is set as HTML in a math font with italic variables, superscripts and a radical; copying the card list gives the sentences as written and all browser check
2026-12-18T14:09:59Z s=85d60d5e FINDING scripts/math.ts|atom learn=test: atom() stops at the end of the expression; tests/math.test.ts expects x^ to throw
2026-12-18T14:36:58Z s=85d60d5e DONE fp=1258688c2a0d cov=87.1% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+38)
2026-12-18T14:36:58Z s=85d60d5e FINDING scripts/check-browser.ts|About round trip learn=test: the check waits until the closed explanation is hidden before the next step; all 14 browser checks pass
2026-12-18T14:36:58Z s=85d60d5e FINDING src/about.ts|scrollY learn=none: the commit reads window.scrollY and calls window.scrollTo; the directory test walks the About pages
2026-12-18T14:51:55Z s=85d60d5e DONE fp=8c8a0682a2e3 cov=87.1% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+38)
2026-12-18T14:51:55Z s=85d60d5e FINDING src/style.css|.wanted color learn=none: the selector .card-media .wanted outranks it; screenshots of all six calls to action in both themes show readable labels and axe reports no violations
2026-12-18T15:07:22Z s=85d60d5e FAIL tests.e2e.1
2026-12-18T15:09:01Z s=85d60d5e DONE fp=b86a91117a23 cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:09:01Z s=85d60d5e FINDING src/style.css|--bleed learn=none: --bleed is computed from the viewport beside each page width; at 390, 760, 820 and 1280px the cards and links start at the column edge and the page does not scr
2026-12-18T15:09:44Z s=85d60d5e DONE fp=eca45de481b5 cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:09:44Z s=85d60d5e FINDING src/style.css|.revisions learn=test: check-browser.ts opens every history and asserts that its heading stays and the page grows; it fails on the old rule
2026-12-18T15:11:24Z s=85d60d5e DONE fp=db2542b7a56a cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:24:36Z s=85d60d5e DONE fp=f82b2d5bf274 cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:24:36Z s=85d60d5e FINDING src/style.css|subgrid cards learn=test: check-browser.ts asserts the first two history headings are level; it fails without the subgrid
2026-12-18T15:30:48Z s=85d60d5e DONE fp=0ee8b022d9dd cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:30:48Z s=85d60d5e FINDING scripts/figures.ts|goldenSquares pole learn=test: tests/figures.test.ts checks the spiral against every arc junction to nine decimal places
2026-12-18T15:34:55Z s=85d60d5e DONE fp=7d9a8c244bbf cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:34:55Z s=85d60d5e FINDING src/style.css|title-link overlay learn=test: check-browser.ts selects description text by dragging and fails without the layering
2026-12-18T15:36:13Z s=85d60d5e DONE fp=b7d644db7dd2 cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:36:13Z s=85d60d5e FINDING scripts/build.ts|card title learn=test: check-browser.ts drags across the title, asserts a selection without navigation, then opens the paper with a click on the title
2026-12-18T15:40:41Z s=85d60d5e DONE fp=f5eb0bd22378 cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:41:55Z s=85d60d5e DONE fp=bcfea52f0622 cov=87.0% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+37)
2026-12-18T15:43:40Z s=85d60d5e DONE fp=139562c24473 cov=87.0% paths=docs/index.html,src/about.html
2026-12-18T15:44:33Z s=85d60d5e DONE fp=f4f9920f4ebc cov=87.0% paths=docs/index.html,src/about.html
2026-12-18T15:45:22Z s=85d60d5e DONE fp=ff81336ffee9 cov=87.0% paths=docs/index.html,src/about.html
2026-12-18T15:46:02Z s=85d60d5e DONE fp=f90aafda43e9 cov=87.0% paths=docs/index.html,src/about.html
2026-12-18T15:46:02Z s=85d60d5e FINDING src/main.ts|dialog close handler learn=test: the close now waits for the opening navigation; tests/directory.test.ts opens and closes About and then searches, and check-browser.ts walks deep links, Back an
2026-12-18T15:56:12Z s=85d60d5e DONE fp=b67432a99f97 cov=87.0% paths=README.md,docs/index.html,docs/style.css,scripts/build.ts(+4)
2026-12-18T18:06:00Z s=85d60d5e DONE fp=53508f8a4495 cov=87.0% paths=ARCH.md,docs/index.html,scripts/build.ts,src/about.html(+1)
2026-12-19T03:01:59Z s=85d60d5e DONE fp=cf99b2fc1d17 cov=87.0% paths=docs/index.html,docs/papers.json,docs/papers/binary-probes/prospect.md,docs/problem-origins.json(+2)
2026-12-19T06:16:11Z s=85d60d5e FAIL prose,lint
2026-12-19T06:17:03Z s=85d60d5e DONE fp=d6092d475988 cov=87.3% paths=ARCH.md,docs/index.html,docs/papers.json,docs/papers/binary-probes/START.md(+86)
2026-12-19T06:36:27Z s=85d60d5e FAIL lint
2026-12-19T06:37:09Z s=85d60d5e DONE fp=05187ffa85e9 cov=87.0% paths=ARCH.md,docs/index.html,docs/papers.json,docs/papers/binary-probes/START.md(+86)
2026-12-19T07:09:35Z s=85d60d5e DONE fp=dcb5855010e3 cov=87.0% paths=ARCH.md,docs/index.html,docs/papers.json,docs/papers/binary-probes/START.md(+86)
2026-12-19T08:04:50Z s=85d60d5e DONE fp=056fae086d79 cov=82.2% paths=ARCH.md,docs/index.html,docs/papers.json,docs/problem-origins.json(+14)
2026-12-19T14:15:13Z s=85d60d5e DONE fp=422d4a484562 cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:15:13Z s=85d60d5e FINDING src/main.ts|About contents marking learn=test: the current section is measured on scrolled frames with a line that slides to the bottom near the end, and a clicked entry stays marked until the reader scrolls
2026-12-19T14:16:07Z s=85d60d5e DONE fp=00b60c6492fc cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:16:07Z s=85d60d5e FINDING src/style.css|.stage > .motion learn=test: the ring layer ends 1px above the stage bottom; check-browser.ts compares every ring centre with its dot and fails by 1px without the fix
2026-12-19T14:20:24Z s=85d60d5e DONE fp=ff39177f0e1e cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:21:40Z s=85d60d5e DONE fp=214fba9760a3 cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:23:12Z s=85d60d5e DONE fp=32008be2fbab cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:23:12Z s=85d60d5e FINDING src/style.css|footer .made-with learn=none: a single size in one rule; the footer's other entries already use the inherited size, and no rule kind can tell a label from secondary text
