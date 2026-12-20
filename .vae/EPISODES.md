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
2026-12-18T09:40:25Z s=85d60d5e FINDING src/style.css|a:not(.btn) learn=none: the rule now applies to links that are not buttons, like the button rule beside it; screenshots of the process dialog and the share popover in both themes show 
2026-12-18T09:56:44Z s=85d60d5e FINDING scripts/papers.py|verify learn=none: the check ignores exactly .DS_Store by name at any depth; the build passed with the file still present. No test: papers.py works on the published tree, which a 
2026-12-18T13:15:13Z s=85d60d5e FINDING scripts/explainers.ts|question learn=none: only a paragraph that is a single question gets the serif; the rebuilt explanation shows step 3 in the body type
2026-12-18T13:48:41Z s=85d60d5e FINDING src/style.css|.process li::before learn=none: a registered custom property (@property --process-line) carries the text line height into the pseudo-element; pixel measurement puts circle, digit and capital c
2026-12-18T13:48:41Z s=85d60d5e FINDING src/style.css|.wanted:hover learn=none: the hover keeps a near-white background and a visible border; screenshots of rest and hover compared
2026-12-18T14:36:58Z s=85d60d5e FINDING src/about.ts|scrollY learn=none: the commit reads window.scrollY and calls window.scrollTo; the directory test walks the About pages
2026-12-18T14:51:55Z s=85d60d5e FINDING src/style.css|.wanted color learn=none: the selector .card-media .wanted outranks it; screenshots of all six calls to action in both themes show readable labels and axe reports no violations
2026-12-18T15:09:01Z s=85d60d5e FINDING src/style.css|--bleed learn=none: --bleed is computed from the viewport beside each page width; at 390, 760, 820 and 1280px the cards and links start at the column edge and the page does not scr
2026-12-19T14:15:13Z s=85d60d5e DONE fp=422d4a484562 cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:15:13Z s=85d60d5e FINDING src/main.ts|About contents marking learn=test: the current section is measured on scrolled frames with a line that slides to the bottom near the end, and a clicked entry stays marked until the reader scrolls
2026-12-19T14:16:07Z s=85d60d5e DONE fp=00b60c6492fc cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:16:07Z s=85d60d5e FINDING src/style.css|.stage > .motion learn=test: the ring layer ends 1px above the stage bottom; check-browser.ts compares every ring centre with its dot and fails by 1px without the fix
2026-12-19T14:20:24Z s=85d60d5e DONE fp=ff39177f0e1e cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:21:40Z s=85d60d5e DONE fp=214fba9760a3 cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:23:12Z s=85d60d5e DONE fp=32008be2fbab cov=85.2% paths=ARCH.md,docs/directory.js,docs/index.html,docs/papers.json(+24)
2026-12-19T14:23:12Z s=85d60d5e FINDING src/style.css|footer .made-with learn=none: a single size in one rule; the footer's other entries already use the inherited size, and no rule kind can tell a label from secondary text
2026-12-20T06:31:44Z s=85d60d5e DONE fp=19a6b2bad831 cov=85.2% paths=ARCH.md,docs/index.html,src/about.html,tests/static.test.ts
2026-12-20T07:43:07Z s=85d60d5e DONE fp=f552e7073743 cov=85.2% paths=ARCH.md,docs/index.html,docs/style.css,src/about.html(+2)
2026-12-20T08:15:10Z s=85d60d5e FAIL env.example
2026-12-20T08:16:24Z s=85d60d5e FAIL coverage
2026-12-20T08:20:51Z s=85d60d5e DONE fp=4dd9c8ad1e29 cov=86.8% paths=ARCH.md,Makefile,bun.lock,docs/charts.js(+18)
2026-12-20T08:20:51Z s=85d60d5e FINDING src/echarts.ts|AriaComponent learn=test: scripts/check-browser.ts compares the chart's aria-label with the label the page computes, for the first chart, another tab and the change per release
2026-12-20T08:20:51Z s=85d60d5e FINDING src/style.css|button reset learn=test: scripts/check-browser.ts requires the tabs to stand in a column at the left of the chart, which the reset would break
2026-12-20T08:27:02Z s=85d60d5e FAIL coverage
2026-12-20T08:27:03Z s=85d60d5e DONE fp=78d3399ff68e cov=86.8% paths=ARCH.md,Makefile,bun.lock,docs/charts.js(+18)
2026-12-20T08:27:03Z s=85d60d5e FINDING src/style.css|.paper .card-media learn=test: the illustration now has z-index 3 above the overlay and keeps the explanation click through the card script; check-browser clicks the call to action and assert
2026-12-20T08:28:01Z s=85d60d5e FAIL tests.unit,coverage
2026-12-20T08:29:38Z s=85d60d5e DONE fp=005b860c769e cov=86.8% paths=ARCH.md,Makefile,bun.lock,docs/charts.js(+18)
2026-12-20T08:29:38Z s=85d60d5e FINDING scripts/about.ts|heading title learn=test: tests/static.test.ts compares each contents entry with its heading as one line of text and rejects a line break or a double space in an entry
2026-12-20T09:52:06Z s=85d60d5e DONE fp=5276f451978d cov=86.8% paths=ARCH.md,Makefile,bun.lock,docs/charts.js(+18)
2026-12-20T09:52:06Z s=85d60d5e FINDING scripts/check-browser.ts|contents scroll check learn=test: the check scrolls in 40px steps, below the closest heading gap; it passes and still marks every entry in order
2026-12-20T12:39:29Z s=85d60d5e DONE fp=2831382a4cd4 cov=85.4% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+27)
2026-12-20T12:39:29Z s=85d60d5e FINDING src/style.css|.about-tiles learn=test: scripts/check-browser.ts compares the left edge of every row of tiles on Science with the edge of the section heading
2026-12-20T13:56:20Z s=85d60d5e DONE fp=e53e437a391e cov=84.1% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+35)
2026-12-20T13:56:20Z s=85d60d5e FINDING scripts/prospect.ts|stepFigures learn=test: each drawing is written to a temporary file and renamed over the old one, stale ones are removed afterwards; 6,000 requests during three rebuilds all returned 2
2026-12-20T13:56:20Z s=85d60d5e FINDING src/smu/style.css|.outline learn=test: scripts/check-browser.ts requires the frame to be as tall as its page and the nodes to lie inside the graph at the column's width and on a phone
2026-12-20T13:56:20Z s=85d60d5e FINDING src/smu/style.css|box-sizing learn=test: scripts/check-browser.ts fails when the example's page is wider than its frame
2026-12-20T13:56:20Z s=85d60d5e FINDING src/smu/page.html|aside learn=none: one occurrence in delivered markup; axe scans the page, and the two parts are named groups now
2026-12-20T13:56:20Z s=85d60d5e FINDING scripts/growth.ts|aria-label learn=test: tests/lean-graph.test.ts requires the name in data-label and no aria-label in the markup, and scripts/check-browser.ts requires role and label once the explorer
2026-12-20T14:30:18Z s=85d60d5e DONE fp=96493e73198d cov=83.8% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+35)
2026-12-20T14:30:18Z s=85d60d5e FINDING scripts/math.ts|mathml learn=test: math is set as HTML in a math font with italic variables, superscripts and a radical; copying the card list gives the sentences as written and all browser check
2026-12-20T14:30:18Z s=85d60d5e FINDING scripts/math.ts|atom learn=test: atom() stops at the end of the expression; tests/math.test.ts expects x^ to throw
2026-12-20T14:30:18Z s=85d60d5e FINDING scripts/growth.ts|caption learn=test: tests/lean-graph.test.ts requires the bold sentence, its link to openai/math and a bar without the path; tests/static.test.ts requires the user's three paragrap
2026-12-20T14:47:10Z s=85d60d5e DONE fp=ff2e0ee441c5 cov=82.9% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+40)
2026-12-20T14:47:10Z s=85d60d5e FINDING scripts/check-browser.ts|About round trip learn=test: the check waits until the closed explanation is hidden before the next step; all 14 browser checks pass
2026-12-20T14:47:10Z s=85d60d5e FINDING src/style.css|.about-brain-map svg learn=test: scripts/check-browser.ts requires the narrow drawing hidden at 1280px and the wide one hidden at 390px
2026-12-20T14:47:10Z s=85d60d5e FINDING scripts/brain.ts|places learn=test: tests/brain.test.ts fails when any two lines of the layout cross or two dots touch
2026-12-20T14:47:10Z s=85d60d5e FINDING scripts/check-browser.ts|svg.about-art learn=none: one occurrence in a check; the step of the map now measures the drawing in the dialog
2026-12-20T15:15:20Z s=85d60d5e DONE fp=eb90fb62b65c cov=82.9% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+40)
2026-12-20T15:15:20Z s=85d60d5e FINDING src/style.css|.revisions learn=test: check-browser.ts opens every history and asserts that its heading stays and the page grows; it fails on the old rule
2026-12-20T15:15:20Z s=85d60d5e FINDING src/style.css|.about-timeline ::before learn=test: scripts/check-browser.ts requires a line of more than 100px after each dot but the last on a phone
2026-12-20T15:15:20Z s=85d60d5e FINDING src/style.css|.about-timeline padding learn=none: one occurrence, visible only; the rule now states its own margins with the reason in a comment
2026-12-20T15:19:36Z s=85d60d5e DONE fp=842090308f4d cov=82.9% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+40)
2026-12-20T15:19:36Z s=85d60d5e FINDING src/style.css|subgrid cards learn=test: check-browser.ts asserts the first two history headings are level; it fails without the subgrid
2026-12-20T15:19:36Z s=85d60d5e FINDING scripts/figures.ts|goldenSquares pole learn=test: tests/figures.test.ts checks the spiral against every arc junction to nine decimal places
2026-12-20T15:21:14Z s=85d60d5e DONE fp=13b1aa6b6c25 cov=82.9% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+40)
2026-12-20T15:21:14Z s=85d60d5e FINDING src/style.css|title-link overlay learn=test: check-browser.ts selects description text by dragging and fails without the layering
2026-12-20T15:21:14Z s=85d60d5e FINDING scripts/build.ts|card title learn=test: check-browser.ts drags across the title, asserts a selection without navigation, then opens the paper with a click on the title
2026-12-20T15:22:25Z s=85d60d5e DONE fp=86636270b257 cov=82.9% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+40)
2026-12-20T15:32:11Z s=85d60d5e DONE fp=18759c60ee5a cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
2026-12-20T15:32:11Z s=85d60d5e FINDING scripts/diagrams.ts|paretoFigure learn=test: tests/figures.test.ts requires that the figures drawn are exactly the figures the text names, so a drawing without a place fails
2026-12-20T15:32:11Z s=85d60d5e FINDING src/style.css|.about-contrast::after learn=test: scripts/check-browser.ts requires at least 12px between the mark and each box, side by side and stacked, for both pairs
2026-12-20T15:34:30Z s=85d60d5e DONE fp=73a1ebd4c41e cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
2026-12-20T15:34:30Z s=85d60d5e FINDING src/main.ts|dialog close handler learn=test: the close now waits for the opening navigation; tests/directory.test.ts opens and closes About and then searches, and check-browser.ts walks deep links, Back an
2026-12-20T15:36:55Z s=85d60d5e DONE fp=499b5109dfcd cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
2026-12-20T15:38:05Z s=85d60d5e DONE fp=71ffb7dc1c38 cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
2026-12-20T15:47:31Z s=85d60d5e DONE fp=85befd64df35 cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
2026-12-20T15:49:47Z s=85d60d5e FAIL tests.e2e.1
2026-12-20T15:51:05Z s=85d60d5e DONE fp=0fbb985e8d12 cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
2026-12-20T15:51:05Z s=85d60d5e FINDING src/style.css|.about-loop .mk-process-step learn=test: scripts/check-browser.ts requires an arrow of more than 20px below each drawing but the last on a phone
2026-12-20T15:54:51Z s=85d60d5e DONE fp=81431c21f573 cov=83.3% paths=ARCH.md,Makefile,bun.lock,docs/assets/lean-tree.json(+42)
