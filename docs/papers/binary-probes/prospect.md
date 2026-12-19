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
date: "2026-12-19"
revision: 7
fmr_version_used: "0.5.38"
prospect_fmr_version: "0.5.62"
revision_fmr_version: "0.5.60"
editorial_fmr_version: "0.5.62"
ai_tasks:
  - research
  - proofs
  - experiments
  - writing
  - review
  - editing
proof_status:
  - claim: "Theorems 1-3 and Table 2"
    status: "Formally verified"
  - claim: "Theorems 4-7 and the corollary in §9"
    status: "Mathematically proved"
  - claim: "Additional finite experiments in §11"
    status: "Computationally supported"
original_models:
  - "OpenAI GPT-6.3 Astra Pro"
review_models:
  - "OpenAI Codex (GPT-6)"
cover: paper.png
illustrations:
  - step: 1
    path: supplement/prospect/binary-probes-1.svg
    sha256: "c808e929a28ce688560668fbe8df539df90f6a67264bce6f262c9baeb67dd9ae"
  - step: 2
    path: supplement/prospect/binary-probes-2.svg
    sha256: "045b9f4d789ba986d13185a5bee2a7a1a2297b4594097f87c0ba7db49c1577f7"
  - step: 3
    path: supplement/prospect/binary-probes-3.svg
    sha256: "c46b6170010d0a1dbe53acc6023839f4210d3e1042b3a2e47f5734c7b59a30e2"
  - step: 4
    path: supplement/prospect/binary-probes-4.svg
    sha256: "bb2f82f68118578f19209c7dd14acfe7e095d350dadb5378ea8a778e44f73b23"
  - step: 5
    path: supplement/prospect/binary-probes-5.svg
    sha256: "6d306fda68165701cb4bb98e5190ee354f31c0bfefda78713fc28f724320aee7"
  - step: 6
    path: supplement/prospect/binary-probes-6.svg
    sha256: "650b615e9b2f4c803e9f8bd8e6043d30de978484bcff845434c1c5efea91c40e"
  - step: 7
    path: supplement/prospect/binary-probes-7.svg
    sha256: "75142fd3fb1d0e8855a8f88fc7c29cb362d21ff1a56e14115e2204fec4b5b19e"
  - step: 8
    path: supplement/prospect/binary-probes-8.svg
    sha256: "e8407ec5eb72c8a19f083b5ce12b57d3f846e1e8266e277cbdb4707527ad5268"
question: "How cheaply can we tell which way a wheel turned if the sensor may reverse its labels and get one reading wrong?"
context: "Binary identification means telling two known possibilities apart with yes-or-no tests. Aron Homberg formulated this problem to explain how to tell backward motion from reversed sensor wiring. Comparing a reading of a known dot with one that depends on the wheel’s direction cancels any fixed swap of yes and no. If each test has a price and one reply may be wrong, what is the cheapest way to guarantee the right direction?"
problem:
  heading: "The sensor problem"
  origin: "The question grew out of a calibration problem. If a sensor reports the opposite of what you expect, did the wheel turn backward or is the sensor wired in reverse? The paper generalizes that setting to any two known binary response rules with priced tests, independent unknown polarities per group of tests, and a bounded number of faulty replies."
  stated_by: "Aron Homberg"
  date: "2026-12-16"
  intro: "Imagine a wheel with $1{,}180$ numbered positions and $20$ painted dots. Before each test, reset the wheel to its home position. Choose how many steps to turn and where to look. Every turn moves in the same unknown direction. The sensor reports a dot or a blank, but it may swap those labels throughout the run. At most one reply may also be wrong. Each test costs time. What is the cheapest way to be sure of the direction?"
  original_statement: "What is the minimum worst-case cost of distinguishing two known binary response functions when probes have nonnegative integer prices, each block of probes shares an unknown fixed polarity, and an adversary may flip at most e individual replies?"
  statement: "What is the smallest budget that always lets us tell two known yes-or-no rules apart if each test costs a whole number of units (possibly zero), each group of tests can independently swap its labels for the entire run, and up to $e$ individual replies across all groups may also be wrong?"
answer: "In the wheel example, a fixed list chosen in advance needs $12$ units of cost. Choosing each test after seeing earlier replies cuts the worst-case cost to $10$ units. Both plans always identify the direction, even if one reply is wrong."
applications_lead: "These examples require two known response rules, repeatable tests with known prices, fixed polarity and a bound on the total number of wrong replies."
applications:
  - field: "Motion control"
    text: "With the wheel pattern, prices and exact resets used here, a motor test bench could identify the direction of rotation within $10$ time units, even with inverted wiring and one wrong reading."
  - field: "Digital communications"
    text: "Suppose a receiver can repeatedly request individual bits of two possible messages at fixed prices. If the messages agree somewhere and differ elsewhere, a fixed plan can repeat a cheapest such pair $2e+1$ times to withstand a shared inversion and up to $e$ bit flips at minimum cost."
license: CC-BY-4.0
looking_for:
  - champion
  - reviews
research_time: "4h 09m"
time_basis: "Estimate for the initial research only, excluding subsequent revisions. Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured."
history_basis: "The author supplied the release history, website routes and license. These notes describe revision 7 of the preprint."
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
  - revision: 4
    date: "2026-12-19"
    fmr_version: "0.5.57"
    note: "Both earlier questions are resolved. The revision proves when switching sensors saves money and how many rounds fit a budget. Lean now checks adaptive testing in the original model."
  - revision: 5
    date: "2026-12-19"
    fmr_version: "0.5.58"
    note: "Clarified three proof steps and the wheel example, credited the reviewer and revised the reading guide. The mathematical results are unchanged."
  - revision: 6
    date: "2026-12-19"
    fmr_version: "0.5.59"
    note: "The abstract now states the original question. The guide clarifies the wheel diagrams, both adaptive branches, the equal-price case and the assumptions behind the applications. The mathematical results are unchanged."
  - revision: 7
    date: "2026-12-19"
    fmr_version: "0.5.60"
    note: "The abstract states the cost and batch results directly. The decision tree and plot now share the paper’s visual style. The guide distinguishes a faulty reply from a persistent reversal."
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
keywords: "binary probes probe pairs polarity adversarial errors adaptive adaptation nonadaptive decision theory coding cost signal sensor optimization noisy noise optimal testing algorithms Z3 weighted Boolean evaluation XOR batch complexity"
references:
  - id: Maharjan2022
    role: "Fault-tolerant decision trees"
    title: "Complexity of Fault Tolerant Query Complexity"
    authors:
      - "Ramita Maharjan"
      - "Thomas Watson"
    date: "2022-12-14"
    date_type: publication
    venue: "FSTTCS 2022, LIPIcs 250, 26:1-26:11"
    locator: "§2, Lemma 2 and Observation 3, pp. 26:2-26:3"
    url: "https://drops.dagstuhl.de/storage/00lipics/lipics-vol250-fsttcs2022/LIPIcs.FSTTCS.2022.26/LIPIcs.FSTTCS.2022.26.pdf#page=2"
    doi: "10.4230/LIPIcs.FSTTCS.2022.26"
    description: "Repeated voting gives an upper bound at equal prices. The lower-bound argument for AND also applies to exclusive or. Sections 5 and 10 develop the weighted case."
  - id: Kenyon1990
    role: "Boolean evaluation with adversarial errors"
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
    locator: "§5, pp. 154-156"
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
  - id: Pelc2002
    role: "Search with lies"
    title: "Searching games with errors - fifty years of coping with liars"
    authors:
      - "Andrzej Pelc"
    date: "2002-01-06"
    date_type: "journal issue"
    venue: "Theoretical Computer Science 270(1-2), 71-109"
    locator: "§2, p. 78 and §8.1, p. 99"
    url: "https://doi.org/10.1016/S0304-3975(01)00303-6"
    doi: "10.1016/S0304-3975(01)00303-6"
    description: "Distinguishes question prices, feedback in batches and Boolean evaluation."
  - id: Dumitriu2006
    role: "Two batches"
    title: "The Two-Batch Liar Game over an Arbitrary Channel"
    authors:
      - "Ioana Dumitriu"
      - "Joel Spencer"
    date: "2006-08-01"
    date_type: "online publication"
    venue: "SIAM Journal on Discrete Mathematics 19(4), 1056-1064"
    locator: "Abstract and §1"
    url: "https://doi.org/10.1137/040617510"
    doi: "10.1137/040617510"
    description: "Studies two rounds with freely chosen questions. In the wheel problem, the instrument limits the questions we can ask."
verification: "Lean checks Theorems 1-3 directly in the raw probe model. These theorems cover the cheapest noiseless pair, the optimal fixed list with errors, and the optimal adaptive cost for one shared reversal. Lean also checks every formula in Table 2 for arbitrary error counts. Section 11 gives offline replay instructions."
scope: "Theorems 4-7 and the batch-count corollary in §9 have written proofs outside the Lean formalization, backed by independent Python checks on finite instances with multiple sensors, limited batches, and functions of three or more bits. The wheel script checks 48 runs and verifies both minima."
open_questions:
  - "With two or more errors, is it enough to change polarity blocks only after a tie exhausts the error allowance?"
  - "For parity of three or more independently priced bits, how many batches attain the minimum fully adaptive cost?"
example_files:
  - examples/verify_binary_probes.py
---

# Minimum-cost binary identification with unknown polarity

*Aron Homberg · Preprint · Information theory · Revision 7 · 2026-12-19*

[Read the paper](paper.pdf) · [Interactive edition](paper.html)

**How cheaply can we tell which way a wheel turned if the sensor may reverse its labels and get one reading wrong?**

## Context

Binary identification means telling two known possibilities apart with yes-or-no tests. Aron Homberg formulated this problem to explain how to tell backward motion from reversed sensor wiring. Comparing a reading of a known dot with one that depends on the wheel’s direction cancels any fixed swap of yes and no. If each test has a price and one reply may be wrong, what is the cheapest way to guarantee the right direction?

## The sensor problem

Imagine a wheel with $1{,}180$ numbered positions and $20$ painted dots. Before each test, reset the wheel to its home position. Choose how many steps to turn and where to look. Every turn moves in the same unknown direction. The sensor reports a dot or a blank, but it may swap those labels throughout the run. At most one reply may also be wrong. Each test costs time. What is the cheapest way to be sure of the direction?

## Result and scope

In the wheel example, a fixed list chosen in advance needs **$12$ units** of cost. Choosing each test after seeing earlier replies cuts the worst-case cost to **$10$ units**. Both plans always identify the direction, even if one reply is wrong.

## Explained step by step

### 1. Imagine the wheel at home

Imagine a wheel with $20$ painted dots turning inside a fixed rim numbered from $0$ to $1{,}179$. At home, a dot sits at position $0$. The position just before it is $1{,}179$, labeled $-1$ in the close-up because it is one step back from $0$. That position and positions $1$, $2$ and $3$ are blank.

Reset the wheel to home before each test. The motor turns it by the requested number of steps in the same unknown direction every time. You can aim the sensor at any of the $1{,}180$ positions on the rim. For now, set aside faulty replies and focus on what passes under the sensor.

![A wheel with 20 dots and 1,180 positions. The sensor points to the home dot at 0. Positions −1, 1, 2 and 3 are blank.](supplement/prospect/binary-probes-1.svg)

**Figure 1.** At home the sensor faces the dot at $0$. Position $-1$ wraps around to $1{,}179$.

### 2. Turn by one step

Move the sensor to position $1$ and turn the wheel by $1$ step. If the motor runs forward, the dot from position $0$ moves into position $1$, so the sensor sees a dot. If the motor runs backward, the dot moves to $-1$ and the blank from position $2$ moves into position $1$. Because the two directions give opposite physical results here, this is a **direction test**.

![Three rows of positions -1 to 3. At home the dot is at 0. After a forward step it is at 1, under the sensor. After a backward step it is at -1 and position 1 holds a blank.](supplement/prospect/binary-probes-2.svg)

**Figure 2.** The dark frame marks position $1$. A forward step brings in the dot from $0$, a backward step the blank from $2$.

### 3. Read a known reference

A correctly wired sensor says yes for a dot and no for a blank. Reversed wiring swaps these labels throughout the experiment. A single “yes” at position $1$ could therefore mean either direction. Reset the wheel and read position $0$ without turning it. This **reference test** tells you how the sensor labels the known dot.

Compare the two answers. If the reference and direction answers match, the wheel turned forward. If they differ, it turned backward. Swapping yes and no flips both answers together, so the match-or-differ rule still works.

![A table of four cases: sensor wired correctly or reversed, wheel forward or backward. The reference and direction answers match in both forward cases and differ in both backward cases.](supplement/prospect/binary-probes-3.svg)

**Figure 3.** Without a faulty reply, matching answers mean forward and different answers mean backward under either wiring.

### 4. Price each test

Each test costs $1$ base unit plus the number of steps turned, $b$, and the position number read, $t$. Use the rim numbers from $0$ through $1{,}179$ for pricing. Every repeat costs the full $1 + b + t$ units. Reading the reference at home ($b = 0$, $t = 0$) costs $1 + 0 + 0 = 1$ unit. Running the direction test ($b = 1$, $t = 1$) costs $1 + 1 + 1 = 3$ units. One complete pair therefore costs $4$ units.

![Two price tags. The reference costs 1 + 0 + 0 = 1. The direction test costs 1 + 1 + 1 = 3. One pair costs 4.](supplement/prospect/binary-probes-4.svg)

**Figure 4.** Prices for the cheapest reference and direction tests in the wheel example.

### 5. Allow one wrong answer

Now allow at most one wrong reply during the entire run, while the wiring stays fixed. Repeat the direction test from the same starting position. If you get yes followed by no, exactly one reply must be wrong. Reversed wiring alone would flip both replies and leave them equal. You cannot tell which was wrong, but you have used up the single allowed error. Every later reply will follow the fixed wiring.

![Two identical direction tests answer yes and no. Exactly one reply is faulty. Later replies follow the same wiring, even if it is reversed.](supplement/prospect/binary-probes-5.svg)

**Figure 5.** A disagreement uses up the one allowed error. Later readings still reflect the wiring.

### 6. Vote with three fixed pairs

A **fixed plan** lists every test before any replies arrive, so it cannot change course after a disagreement. Take three pairs of a reference test and a direction test, and let each pair vote forward (if its two replies match) or backward (if they differ). One wrong reply can spoil at most one vote. If only the second direction reply is wrong, pairs $1$ and $3$ still outvote pair $2$ by two votes to one. This costs $3 \times 4 = 12$ units, and Theorem 2 proves no fixed plan can do it for less.

![Three pairs vote forward, backward and forward. The second pair holds the wrong answer. Forward wins 2 to 1 for a total of 12 units.](supplement/prospect/binary-probes-6.svg)

**Figure 6.** Even when a wrong reply flips the second pair's vote, the remaining two pairs still deliver the right majority at cost $12$.

### 7. Adapt when answers match

An **adaptive plan** uses earlier replies to choose the next test. Start with two direction tests for $6$ units. If their replies match, both are reliable. A single glitch would make them disagree. Read the reference until two of its replies agree. This takes $2$ or $3$ more units, for a total of $8$ or $9$. If both direction replies and both reference replies say yes, the wheel turned forward.

![The left branch is highlighted. Matching direction replies cost 6 units, then reference readings cost 2 or 3 more. A split leads to a total of 10.](supplement/prospect/binary-probes-7.svg)

**Figure 7.** Matching direction replies lead to $8$ or $9$ units on the left. A split on the right leaves one direction test and one reference, costing $6 + 3 + 1 = 10$ in total.

### 8. Adapt when answers differ

If the first two direction replies differ, step 5 tells you the single allowed error has already happened. Every reading from this point on is reliable. Take one more direction test ($3$ units) and one reference test ($1$ unit). Including the first two tests, the cost is $6 + 3 + 1 = 10$ units. For instance, if the direction replies are no, yes, yes and the reference says no, the last two reliable readings differ, proving the wheel turned backward.

The worst case costs $10$ units. That saves $2$ units over the best fixed plan. Theorem 3 proves that no adaptive strategy can guarantee less.

![The right branch is highlighted. A split costs 6 units followed by 3 for a direction reading and 1 for a reference. Matching answers would cost 8 or 9 in total.](supplement/prospect/binary-probes-8.svg)

**Figure 8.** The right branch costs $10$ units. On the left, adding $2$ or $3$ reference readings to the initial $6$ units gives $8$ or $9$.

## Why the conclusion holds

Why can we ignore the other positions? A test either gives the same physical result in both directions or gives opposite results. We know the dot pattern, so we can reverse a test’s labels ourselves when needed to make it equivalent to the reference or direction test. No test costs less than $1$. A test costing less than $3$ either leaves the wheel still or turns it one step and reads position $0$. In the latter case both possible starting cells, $-1$ and $1$, are blank. The two tests we chose are therefore the cheapest of their kinds.

A fixed plan needs three readings of each kind. With only two, a split leaves either value possible even if all readings of the other kind are correct. Fewer readings give even less information. An adaptive plan can use a split to avoid repeating the reference. But an adversary can flip the first direction reply and answer honestly thereafter. The first two direction replies then disagree, forcing a third. At least one reference is still needed to interpret the labels. This costs at least $3 \times 3 + 1 = 10$ units. Theorems 2 and 3 prove the corresponding bounds for any error allowance in the shared-polarity model.

**Check the example** · Run [`python3 examples/verify_binary_probes.py`](examples/verify_binary_probes.py) from the paper folder. The script uses only the Python standard library.

## Beyond one sensor and full adaptation

### When two sensors cost less than one

Suppose two independent sensors each have their own unknown label polarity, and at most one reading across both sensors can be wrong. Sensor A charges $8$ for a direction reading and $1$ for a reference ($25$ units alone). Sensor B charges $7$ and $3$ ($24$ units alone). Start with two direction readings from B ($14$ units). If they match, spend at most $9$ more on B's reference ($23$ total). If they differ, the one error is spent. Then abandon B and buy one clean pair from A for $9$ units ($23$ total). Even though neither sensor can calibrate the other, Theorem 4 proves that **$23$ units** is the exact optimum.

### How many rounds of feedback are needed?

Suppose a controller must send tests in **batches** and wait for all replies in a batch before adapting. With two allowed errors, the wheel example costs **$20$ units** in one fixed batch, **$17$** in two batches, and reaches the full adaptive optimum of **$16$** in three batches. Theorem 6 gives the exact batch count for two positive test prices in one block. Divide the higher price $U$ by the lower price $V$ to get the ratio $\alpha = U/V$. For an error allowance $e \ge 1$, the §9 corollary gives exactly two batches at equal prices and $e + 1$ at $\alpha = 2$. At every other fixed ratio the count grows logarithmically with $e$.

## Where this could help

These examples require two known response rules, repeatable tests with known prices, fixed polarity and a bound on the total number of wrong replies.

- **Motion control** · With the wheel pattern, prices and exact resets used here, a motor test bench could identify the direction of rotation within $10$ time units, even with inverted wiring and one wrong reading.
- **Digital communications** · Suppose a receiver can repeatedly request individual bits of two possible messages at fixed prices. If the messages agree somewhere and differ elsewhere, a fixed plan can repeat a cheapest such pair $2e+1$ times to withstand a shared inversion and up to $e$ bit flips at minimum cost.

### Setting a budget for a motor test

Imagine a test bench checking whether a newly wired motor turns a marked encoder disc in the intended direction. The optical sensor might report a mark as $0$ or $1$, and stepping the motor takes more time than reading a stationary mark.

If the controller can reset the disc and choose its next test from earlier replies, it needs to budget $10$ time units for this example. A controller that must upload the entire test schedule up front needs $12$. Those guarantees assume fixed wiring polarity during the run, exact resets, and at most one bad reading. Backlash that changes the tested position, polarity drift or a burst of errors can invalidate the guarantee.

### Checking a repeated message

Suppose a receiver must distinguish two known messages and can ask the sender to repeat selected bits. A bit shared by the messages serves as the reference. A bit on which they differ plays the role of the direction test. The receiver knows each bit’s expected value in the first message, so it can compare the replies after accounting for those values. A fixed inversion affects both replies together. If the sender transmits each bit only once, the repetition strategy may be unavailable.

## Verification and reproducibility

Lean checks Theorems 1-3 directly in the raw probe model. These theorems cover the cheapest noiseless pair, the optimal fixed list with errors, and the optimal adaptive cost for one shared reversal. Lean also checks every formula in Table 2 for arbitrary error counts. Section 11 gives offline replay instructions.

## Scope and limitations

Theorems 4-7 and the batch-count corollary in §9 have written proofs outside the Lean formalization, backed by independent Python checks on finite instances with multiple sensors, limited batches, and functions of three or more bits. The wheel script checks 48 runs and verifies both minima.

## Open questions

1. With two or more errors, is it enough to change polarity blocks only after a tie exhausts the error allowance?
2. For parity of three or more independently priced bits, how many batches attain the minimum fully adaptive cost?

## Problem origins

**Original formulation:** *"What is the minimum worst-case cost of distinguishing two known binary response functions when probes have nonnegative integer prices, each block of probes shares an unknown fixed polarity, and an adversary may flip at most $e$ individual replies?"*

**What this means:** What is the smallest budget that always lets us tell two known yes-or-no rules apart if each test costs a whole number of units (possibly zero), each group of tests can independently swap its labels for the entire run, and up to $e$ individual replies across all groups may also be wrong?

The question grew out of a calibration problem. If a sensor reports the opposite of what you expect, did the wheel turn backward or is the sensor wired in reverse? The paper generalizes that setting to any two known binary response rules with priced tests, independent unknown polarities per group of tests, and a bounded number of faulty replies.

Aron Homberg · 2026-12-16

[See the question in the paper](paper.pdf#page=1)

### Sources

**Fault-tolerant decision trees** · [Complexity of Fault Tolerant Query Complexity](https://drops.dagstuhl.de/storage/00lipics/lipics-vol250-fsttcs2022/LIPIcs.FSTTCS.2022.26/LIPIcs.FSTTCS.2022.26.pdf#page=2)  
Ramita Maharjan, Thomas Watson · FSTTCS 2022, LIPIcs 250, 26:1-26:11 · 2022-12-14 · §2, Lemma 2 and Observation 3, pp. 26:2-26:3 · DOI 10.4230/LIPIcs.FSTTCS.2022.26  
Repeated voting gives an upper bound at equal prices. The lower-bound argument for AND also applies to exclusive or. Sections 5 and 10 develop the weighted case.

**Boolean evaluation with adversarial errors** · [On Evaluating Boolean Functions with Unreliable Tests](https://doi.org/10.1142/S0129054190000023)  
Claire Kenyon, Andrew Chi-Chih Yao · International Journal of Foundations of Computer Science 1(1), 1-10 · 1990-03 · Bounded total number of faulty tests · DOI 10.1142/S0129054190000023  
Allows a bounded total number of wrong test answers.

**Distance criterion** · [Error Detecting and Error Correcting Codes](https://doi.org/10.1002/j.1538-7305.1950.tb00463.x)  
Richard W. Hamming · Bell System Technical Journal 29(2), 147-160 · 1950-04 · §5, pp. 154-156 · DOI 10.1002/j.1538-7305.1950.tb00463.x  
Explains how much separation is needed to correct errors in a fixed list.

**Related search game** · [The Entropy of Lies: Playing Twenty Questions with a Liar](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2021.1)  
Yuval Dagan, Yuval Filmus, Daniel Kane, Shay Moran · 12th Innovations in Theoretical Computer Science Conference (ITCS 2021), LIPIcs 185, 1:1-1:16 · 2021-02-04 · §2, p. 1:7 · DOI 10.4230/LIPIcs.ITCS.2021.1  
Also permits a bounded number of lies, but minimizes the expected number of questions to find a hidden element instead of a worst-case price.

**Related codes** · [Function-Correcting Codes](https://doi.org/10.1109/TIT.2023.3279768)  
Andreas Lenz, Rawad Bitar, Antonia Wachter-Zeh, Eitan Yaakobi · IEEE Transactions on Information Theory 69(9), 5604-5618 · 2023-09 · Definition 1 · DOI 10.1109/TIT.2023.3279768  
Requires the same separation for different function values. Its encoder appends redundancy to a message; here the available probes determine the possible answer words.

**Search with lies** · [Searching games with errors - fifty years of coping with liars](https://doi.org/10.1016/S0304-3975(01)00303-6)  
Andrzej Pelc · Theoretical Computer Science 270(1-2), 71-109 · 2002-01-06 · §2, p. 78 and §8.1, p. 99 · DOI 10.1016/S0304-3975(01)00303-6  
Distinguishes question prices, feedback in batches and Boolean evaluation.

**Two batches** · [The Two-Batch Liar Game over an Arbitrary Channel](https://doi.org/10.1137/040617510)  
Ioana Dumitriu, Joel Spencer · SIAM Journal on Discrete Mathematics 19(4), 1056-1064 · 2006-08-01 · Abstract and §1 · DOI 10.1137/040617510  
Studies two rounds with freely chosen questions. In the wheel problem, the instrument limits the questions we can ask.

## Revision history

- **Revision 1** · 2026-12-17 · FMR v0.5.38 · Initial preprint release.

- **Revision 2** · 2026-12-17 · FMR v0.5.39 · Proof review restated the lower-bound arguments more precisely, and the supplement now maps the paper to its proof steps.

- **Revision 3** · 2026-12-18 · FMR v0.5.46 · A direct search on the marked circle now confirms the adaptive budgets, and the paper compares its result with two related works and poses two open questions.

- **Revision 4** · 2026-12-19 · FMR v0.5.57 · Both earlier questions are resolved. The revision proves when switching sensors saves money and how many rounds fit a budget. Lean now checks adaptive testing in the original model.

- **Revision 5** · 2026-12-19 · FMR v0.5.58 · Clarified three proof steps and the wheel example, credited the reviewer and revised the reading guide. The mathematical results are unchanged.

- **Revision 6** · 2026-12-19 · FMR v0.5.59 · The abstract now states the original question. The guide clarifies the wheel diagrams, both adaptive branches, the equal-price case and the assumptions behind the applications. The mathematical results are unchanged.
- **Revision 7** · 2026-12-19 · FMR v0.5.60 · The abstract states the cost and batch results directly. The decision tree and plot now share the paper’s visual style. The guide distinguishes a faulty reply from a persistent reversal.

**Initial research time** · 4h 09m. Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured.

**AI disclosure** · The author used multiple frontier AI models through his Formal Metaframework for Reasoning (FMR) to conduct automated mathematical research, develop, review and verify proofs, perform computational experiments and prepare and revise this manuscript.

[Champion this preprint](https://cognitevo.aron-homberg.de/?claim=binary-probes) · [File a review](https://cognitevo.aron-homberg.de/?review=binary-probes)

## License

The paper is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
