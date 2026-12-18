---
schema: fmr-paper-prospect/2
slug: singer-c59
title: "The maximum packing of the Singer tile C59 is 24"
subtitle: "Coincident projections and the classification of maximum packings"
author: "Aron Homberg"
type: preprint
domain: combinatorics
field: Combinatorics
subfield: "Difference sets"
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
    path: supplement/prospect/singer-c59-1.svg
    sha256: "ad2cd04f046edb1cd3de8d8b6e7c1215ca8c620f1440b270a12959743f0465d8"
  - step: 2
    path: supplement/prospect/singer-c59-2.svg
    sha256: "8f22f350e5677b49220deb1dc3e7bb8e01f5eb1d7734452bed798eb76725c04c"
  - step: 3
    path: supplement/prospect/singer-c59-3.svg
    sha256: "15ba8dd2974ab40df33d6dd48f2adc5e36312c9a702e4275bdf0d5fc5841f766"
  - step: 4
    path: supplement/prospect/singer-c59-4.svg
    sha256: "b70a993ac006d84a0231b7de289648612b61c6707fa0d445b41e7644e1b7d57f"
  - step: 5
    path: supplement/prospect/singer-c59-5.svg
    sha256: "47d504011ba998b76cf55e8b3c30f4319f16132a6926facf4d9593e6031251df"
  - step: 6
    path: supplement/prospect/singer-c59-6.svg
    sha256: "99ea27943ee9498172b0a9eff1bac9ead849cadcb4d90fd21b7e706f3e00044e"
question: "How many copies of a 20-dot pattern fit around a ring without overlapping?"
context: "A Singer difference set is a set of marks on a ring of positions in which every distance between two marks occurs exactly once. James Singer constructed such sets in 1938. The Singer tile $C_{59}$ condenses the set of order $59$, with $60$ marks on a ring of $3{,}541$ positions, into $20$ marks on a ring of $1{,}180$. A packing places turned copies of the tile on that ring so that no position is used twice."
problem:
  heading: "The packing problem"
  origin: "In 2024 Vedran Krčadinac listed the covering question for order 59 as open. Each block contains 60 marks on a ring of 3,541 positions. A complete cover would force each pattern to have a label sum divisible by 3,541. Grouping the nonzero positions in triples then turns these patterns into shifts of C59. A cover would need 59 copies, so the maximum of 24 rules it out. The author traces the follow-up question about a 25th copy to page 3 of his research note Disjunkte Singer-Differenzmengen, dated 16 December 2026."
  stated_by: "Vedran Krčadinac"
  institution: "University of Zagreb"
  date: "2024-09-19"
  url: "https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43"
  intro: "Picture a ring of $1{,}180$ positions, like a clock face with $1{,}180$ ticks. A fixed pattern puts dots on $20$ of them. You may turn the pattern to any starting position and place another copy, but no position may get two dots. How many copies fit at once?"
  statement: "Can $59$ classical Singer blocks of order $59$ cover the $3{,}540$ nonzero positions exactly once?"
answer: "Exactly $24$ copies fit. They cover $480$ of the $1{,}180$ positions and leave $700$ free, yet no 25th copy fits, however the others are arranged. This rules out a perfect cover, which would need $59$ copies."
applications_lead: "Algorithms for collision-free access patterns, where several users repeat one fixed pattern in a shared cycle and must never claim the same slot:"
applications:
  - field: "Wireless networks"
    text: "At most $24$ sensors that each transmit in this pattern can share one radio channel of $1{,}180$ time slots without a single collision."
  - field: "Real-time computing"
    text: "At most $24$ periodic tasks that need a processor in this pattern can share one processor without ever competing for it."
  - field: "Production scheduling"
    text: "At most $24$ machines that need a shared tool in this pattern can use it without ever waiting for each other."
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
    note: "The Lean kernel now checks the whole maximum, so the proof no longer relies on native evaluation by the Lean compiler."
  - revision: 3
    date: "2026-12-18"
    fmr_version: "0.5.46"
    note: "This edition explains the reduction to 20 marks, compares search methods, reports verification costs and asks when the ordering rule generalizes."
links:
  explanation: "https://cognitevo.aron-homberg.de/?paper=singer-c59"
  sources: "https://cognitevo.aron-homberg.de/?sources=singer-c59"
  html: "https://cognitevo.aron-homberg.de/papers/singer-c59/paper.html"
  pdf: "https://cognitevo.aron-homberg.de/papers/singer-c59/paper.pdf"
  zip: "https://cognitevo.aron-homberg.de/papers/singer-c59.zip"
  bibtex: "https://cognitevo.aron-homberg.de/papers/singer-c59/supplement/citation.bib"
  question_in_paper: "https://cognitevo.aron-homberg.de/papers/singer-c59/paper.pdf#page=2"
  claim: "https://cognitevo.aron-homberg.de/?claim=singer-c59"
  review: "https://cognitevo.aron-homberg.de/?review=singer-c59"
keywords: "Singer C59 C 59 cyclic packing shifts translates disjoint difference sets circular symmetry optimization 24 enumeration Z3 8260 optimal packings nine classes full tiling"
references:
  - id: Krcadinac2024
    role: "Original covering question"
    title: "Mosaics of projective planes"
    authors:
      - "Vedran Krčadinac"
    date: "2024-09-19"
    date_type: presentation
    venue: "5th Croatian Combinatorial Days, Zagreb"
    locator: "Slide 32 of 33, PDF p. 43, row q = 59"
    url: "https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43"
    doi_status: "No DOI located for the presentation"
    institution: "University of Zagreb"
    description: "The table marks the order-59 tiling with a question mark. It gives no proposed maximum."
  - id: Custic2015
    role: Method
    title: "Tiling Groups with Difference Sets"
    authors:
      - "Ante Ćustić"
      - "Vedran Krčadinac"
      - "Yue Zhou"
    date: "2015-06-22"
    date_type: publication
    venue: "The Electronic Journal of Combinatorics 22(2), P2.56"
    locator: "Theorem 13, p. 9, and the order-17 example, p. 10"
    url: "https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56"
    doi: "10.37236/5157"
    description: "Converts multiplication of difference sets to shifts in a smaller cyclic group. It gives tilings at orders 2, 5 and 8 and a maximum of 14 copies at order 17."
  - id: Tabak2018
    role: "Full tiling"
    title: "Normalized difference set tiling conjecture"
    authors:
      - "Kristijan Tabak"
    date: "2018"
    date_type: "journal year"
    venue: "Journal of Combinatorial Designs 26(10), 505-513"
    locator: "Normalization for odd group order and difference multiplicity one"
    url: "https://doi.org/10.1002/jcd.21606"
    doi: "10.1002/jcd.21606"
    description: "In this cyclic group every block in a complete tiling must have sum zero."
  - id: Singer1938
    role: Construction
    title: "A theorem in finite projective geometry and some applications to number theory"
    authors:
      - "James Singer"
    date: "1938-05"
    date_type: "journal issue"
    venue: "Transactions of the American Mathematical Society 43(3), 377-385"
    locator: "Classical construction"
    url: "https://doi.org/10.1090/S0002-9947-1938-1501951-4"
    doi: "10.1090/S0002-9947-1938-1501951-4"
    description: "Supplies the classical family of cyclic patterns."
  - id: haemers2021
    role: "Spectral bound"
    title: "Hoffman's ratio bound"
    authors:
      - "Willem H. Haemers"
    date: "2021"
    date_type: publication
    venue: "Linear Algebra and its Applications"
    locator: "pp. 215-219"
    url: "https://doi.org/10.1016/j.laa.2021.02.010"
    description: "Explains the eigenvalue bound used for comparison."
    doi: "10.1016/j.laa.2021.02.010"
  - id: decorte2013
    role: "Fourier bound"
    title: "Fourier analysis on finite groups and the Lovász theta-number of Cayley graphs"
    authors:
      - "Evan DeCorte"
      - "David de Laat"
      - "Frank Vallentin"
    date: "2013"
    date_type: preprint
    venue: arXiv
    locator: "Theorem 2"
    url: "https://arxiv.org/abs/1307.5703"
    description: "Explains how to exploit symmetry when computing a graph bound."
    doi: "10.48550/arXiv.1307.5703"
  - id: schrijver1979
    role: "Graph bounds"
    title: "A comparison of the Delsarte and Lovász bounds"
    authors:
      - "Alexander Schrijver"
    date: "1979"
    date_type: publication
    venue: "IEEE Transactions on Information Theory"
    locator: "pp. 425-429"
    url: "https://doi.org/10.1109/TIT.1979.1056072"
    description: "Compares linear programming and theta bounds."
    doi: "10.1109/TIT.1979.1056072"
  - id: prosser2012
    role: "Search baseline"
    title: "Exact Algorithms for Maximum Clique: A Computational Study"
    authors:
      - "Patrick Prosser"
    date: "2012"
    date_type: publication
    venue: Algorithms
    locator: "Sections 2.4.1 and 4.3"
    url: "https://doi.org/10.3390/a5040545"
    description: "Describes the maximum-clique search used for comparison."
    doi: "10.3390/a5040545"
  - id: lean2026
    role: "Proof checking"
    title: "The Lean Language Reference"
    authors:
      - Lean
    date: "2026-12-17"
    date_type: accessed
    venue: "Lean documentation"
    locator: "Tactic Reference, decide +kernel"
    url: "https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/"
    description: "Documents the proof-checking evaluation used in the supplement."
verification: "The Lean proof assistant checks how the classical construction gives the 20 marks, that the displayed 24 copies fit and that 25 cannot fit. A separate computation counts 8,260 maximum packings. They fall into nine classes up to rotation, or eight if we also identify reflected sets of starting positions."
scope: "The number 24 applies to shifts of this particular tile. In the original problem it bounds the classical blocks whose labels sum to zero modulo 3,541. Moving those larger blocks independently without the sum condition gives a different packing problem."
open_questions:
  - "For which other Singer tiles does a nonzero multiplier minimizing the distance sum in (11) also minimize the total prefix count at one above the maximum packing size?"
example_files:
  - examples/check_singer.py
---

# The maximum packing of the Singer tile C59 is 24

*Aron Homberg · Preprint · Combinatorics · Revision 3 · 2026-12-18*

[Read the paper](paper.pdf) · [Interactive edition](paper.html)

**How many copies of a 20-dot pattern fit around a ring without overlapping?**

## Context

A Singer difference set is a set of marks on a ring of positions in which every distance between two marks occurs exactly once. James Singer constructed such sets in 1938. The Singer tile $C_{59}$ condenses the set of order $59$, with $60$ marks on a ring of $3{,}541$ positions, into $20$ marks on a ring of $1{,}180$. A packing places turned copies of the tile on that ring so that no position is used twice.

## The packing problem

Picture a ring of $1{,}180$ positions, like a clock face with $1{,}180$ ticks. A fixed pattern puts dots on $20$ of them. You may turn the pattern to any starting position and place another copy, but no position may get two dots. How many copies fit at once?

## Proven answer

Exactly $24$ copies fit. They cover $480$ of the $1{,}180$ positions and leave $700$ free, yet no 25th copy fits, however the others are arranged. This rules out a perfect cover, which would need $59$ copies.

## Explained step by step

### 1. One pattern on a ring

Picture a ring of $1{,}180$ positions, numbered $0$ to $1{,}179$ like the ticks of a huge clock. A fixed pattern called $C_{59}$ puts dots on $20$ of them: at $0$, $52$, $141$ and $17$ more places. It comes from a classical construction by James Singer.

We may turn the pattern to any starting position and place a copy, as long as no position gets two dots. How many copies fit at once? If $59$ fit, they would cover every position exactly once. Whether such a perfect cover exists was an open question.

![A ring of 1,180 positions with 20 unevenly spaced dots. Position 0 is at the top, the next dots are at 52 and 141.](supplement/prospect/singer-c59-1.svg)

**Figure 1.** The $20$ dots of the pattern. Every copy keeps exactly these gaps.

### 2. Turn a copy

Turning the pattern by $13$ moves every dot $13$ positions on: $0$ goes to $13$, $52$ to $65$, and so on. None of the $20$ new dots lands on an old one, so this copy fits. Turning by $52$ fails: the dot from $0$ lands on $52$, which is taken.

This shows the key rule. Two copies collide exactly when the distance between their starts equals the distance between two dots of the pattern. Of the $1{,}179$ possible distances, $326$ are forbidden.

![Positions 0 to 200 shown three times: the pattern, a copy turned by 13 that shares no position with it, and a copy turned by 52 that hits the dot at 52.](supplement/prospect/singer-c59-2.svg)

**Figure 2.** A turn by $13$ fits. A turn by $52$ makes the copy hit the original at position $52$.

### 3. Place 24 copies

Start copies at $0$, $13$, $34$, $44$, $264$ and $274$. Then repeat each of these six starts a quarter turn later, $295$ positions on, and again at $590$ and $885$. That makes $24$ copies. A computer checks all $276$ pairs of copies: no two share a position.

Together the copies cover $480$ positions. That leaves $700$ free, which looks like plenty of room for a 25th copy of just $20$ dots.

![A grid of 20 rows and 59 columns with 480 squares in six colors and 700 empty positions. Each band of five rows repeats the first.](supplement/prospect/singer-c59-3.svg)

**Figure 3.** The ring cut open into $20$ rows of $59$ positions. Each color is one of the six starts. The four bands of five rows look alike, because every start repeats a quarter turn later.

### 4. Try a 25th copy

A 25th copy needs $20$ free positions at exactly the pattern's distances. We try all $1{,}180$ turns. The best one, a turn by $125$, finds $17$ of its $20$ positions free. The other three, $448$, $559$ and $610$, are taken. No turn hits fewer than three taken positions.

Could a different arrangement of the first $24$ copies leave room for a 25th?

![The same grid in grey with 17 blue rings on free positions and red crosses on the taken positions 448, 559 and 610.](supplement/prospect/singer-c59-4.svg)

**Figure 4.** The best attempt at a 25th copy next to these $24$: $17$ dots land on free positions, $3$ on taken ones.

### 5. Sort by shadows

Trying every choice of $25$ starts would take forever: there are more than $10^{50}$ of them. So the search follows a clever order. First, turning a whole arrangement changes nothing, so one copy may start at $0$.

Second, each start gets a shadow on a smaller ring of $295$ positions: multiply the start by $11$ and keep the remainder after dividing by $295$. Starts a quarter turn apart, such as $0$, $295$, $590$ and $885$, share a shadow. Our $24$ copies come in six such groups of four. So a shared shadow must not count as a collision. Only the big ring decides that.

![On the big ring, starts 0, 295, 590 and 885 sit a quarter turn apart. Curves lead all four to position 0 on a small ring of 295 positions, where the six shadows of the 24 copies are 0, 64, 79, 143, 189 and 249.](supplement/prospect/singer-c59-5.svg)

**Figure 5.** Four starts a quarter turn apart share one shadow. The search keeps them together. The factor $11$ makes the search shorter than any other factor does.

### 6. Check every arrangement

A counting argument shows that any $25$ copies can be turned so that one starts at $0$ and the others follow an even schedule: copy number $i$, counted from that one, has its shadow no later than position $11.8 \times i$. It works like the puzzle of a circular road with gas stations, where some station always lets you drive all the way round.

The computer adds copies one at a time, keeping only those that meet the schedule and collide with nothing. $1{,}488$ partial arrangements reach $21$ copies, $254$ reach $22$, $32$ reach $23$ and $3$ reach $24$. None reaches $25$. So $24$ is the maximum. The Lean proof assistant checks this result.

![Bars for 21, 22, 23, 24 and 25 copies with 1,488, 254, 32, 3 and no surviving partial arrangements.](supplement/prospect/singer-c59-6.svg)

**Figure 6.** How many partial arrangements survive the search with $21$ to $25$ copies. The count drops to zero at $25$.

## Why the conclusion holds

If a packing of 25 existed, the proof shows that we could choose one of its starts as zero. From there, the successive shadows would stay within explicit spacing limits. This lets the search discard whole branches while preserving at least one ordering of every possible solution. The empty last level gives the upper bound. The 24 copies in step 3 give the matching lower bound. Add `--exhaustive` to the command below to repeat the search.

**Check the example** · Run [`python3 examples/check_singer.py`](examples/check_singer.py) from the paper folder. The script uses only the Python standard library.

## Where this could help

Algorithms for collision-free access patterns, where several users repeat one fixed pattern in a shared cycle and must never claim the same slot:

- **Wireless networks:** At most $24$ sensors that each transmit in this pattern can share one radio channel of $1{,}180$ time slots without a single collision.
- **Real-time computing:** At most $24$ periodic tasks that need a processor in this pattern can share one processor without ever competing for it.
- **Production scheduling:** At most $24$ machines that need a shared tool in this pattern can use it without ever waiting for each other.

### Can a receiver take one more sensor?

Imagine sensors sharing one receiver. Each sensor sends 20 short bursts in a repeating cycle of 1,180 time slots. Its firmware fixes the gaps between bursts. An installer can choose when the sequence starts.

If the bursts use precisely this pattern and each fills one slot, a 25th sensor cannot share the receiver without a collision. Even resetting all the start times will fail. The installer could change the pattern or add a channel.

This example assumes synchronized slots and perfect timing. A different burst pattern or a receiver that can separate simultaneous signals changes the calculation.

## What the proof covers

The Lean proof assistant checks how the classical construction gives the 20 marks, that the displayed 24 copies fit and that 25 cannot fit. A separate computation counts 8,260 maximum packings. They fall into nine classes up to rotation, or eight if we also identify reflected sets of starting positions.

The number 24 applies to shifts of this particular tile. In the original problem it bounds the classical blocks whose labels sum to zero modulo 3,541. Moving those larger blocks independently without the sum condition gives a different packing problem.

## Open questions

1. For which other Singer tiles does minimizing the distance score in equation (11) also minimize the number of partial arrangements checked when excluding one copy above the maximum?

## Problem origins

Can 59 classical Singer blocks of order 59 cover the 3,540 nonzero positions exactly once?

In 2024 Vedran Krčadinac listed the covering question for order 59 as open. Each block contains 60 marks on a ring of 3,541 positions. A complete cover would force each pattern to have a label sum divisible by 3,541. Grouping the nonzero positions in triples then turns these patterns into shifts of C59. A cover would need 59 copies, so the maximum of 24 rules it out. The author traces the follow-up question about a 25th copy to page 3 of his research note Disjunkte Singer-Differenzmengen, dated 16 December 2026.

[Vedran Krčadinac](https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43) · 2024-09-19

[See the question in the paper](paper.pdf#page=2)

### Sources

**Original covering question** · [Mosaics of projective planes](https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43)  
Vedran Krčadinac · 5th Croatian Combinatorial Days, Zagreb · 2024-09-19 · Slide 32 of 33, PDF p. 43, row q = 59  
The table marks the order-59 tiling with a question mark. It gives no proposed maximum.

**Method** · [Tiling Groups with Difference Sets](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56)  
Ante Ćustić, Vedran Krčadinac, Yue Zhou · The Electronic Journal of Combinatorics 22(2), P2.56 · 2015-06-22 · Theorem 13, p. 9, and the order-17 example, p. 10 · DOI 10.37236/5157  
Converts multiplication of difference sets to shifts in a smaller cyclic group. It gives tilings at orders 2, 5 and 8 and a maximum of 14 copies at order 17.

**Full tiling** · [Normalized difference set tiling conjecture](https://doi.org/10.1002/jcd.21606)  
Kristijan Tabak · Journal of Combinatorial Designs 26(10), 505-513 · 2018 · Normalization for odd group order and difference multiplicity one · DOI 10.1002/jcd.21606  
In this cyclic group every block in a complete tiling must have sum zero.

**Construction** · [A theorem in finite projective geometry and some applications to number theory](https://doi.org/10.1090/S0002-9947-1938-1501951-4)  
James Singer · Transactions of the American Mathematical Society 43(3), 377-385 · 1938-05 · Classical construction · DOI 10.1090/S0002-9947-1938-1501951-4  
Supplies the classical family of cyclic patterns.

**Spectral bound** · [Hoffman's ratio bound](https://doi.org/10.1016/j.laa.2021.02.010)  
Willem H. Haemers · Linear Algebra and its Applications · 2021 · pp. 215-219 · DOI 10.1016/j.laa.2021.02.010  
Explains the eigenvalue bound used for comparison.

**Fourier bound** · [Fourier analysis on finite groups and the Lovász theta-number of Cayley graphs](https://arxiv.org/abs/1307.5703)  
Evan DeCorte, David de Laat, Frank Vallentin · arXiv · 2013 · Theorem 2 · DOI 10.48550/arXiv.1307.5703  
Explains how to exploit symmetry when computing a graph bound.

**Graph bounds** · [A comparison of the Delsarte and Lovász bounds](https://doi.org/10.1109/TIT.1979.1056072)  
Alexander Schrijver · IEEE Transactions on Information Theory · 1979 · pp. 425-429 · DOI 10.1109/TIT.1979.1056072  
Compares linear programming and theta bounds.

**Search baseline** · [Exact Algorithms for Maximum Clique: A Computational Study](https://doi.org/10.3390/a5040545)  
Patrick Prosser · Algorithms · 2012 · Sections 2.4.1 and 4.3 · DOI 10.3390/a5040545  
Describes the maximum-clique search used for comparison.

**Proof checking** · [The Lean Language Reference](https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/)  
Lean · Lean documentation · 2026-12-17 · Tactic Reference, decide +kernel  
Documents the proof-checking evaluation used in the supplement.

## Revision history

- **Revision 1** · 2026-12-17 · FMR v0.5.38 · Initial preprint release.

- **Revision 2** · 2026-12-17 · FMR v0.5.39 · The Lean kernel now checks the whole maximum, so the proof no longer relies on native evaluation by the Lean compiler.

- **Revision 3** · 2026-12-18 · FMR v0.5.46 · This edition explains the reduction to 20 marks, compares search methods, reports verification costs and asks when the ordering rule generalizes.

**Research time** · 4h 09m. Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured.

**AI disclosure** · The author used OpenAI GPT-6.3 Astra Pro with the Formal Metaframework for Reasoning (FMR) v0.5.38 for the original work and OpenAI Codex (GPT-6) for proof review and revision.

[Champion this preprint](https://cognitevo.aron-homberg.de/?claim=singer-c59) · [File a review](https://cognitevo.aron-homberg.de/?review=singer-c59)

## License

The paper is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
