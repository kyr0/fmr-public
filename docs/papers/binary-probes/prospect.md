---
schema: fmr-paper-prospect/2
slug: binary-probes
title: "Minimum-cost binary identification with unknown polarity"
subtitle: "Optimal probe pairs and the value of adaptation under adversarial errors"
author: "Aron Homberg"
type: preprint
domain: information-theory
field: "Information theory"
subfield: "Search with errors"
date: "2026-12-18"
revision: 3
fmr_version_used: "0.5.38"
prospect_fmr_version: "0.5.48"
original_models:
  - "OpenAI GPT-6.3 Astra Pro"
review_models:
  - "OpenAI Codex (GPT-6)"
cover: paper.png
illustrations:
  - step: 1
    path: supplement/prospect/binary-probes-1.svg
    sha256: "047b761f2661e07e2d56b39ccb56c4c160860c5daef971c644bac8ce9b6d84bc"
  - step: 2
    path: supplement/prospect/binary-probes-2.svg
    sha256: "c1d7f67031c008e35bfacbb9d2d03443860e13fe5b5cad10cb9bb15fbd666eea"
  - step: 3
    path: supplement/prospect/binary-probes-3.svg
    sha256: "a618d23f1bcfcb68e3864e8f638038dbc91d23a46d266abbf6996da152c6b2bd"
  - step: 4
    path: supplement/prospect/binary-probes-4.svg
    sha256: "3a9e9909cca60a6c80bc80b3877c772cd08f52f6d6b150899814a645f6466e27"
  - step: 5
    path: supplement/prospect/binary-probes-5.svg
    sha256: "9020210450116fbefdd271401922f3633f9454fa2fdf8160e0f892149adacd94"
  - step: 6
    path: supplement/prospect/binary-probes-6.svg
    sha256: "903f783f8494b5793bc1f790467287fd6e1ba871a6b8fb2fe84a4afbed7645dd"
  - step: 7
    path: supplement/prospect/binary-probes-7.svg
    sha256: "c1df59ecb04c7cc4c9bf361a30fdc023063b3acdfb0d89ea0ea95008059b9bdc"
  - step: 8
    path: supplement/prospect/binary-probes-8.svg
    sha256: "99263eccec05039490b09ea04e6e8f79762885e9812f73b068e320b434e79d9a"
question: "How cheaply can we tell which way a wheel turned if the sensor may lie?"
context: "Binary identification means telling two possible states apart with yes-or-no tests, here the two directions in which a wheel can turn. Every test has a price, and minimum cost means the cheapest plan in the worst case. Unknown polarity means that the sensor's yes and no may be swapped. The paper also allows a bounded number of wrong answers."
problem:
  heading: "The sensor problem"
  origin: "Aron Homberg traces this question to a calibration problem in his research draft Disjoint Singer difference sets, section 7, Conditional result 6. The paper generalizes that example to two possible states and a choice of priced tests. The 20 dots of its wheel are the Singer tile C59 from his published preprint on the maximum packing of that tile."
  stated_by: "Aron Homberg"
  date: "2026-12-16"
  intro: "A motor turns a wheel with $20$ dots on $1{,}180$ positions, but we do not know in which direction. A sensor reads one position and answers yes for a dot or no for a blank. It may be wired the wrong way round for the whole run, and one answer may simply be wrong. Each test costs time. What is the cheapest way to be sure of the direction?"
  statement: "What is the minimum worst-case cost of telling two known response rules apart when tests have prices, labels can be reversed and a bounded number of answers may be wrong?"
answer: "A plan fixed in advance needs $12$ units of cost. Choosing each test after seeing the earlier answers needs only $10$ in the worst case. Both always find the direction, even when one answer is wrong."
applications_lead: "Fault-tolerant testing, which tells two known situations apart at the lowest cost when all answers may be inverted and some may be wrong:"
applications:
  - field: "Motion control"
    text: "A test bench can prove which way a motor turns an encoder disc within $10$ units of test time, even if the sensor's signal is inverted and one reading glitches."
  - field: "Digital communications"
    text: "If a receiver may see every bit inverted and one bit may flip, the cheapest fixed way to tell two known messages apart sends a reference symbol and a distinguishing one, three times each."
license: CC-BY-4.0
looking_for:
  - champion
  - reviews
research_time: "4h 09m"
time_basis: "Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured."
history_basis: "The author supplied the release history, website routes and license. These notes describe revision 3 of the preprint."
revisions:
  - revision: 1
    date: "2026-12-17"
    fmr_version: "0.5.38"
    note: "Initial preprint release."
  - revision: 2
    date: "2026-12-17"
    fmr_version: "0.5.39"
    note: "Proof review restated the lower-bound arguments more precisely, and the supplement now maps the paper to its proof steps."
  - revision: 3
    date: "2026-12-18"
    fmr_version: "0.5.46"
    note: "A direct search on the marked circle now confirms the adaptive budgets, and the paper compares its result with two related works and poses two open questions."
links:
  explanation: "https://cognitevo.aron-homberg.de/?paper=binary-probes"
  sources: "https://cognitevo.aron-homberg.de/?sources=binary-probes"
  html: "https://cognitevo.aron-homberg.de/papers/binary-probes/paper.html"
  pdf: "https://cognitevo.aron-homberg.de/papers/binary-probes/paper.pdf"
  zip: "https://cognitevo.aron-homberg.de/papers/binary-probes.zip"
  bibtex: "https://cognitevo.aron-homberg.de/papers/binary-probes/citation.bib"
  question_in_paper: "https://cognitevo.aron-homberg.de/papers/binary-probes/paper.pdf#page=1"
  claim: "https://cognitevo.aron-homberg.de/?claim=binary-probes"
  review: "https://cognitevo.aron-homberg.de/?review=binary-probes"
keywords: "binary probes probe pairs polarity adversarial errors adaptive adaptation nonadaptive decision theory coding cost signal sensor optimization noisy noise optimal testing algorithms Z3"
references:
  - id: Maharjan2022
    role: "Further reading on equal-price tests"
    title: "Complexity of Fault Tolerant Query Complexity"
    authors:
      - "Ramita Maharjan"
      - "Thomas Watson"
    date: "2022-12-14"
    date_type: publication
    venue: "FSTTCS 2022, LIPIcs 250, 26:1-26:11"
    locator: "Section 2, Lemma 2, pp. 26:2-26:3"
    url: "https://drops.dagstuhl.de/storage/00lipics/lipics-vol250-fsttcs2022/LIPIcs.FSTTCS.2022.26/LIPIcs.FSTTCS.2022.26.pdf#page=2"
    doi: "10.4230/LIPIcs.FSTTCS.2022.26"
    description: "Lemma 2 repeats a test until one answer wins and then updates the remaining error budget. It counts queries at equal cost."
  - id: Kenyon1990
    role: "Further reading on faulty tests"
    title: "On Evaluating Boolean Functions with Unreliable Tests"
    authors:
      - "Claire Kenyon"
      - "Andrew Chi-Chih Yao"
    date: "1990-03"
    date_type: "journal issue"
    venue: "International Journal of Foundations of Computer Science 1(1), 1-10"
    locator: "Bounded total number of faulty tests"
    url: "https://doi.org/10.1142/S0129054190000023"
    doi: "10.1142/S0129054190000023"
    description: "Allows a bounded total number of wrong test answers."
  - id: Hamming1950
    role: "Distance criterion"
    title: "Error Detecting and Error Correcting Codes"
    authors:
      - "Richard W. Hamming"
    date: "1950-04"
    date_type: "journal issue"
    venue: "Bell System Technical Journal 29(2), 147-160"
    locator: "Separation of words in the presence of errors"
    url: "https://doi.org/10.1002/j.1538-7305.1950.tb00463.x"
    doi: "10.1002/j.1538-7305.1950.tb00463.x"
    description: "Explains how much separation is needed to correct errors in a fixed list."
  - id: Dagan2021
    role: "Related search game"
    title: "The Entropy of Lies: Playing Twenty Questions with a Liar"
    authors:
      - "Yuval Dagan"
      - "Yuval Filmus"
      - "Daniel Kane"
      - "Shay Moran"
    date: "2021-02-04"
    date_type: publication
    venue: "12th Innovations in Theoretical Computer Science Conference (ITCS 2021), LIPIcs 185, 1:1-1:16"
    locator: "§2, p. 1:7"
    url: "https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2021.1"
    doi: "10.4230/LIPIcs.ITCS.2021.1"
    description: "Also permits a bounded number of lies, but minimizes the expected number of questions to find a hidden element instead of a worst-case price."
  - id: Lenz2023
    role: "Related codes"
    title: "Function-Correcting Codes"
    authors:
      - "Andreas Lenz"
      - "Rawad Bitar"
      - "Antonia Wachter-Zeh"
      - "Eitan Yaakobi"
    date: "2023-09"
    date_type: publication
    venue: "IEEE Transactions on Information Theory 69(9), 5604-5618"
    locator: "Definition 1"
    url: "https://doi.org/10.1109/TIT.2023.3279768"
    doi: "10.1109/TIT.2023.3279768"
    description: "Requires the same separation for different function values. Its encoder appends redundancy to a message; here the available probes determine the possible answer words."
verification: "The paper proves the cheapest error-free pair and the minimum fixed-list cost, including systems with several groups of sensors that may reverse their labels independently. It gives the exact adaptive optimum when all readings share one reversal. Lean checks the pair and fixed-list results, the circular example and the adaptive cost in a model that counts votes for two unknown bits."
scope: "The written proof explains why the original tests reduce to counting votes. The example script checks 48 runs across both plans and independently searches the available tests for the two minima. The price difference of two units belongs to this example."
open_questions:
  - "Can an adaptive experiment with two independent polarity blocks correct a positive number of substitutions more cheaply than the best experiment confined to either block?"
  - "For which probe prices and error allowances can two batches of readings attain the optimal adaptive cost in one block?"
example_files:
  - examples/verify_binary_probes.py
---

# Minimum-cost binary identification with unknown polarity

*Aron Homberg · Preprint · Information theory · Revision 3 · 2026-12-18*

[Read the paper](paper.pdf) · [Interactive edition](paper.html)

**How cheaply can we tell which way a wheel turned if the sensor may lie?**

## Context

Binary identification means telling two possible states apart with yes-or-no tests, here the two directions in which a wheel can turn. Every test has a price, and minimum cost means the cheapest plan in the worst case. Unknown polarity means that the sensor's yes and no may be swapped. The paper also allows a bounded number of wrong answers.

## The sensor problem

A motor turns a wheel with $20$ dots on $1{,}180$ positions, but we do not know in which direction. A sensor reads one position and answers yes for a dot or no for a blank. It may be wired the wrong way round for the whole run, and one answer may simply be wrong. Each test costs time. What is the cheapest way to be sure of the direction?

## Result and scope

A plan fixed in advance needs $12$ units of cost. Choosing each test after seeing the earlier answers needs only $10$ in the worst case. Both always find the direction, even when one answer is wrong.

## Explained step by step

### 1. The wheel and the sensor

A motor turns a wheel with $20$ dots spread over $1{,}180$ positions. It always turns the same way, but we do not know which: forward or backward. A sensor looks at one position and answers yes for a dot or no for a blank.

The dots are not arbitrary. They are the Singer tile $C_{59}$: the classical Singer difference set of order $59$, condensed to $20$ marks on these $1{,}180$ positions. The pattern has no symmetry: no turn maps it onto itself, and its mirror image matches none of its turns.

Before each test the wheel returns home, with a dot at position $0$ and blanks at $1$ and $2$. A test turns the wheel by a chosen number of steps and reads one position. What is the cheapest set of tests that reveals the direction?

![A wheel with 20 dots on 1,180 positions. A sensor points at the top, where the home dot at position 0 sits. A close-up shows a dot at 0 and blanks at 1, 2 and 3.](supplement/prospect/binary-probes-1.svg)

**Figure 1.** The dots of the wheel. Home is position $0$ at the top.

### 2. Turn by one step

Turn the wheel one step and read position $1$. If the wheel went forward, the dot from $0$ arrives at $1$ and the sensor sees a dot. If it went backward, the blank from $2$ arrives and the sensor sees a blank. So this reading depends on the direction.

![Three rows of positions -1 to 3. At home the dot is at 0. After a forward step it is at 1, under the sensor. After a backward step it is at -1 and position 1 holds a blank.](supplement/prospect/binary-probes-2.svg)

**Figure 2.** The sensor stays still while the wheel turns. Forward brings the dot to position $1$, backward brings a blank.

### 3. Read a known dot

The sensor may be wired the wrong way round, saying yes for a blank and no for a dot. Then a yes at position $1$ could mean either direction. The fix: also read position $0$ without turning. It always holds the home dot, so this reference shows how the sensor answers.

Compare the two answers. If they match, the wheel went forward. If they differ, it went backward. This holds whichever way the sensor is wired.

![A table of four cases: sensor wired correctly or reversed, wheel forward or backward. The reference and direction answers match in both forward cases and differ in both backward cases.](supplement/prospect/binary-probes-3.svg)

**Figure 3.** All four cases. Answers that match mean forward, answers that differ mean backward.

### 4. Price each test

Tests cost time. Here a test that turns the wheel $b$ steps and reads position $t$ costs $1 + b + t$ units. The reference turns no steps and reads position $0$, so it costs $1 + 0 + 0 = 1$. The direction test turns $1$ step and reads position $1$, so it costs $1 + 1 + 1 = 3$. One pair costs $4$, and a repeated test costs its full price again.

![Two price tags. The reference costs 1 + 0 + 0 = 1. The direction test costs 1 + 1 + 1 = 3. One pair costs 4.](supplement/prospect/binary-probes-4.svg)

**Figure 4.** The prices in this example. A real device could have other costs.

### 5. Allow one wrong answer

Now one answer in the whole run may be wrong, for example because of a speck of dust. The wiring stays the same throughout. If we repeat the direction test and get yes, then no, one of the two is wrong. We cannot tell which yet. But the one error has happened, so every later answer is right.

![Two identical direction tests answer yes and no. A note says that one of them is the single wrong answer and that every later answer is right.](supplement/prospect/binary-probes-5.svg)

**Figure 5.** Two identical tests disagree. One is wrong, and no further error is possible.

### 6. Vote with three pairs

A fixed plan lists all tests in advance. Take three pairs of a reference and a direction test. Each pair votes: forward if its answers match, backward if they differ. One wrong answer can spoil only one vote, so the majority is right. This costs $3 \times 4 = 12$ units, and the paper proves that no fixed plan is cheaper.

![Three pairs vote forward, backward and forward. The second pair holds the wrong answer. Forward wins 2 to 1 for a total of 12 units.](supplement/prospect/binary-probes-6.svg)

**Figure 6.** The second pair has a wrong answer and votes backward. The other two pairs still win for forward.

### 7. Adapt: answers match

We can do better by choosing each test after seeing the answers so far. Start with two direction tests for $6$ units. If both answers are the same, both are right: a single error would make them differ.

Then read the reference until two of its answers agree. That takes $2$ or $3$ more units, so $8$ or $9$ in total.

![A flow chart. Two direction tests cost 6 units. On the highlighted branch their answers are equal, and reading the reference until two answers agree costs 2 or 3 more, for 8 or 9 in total.](supplement/prospect/binary-probes-7.svg)

**Figure 7.** The branch for equal answers. It works the same way when the wheel turned backward.

### 8. Adapt: answers differ

If the first two direction answers differ, the one error has happened, so all later answers are right. One more direction test and one reference settle it: $6 + 3 + 1 = 10$ units. Say the direction answers are no, yes, yes and the reference says no. The last two differ, so the wheel went backward.

The worst case costs $10$ units, $2$ less than the best fixed plan. The paper proves that no strategy can always do it for less.

![The same flow chart with the other branch highlighted. After two different answers, one more direction test and one reference cost 4 more units, for 10 in total.](supplement/prospect/binary-probes-8.svg)

**Figure 8.** The most expensive branch of the adaptive plan costs $10$ units.

## Why the conclusion holds

A fixed plan needs three readings of each kind. With only two of one kind, a split vote leaves either answer possible. In the adaptive plan a split vote also reveals that the only possible error is over. To see why 10 is necessary, imagine the first two direction readings disagree. A third is unavoidable and we also need at least one reference. Even the cheapest choices cost 3 × 3 + 1. The proof explains why other positions cannot bypass these two kinds of tests.

**Check the example** · Run [`python3 examples/verify_binary_probes.py`](examples/verify_binary_probes.py) from the paper folder. The script uses only the Python standard library.

## Where this could help

Fault-tolerant testing, which tells two known situations apart at the lowest cost when all answers may be inverted and some may be wrong:

- **Motion control:** A test bench can prove which way a motor turns an encoder disc within $10$ units of test time, even if the sensor's signal is inverted and one reading glitches.
- **Digital communications:** If a receiver may see every bit inverted and one bit may flip, the cheapest fixed way to tell two known messages apart sends a reference symbol and a distinguishing one, three times each.

### Setting a budget for a motor test

Imagine a test bench checking whether a motor wired into a new machine turns a marked disk in the intended direction. The optical sensor might report a mark as zero or as one. Each movement costs more time than reading a stationary mark.

If the bench can reset the disk and choose its next test from the readings, it can reserve 10 time units for the example. A controller that must upload the entire test sequence in advance needs 12.

Those numbers depend on the prices and the guarantee of at most one bad reading. Play in the mechanism, a changing sensor convention or repeated faults would require a new model.

## What the proof covers

The paper proves the cheapest error-free pair and the minimum fixed-list cost, including systems with several groups of sensors that may reverse their labels independently. It gives the exact adaptive optimum when all readings share one reversal. Lean checks the pair and fixed-list results, the circular example and the adaptive cost in a model that counts votes for two unknown bits.

The written proof explains why the original tests reduce to counting votes. The example script checks 48 runs across both plans and independently searches the available tests for the two minima. The price difference of two units belongs to this example.

## Open questions

1. With errors allowed, can combining two groups with independent label reversals cost less than the best adaptive plan using just one group?
2. When all tests share one reversal, which prices and error limits let two rounds of tests match a plan that can adapt after every reply?

## Problem origins

What is the minimum worst-case cost of telling two known response rules apart when tests have prices, labels can be reversed and a bounded number of answers may be wrong?

Aron Homberg traces this question to a calibration problem in his research draft Disjoint Singer difference sets, section 7, Conditional result 6. The paper generalizes that example to two possible states and a choice of priced tests. The 20 dots of its wheel are the Singer tile $C_{59}$ from his published preprint on [the maximum packing of that tile](https://cognitevo.aron-homberg.de/?paper=singer-c59).

Aron Homberg · 2026-12-16

[See the question in the paper](paper.pdf#page=1)

### Sources

**Further reading on equal-price tests** · [Complexity of Fault Tolerant Query Complexity](https://drops.dagstuhl.de/storage/00lipics/lipics-vol250-fsttcs2022/LIPIcs.FSTTCS.2022.26/LIPIcs.FSTTCS.2022.26.pdf#page=2)  
Ramita Maharjan, Thomas Watson · FSTTCS 2022, LIPIcs 250, 26:1-26:11 · 2022-12-14 · Section 2, Lemma 2, pp. 26:2-26:3 · DOI 10.4230/LIPIcs.FSTTCS.2022.26  
Lemma 2 repeats a test until one answer wins and then updates the remaining error budget. It counts queries at equal cost.

**Further reading on faulty tests** · [On Evaluating Boolean Functions with Unreliable Tests](https://doi.org/10.1142/S0129054190000023)  
Claire Kenyon, Andrew Chi-Chih Yao · International Journal of Foundations of Computer Science 1(1), 1-10 · 1990-03 · Bounded total number of faulty tests · DOI 10.1142/S0129054190000023  
Allows a bounded total number of wrong test answers.

**Distance criterion** · [Error Detecting and Error Correcting Codes](https://doi.org/10.1002/j.1538-7305.1950.tb00463.x)  
Richard W. Hamming · Bell System Technical Journal 29(2), 147-160 · 1950-04 · Separation of words in the presence of errors · DOI 10.1002/j.1538-7305.1950.tb00463.x  
Explains how much separation is needed to correct errors in a fixed list.

**Related search game** · [The Entropy of Lies: Playing Twenty Questions with a Liar](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2021.1)  
Yuval Dagan, Yuval Filmus, Daniel Kane, Shay Moran · 12th Innovations in Theoretical Computer Science Conference (ITCS 2021), LIPIcs 185, 1:1-1:16 · 2021-02-04 · §2, p. 1:7 · DOI 10.4230/LIPIcs.ITCS.2021.1  
Also permits a bounded number of lies, but minimizes the expected number of questions to find a hidden element instead of a worst-case price.

**Related codes** · [Function-Correcting Codes](https://doi.org/10.1109/TIT.2023.3279768)  
Andreas Lenz, Rawad Bitar, Antonia Wachter-Zeh, Eitan Yaakobi · IEEE Transactions on Information Theory 69(9), 5604-5618 · 2023-09 · Definition 1 · DOI 10.1109/TIT.2023.3279768  
Requires the same separation for different function values. Its encoder appends redundancy to a message; here the available probes determine the possible answer words.

## Revision history

- **Revision 1** · 2026-12-17 · FMR v0.5.38 · Initial preprint release.

- **Revision 2** · 2026-12-17 · FMR v0.5.39 · Proof review restated the lower-bound arguments more precisely, and the supplement now maps the paper to its proof steps.

- **Revision 3** · 2026-12-18 · FMR v0.5.46 · A direct search on the marked circle now confirms the adaptive budgets, and the paper compares its result with two related works and poses two open questions.

**Research time** · 4h 09m. Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured.

**AI disclosure** · The author used OpenAI GPT-6.3 Astra Pro with the Formal Metaframework for Reasoning (FMR) v0.5.38 for the original work and OpenAI Codex (GPT-6) for proof review and revision.

[Champion this preprint](https://cognitevo.aron-homberg.de/?claim=binary-probes) · [File a review](https://cognitevo.aron-homberg.de/?review=binary-probes)

## License

The paper is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
