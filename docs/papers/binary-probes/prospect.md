---
schema: fmr-paper-prospect/1
slug: binary-probes
title: Minimum-cost binary identification with unknown polarity
subtitle: Optimal probe pairs and the value of adaptation under adversarial errors
author: Aron Homberg
type: preprint
license: CC-BY-4.0
domain: information-theory
field: Information theory
date: 2026-12-18
revision: 3
fmr_version_used: 0.5.38
question: What is the cheapest way to discover the truth?
problem:
  heading: Problem statement
  origin: Generalization of a calibration problem
  statement: "We want to find out which of two known situations is true, for example which way a pattern on a circle turns. Every yes-or-no test has a price, yes and no may be swapped without our knowing, and a few answers may be wrong. Can choosing each test after seeing the earlier answers make a guaranteed correct decision cheaper than a list of tests fixed in advance?"
  stated_by: Aron Homberg
  date: 2026-12-16
answer: "Choosing each test after the earlier answers can lower the cost of a guaranteed decision when answers may be wrong, in one example from 12 to 10 units with one wrong answer. The paper proves the lowest possible cost when any swap of yes and no affects all tests alike."
looking_for:
  - champion
  - reviews
research_time: 4h 09m
revisions:
  - revision: 1
    date: 2026-12-17
    fmr_version: 0.5.38
    note: Initial preprint release.
  - revision: 2
    date: 2026-12-17
    fmr_version: 0.5.39
    note: "Proof review restated the lower-bound arguments more precisely, and the supplement now maps the paper to its proof steps."
  - revision: 3
    date: 2026-12-18
    fmr_version: 0.5.46
    note: "A direct search on the marked circle now confirms the adaptive budgets, and the paper compares its result with two related works and poses two open questions."
links:
  explanation: https://cognitevo.aron-homberg.de/?paper=binary-probes
  sources: https://cognitevo.aron-homberg.de/?sources=binary-probes
  html: https://cognitevo.aron-homberg.de/papers/binary-probes/paper.html
  pdf: https://cognitevo.aron-homberg.de/papers/binary-probes/paper.pdf
  zip: https://cognitevo.aron-homberg.de/papers/binary-probes.zip
  bibtex: https://cognitevo.aron-homberg.de/papers/binary-probes/citation.bib
  question_in_paper: "https://cognitevo.aron-homberg.de/papers/binary-probes/paper.pdf#page=2"
  claim: https://cognitevo.aron-homberg.de/?claim=binary-probes
  review: https://cognitevo.aron-homberg.de/?review=binary-probes
keywords: binary probes probe pairs polarity adversarial errors adaptive adaptation nonadaptive decision theory coding cost signal sensor optimization noisy noise optimal testing algorithms Z3
references:
  - id: Maharjan2022
    role: Related method
    title: Complexity of Fault Tolerant Query Complexity
    authors:
      - Ramita Maharjan
      - Thomas Watson
    date: 2022-12-14
    date_type: publication
    venue: "FSTTCS 2022, LIPIcs 250, 26:1–26:11"
    locator: "Section 2, Lemma 2 and Observation 3, pp. 26:2–26:3"
    url: "https://drops.dagstuhl.de/storage/00lipics/lipics-vol250-fsttcs2022/LIPIcs.FSTTCS.2022.26/LIPIcs.FSTTCS.2022.26.pdf#page=2"
    doi: 10.4230/LIPIcs.FSTTCS.2022.26
    description: Lemma 2 repeats a test until one answer wins and then updates the remaining error budget. It counts queries at equal cost.
  - id: Kenyon1990
    role: Fault model
    title: On Evaluating Boolean Functions with Unreliable Tests
    authors:
      - Claire Kenyon
      - Andrew Chi-Chih Yao
    date: "1990-03"
    date_type: journal issue
    venue: "International Journal of Foundations of Computer Science 1(1), 1–10"
    locator: Bounded total number of faulty tests
    url: https://doi.org/10.1142/S0129054190000023
    doi: 10.1142/S0129054190000023
    description: Allows a bounded total number of wrong test answers.
  - id: Hamming1950
    role: Distance criterion
    title: Error Detecting and Error Correcting Codes
    authors:
      - Richard W. Hamming
    date: "1950-04"
    date_type: journal issue
    venue: "Bell System Technical Journal 29(2), 147–160"
    locator: Separation of words in the presence of errors
    url: https://doi.org/10.1002/j.1538-7305.1950.tb00463.x
    doi: 10.1002/j.1538-7305.1950.tb00463.x
    description: Explains how much separation is needed to correct errors in a fixed list.
  - id: Dagan2021
    role: Related search game
    title: "The Entropy of Lies: Playing Twenty Questions with a Liar"
    authors:
      - Yuval Dagan
      - Yuval Filmus
      - Daniel Kane
      - Shay Moran
    date: 2021-02-04
    date_type: publication
    venue: "12th Innovations in Theoretical Computer Science Conference (ITCS 2021), LIPIcs 185, 1:1–1:16"
    locator: "§2, p. 1:7"
    url: https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2021.1
    doi: 10.4230/LIPIcs.ITCS.2021.1
    description: "Also permits a bounded number of lies, but minimizes the expected number of questions to find a hidden element instead of a worst-case price."
  - id: Lenz2023
    role: Related codes
    title: Function-Correcting Codes
    authors:
      - Andreas Lenz
      - Rawad Bitar
      - Antonia Wachter-Zeh
      - Eitan Yaakobi
    date: "2023-09"
    date_type: publication
    venue: "IEEE Transactions on Information Theory 69(9), 5604–5618"
    locator: Definition 1
    url: https://doi.org/10.1109/TIT.2023.3279768
    doi: 10.1109/TIT.2023.3279768
    description: Requires the same separation for different function values. Its encoder appends redundancy to a message; here the available probes determine the possible answer words.
---

# Minimum-cost binary identification with unknown polarity

*Preprint · Information theory · Rev. 3 · 18 Dec 2026 · FMR v0.5.38 · 4h 09m average research time per paper*

[Claim primary authorship](https://cognitevo.aron-homberg.de/?claim=binary-probes) · [File a review](https://cognitevo.aron-homberg.de/?review=binary-probes)

**What is the cheapest way to discover the truth?**

## Problem statement

We want to find out which of two known situations is true, for example which way a pattern on a circle turns. Every yes-or-no test has a price, yes and no may be swapped without our knowing, and a few answers may be wrong. Can choosing each test after seeing the earlier answers make a guaranteed correct decision cheaper than a list of tests fixed in advance?

Aron Homberg · 16 Dec 2026

## Proven answer

Choosing each test after the earlier answers can lower the cost of a guaranteed decision when answers may be wrong, in one example from 12 to 10 units with one wrong answer. The paper proves the lowest possible cost when any swap of yes and no affects all tests alike.

## Revision history

- **Rev. 1 · FMR v0.5.38** · 17 Dec 2026: Initial preprint release.
- **Rev. 2 · FMR v0.5.39** · 17 Dec 2026: Proof review restated the lower-bound arguments more precisely, and the supplement now maps the paper to its proof steps.
- **Rev. 3 · FMR v0.5.46** · 18 Dec 2026: A direct search on the marked circle now confirms the adaptive budgets, and the paper compares its result with two related works and poses two open questions.

## Explained step by step

### 1. A pattern on a circle

Imagine a circle with 1,180 positions and a pattern of 20 dots on it. It is the pattern from [“The maximum packing of the Singer tile C59 is 24”](../singer-c59/prospect.md).

![The 20 dots of the pattern C59 on a circle with 1,180 positions.](../../assets/explain/binary-probes-1.svg)

*The 20 dots of the pattern C59 on a circle with 1,180 positions.*

### 2. Which way?

This time, I can turn the pattern, but I do not know which way it turns.

Forward or backward: that is the truth I want to discover. But I cannot see the circle as a whole.

![The pattern turns forward or backward: two known possibilities.](../../assets/explain/binary-probes-2.svg)

*The pattern turns forward or backward: two known possibilities.*

### 3. One reading at a time

All I have is a sensor that looks at one position and answers yes or no: is a dot there?

I choose how far to turn the pattern and which position to read. If a forward turn would put a dot there and a backward turn would not, the answer reveals the truth. With perfect answers, one such reading would settle it.

![Positions −4 to 5 before and after a turn by one. At position 1 the sensor answers yes if the turn went forward and no if it went backward.](../../assets/explain/binary-probes-3.svg)

*Positions −4 to 5 before and after a turn by one. At position 1 the sensor answers yes if the turn went forward and no if it went backward.*

### 4. Three complications

There are three complications.

- The sensor's interpretation of yes and no might be reversed.
- Up to a fixed number of measurements may be wrong.
- Every measurement costs something.

![Yes and no may be swapped, up to a fixed number of readings may be wrong, and every reading has a price: 1, plus the number of positions turned, plus the number of the position read.](../../assets/explain/binary-probes-4.svg)

*Yes and no may be swapped, up to a fixed number of readings may be wrong, and every reading has a price: 1, plus the number of positions turned, plus the number of the position read.*

### 5. The cheapest pair

Which measurements should I perform, in which order, and how much must I spend to guarantee the correct answer?

> With the help of Cognitevo, I developed a mathematical strategy that establishes the minimum necessary cost under precisely defined conditions.

![Without wrong readings, two suffice. Position 0 without a turn costs 1 and shows a dot either way, which reveals a swap of yes and no. Position 1 after a turn by one costs 3 and differs between the directions.](../../assets/explain/binary-probes-5.svg)

*Without wrong readings, two suffice. Position 0 without a turn costs 1 and shows a dot either way, which reveals a swap of yes and no. Position 1 after a turn by one costs 3 and differs between the directions.*

### 6. 12 or 10 units

In one example, allowing for a single incorrect measurement, I obtained the following result.

| Measurement strategy | Minimum worst-case cost |
| --- | ---: |
| Decide every measurement in advance | 12 units |
| Choose each measurement based on previous results | 10 units |

Both strategies guarantee the correct answer. The adaptive strategy requires 16.7% less budget in the worst case.

![Worst-case cost when one reading may be wrong. A cheapest plan fixed in advance repeats the cheapest pair three times.](../../assets/explain/binary-probes-6.svg)

*Worst-case cost when one reading may be wrong. A cheapest plan fixed in advance repeats the cheapest pair three times.*

### 7. Why adapting helps

The reason is surprisingly intuitive. If two identical measurements produce different results, I know that the one possible error has already occurred. I can use that knowledge to simplify the remaining investigation.

I also proved that no cheaper strategy can provide the same guarantee under those conditions.

![The adaptive strategy of the paper. Each branch follows one sequence of answers, and the figures give its cost. If the first two readings disagree, the one wrong answer has occurred.](../../assets/explain/binary-probes-7.svg)

*The adaptive strategy of the paper. Each branch follows one sequence of answers, and the figures give its cost. If the first two readings disagree, the one wrong answer has occurred.*

### 8. Real-life applications

The result applies wherever one of two known situations must be identified with paid yes-or-no tests, when all answers may be inverted alike and up to a fixed number may be wrong:

- **Motion control:** a motor turns an encoder disc with a pattern of marks, as in this example, and a sensor reads one position. If the motor returns to its start after each test, the result gives the cheapest test turns that still prove which way it turns, even if the sensor's signal is inverted and a reading glitches.
- **Digital communications:** a radio receiver may see every bit inverted, a known ambiguity of the signal's phase, and noise flips a few bits. To tell which of two known messages arrived, the cheapest fixed transmission pairs a known reference symbol with a distinguishing one and repeats the pair three times when one bit may flip.

![Direct applications in motion control and digital communications.](../../assets/explain/binary-probes-8.svg)

*Direct applications in motion control and digital communications.*

## Problem origins

### Minimum-cost binary identification with unknown polarity

#### Optimization problem

Which of two known situations is true, for example which way a pattern on a circle turns? Every yes-or-no test has a price, yes and no may be swapped without our knowing, and a few answers may be wrong. What is the cheapest way to reach a guaranteed correct decision?

This question grew out of the calibration problem in Aron Homberg's research draft Disjoint Singer difference sets (16 December 2026, §7, Conditional result 6). Historical priority for this exact optimization problem remains unconfirmed.

#### Result in this preprint

When every answer is right, the cheapest guarantee is a pair of tests affected by the same swap of yes and no. One has a known true answer and serves as a reference, and the other tells the two possibilities apart. If up to e answers can be wrong, a cheapest fixed list repeats this pair 2e + 1 times. This holds for any number of test groups, each with its own possible swap. For a single group, §§4–5 also give the exact cost when each test can depend on earlier answers.

[View the question in the paper (PDF)](paper.pdf#page=2)

### Related work

- **Related method** · Published 14 December 2022  
  [Complexity of Fault Tolerant Query Complexity](https://drops.dagstuhl.de/storage/00lipics/lipics-vol250-fsttcs2022/LIPIcs.FSTTCS.2022.26/LIPIcs.FSTTCS.2022.26.pdf#page=2)  
  Ramita Maharjan and Thomas Watson  
  FSTTCS 2022, LIPIcs 250, 26:1–26:11 · Section 2, Lemma 2 and Observation 3, pp. 26:2–26:3  
  Lemma 2 repeats a test until one answer wins and then updates the remaining error budget. It counts queries at equal cost.  
  DOI [10.4230/LIPIcs.FSTTCS.2022.26](https://doi.org/10.4230/LIPIcs.FSTTCS.2022.26)
- **Fault model** · Published March 1990  
  [On Evaluating Boolean Functions with Unreliable Tests](https://doi.org/10.1142/S0129054190000023)  
  Claire Kenyon and Andrew Chi-Chih Yao  
  International Journal of Foundations of Computer Science 1(1), 1–10 · Bounded total number of faulty tests  
  Allows a bounded total number of wrong test answers.  
  DOI [10.1142/S0129054190000023](https://doi.org/10.1142/S0129054190000023)
- **Distance criterion** · Published April 1950  
  [Error Detecting and Error Correcting Codes](https://doi.org/10.1002/j.1538-7305.1950.tb00463.x)  
  Richard W. Hamming  
  Bell System Technical Journal 29(2), 147–160 · Separation of words in the presence of errors  
  Explains how much separation is needed to correct errors in a fixed list.  
  DOI [10.1002/j.1538-7305.1950.tb00463.x](https://doi.org/10.1002/j.1538-7305.1950.tb00463.x)
- **Related search game** · Published 4 February 2021  
  [The Entropy of Lies: Playing Twenty Questions with a Liar](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2021.1)  
  Yuval Dagan, Yuval Filmus, Daniel Kane, and Shay Moran  
  12th Innovations in Theoretical Computer Science Conference (ITCS 2021), LIPIcs 185, 1:1–1:16 · §2, p. 1:7  
  Also permits a bounded number of lies, but minimizes the expected number of questions to find a hidden element instead of a worst-case price.  
  DOI [10.4230/LIPIcs.ITCS.2021.1](https://doi.org/10.4230/LIPIcs.ITCS.2021.1)
- **Related codes** · Published September 2023  
  [Function-Correcting Codes](https://doi.org/10.1109/TIT.2023.3279768)  
  Andreas Lenz, Rawad Bitar, Antonia Wachter-Zeh, and Eitan Yaakobi  
  IEEE Transactions on Information Theory 69(9), 5604–5618 · Definition 1  
  Requires the same separation for different function values. Its encoder appends redundancy to a message; here the available probes determine the possible answer words.  
  DOI [10.1109/TIT.2023.3279768](https://doi.org/10.1109/TIT.2023.3279768)

## License

The paper is licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
