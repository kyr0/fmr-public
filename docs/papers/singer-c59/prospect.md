---
schema: fmr-paper-prospect/1
slug: singer-c59
title: The maximum packing of the Singer tile C59 is 24
subtitle: Coincident projections and the classification of maximum packings
author: Aron Homberg
type: preprint
license: CC-BY-4.0
domain: combinatorics
field: Combinatorics
date: 2026-12-18
revision: 3
fmr_version_used: 0.5.38
question: How many times can a pattern fit on a circle?
problem:
  heading: Open problem statement
  origin: Follow-up to a documented open case
  statement: "Classical Singer patterns mark 60 of 3,541 positions on a circle so that every clockwise distance between marks occurs exactly once. Can 59 of them cover every position except zero without overlapping?"
  stated_by: Vedran Krčadinac
  institution: University of Zagreb
  date: 2024-09-19
  url: "https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43"
answer: "A full cover is impossible. The problem reduces to fitting 59 rotated copies of a pattern of 20 marks on a smaller circle of 1,180 positions, and the Lean kernel verifies that at most 24 fit."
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
    note: "The Lean kernel now checks the whole maximum, so the proof no longer relies on native evaluation by the Lean compiler."
  - revision: 3
    date: 2026-12-18
    fmr_version: 0.5.46
    note: "Lean now also checks the construction from a cubic field and its reduction to the twenty marks, and new sections cover the tiling question, graph bounds and run times."
links:
  explanation: https://cognitevo.aron-homberg.de/?paper=singer-c59
  sources: https://cognitevo.aron-homberg.de/?sources=singer-c59
  html: https://cognitevo.aron-homberg.de/papers/singer-c59/paper.html
  pdf: https://cognitevo.aron-homberg.de/papers/singer-c59/paper.pdf
  zip: https://cognitevo.aron-homberg.de/papers/singer-c59.zip
  bibtex: https://cognitevo.aron-homberg.de/papers/singer-c59/supplement/citation.bib
  question_in_paper: "https://cognitevo.aron-homberg.de/papers/singer-c59/paper.pdf#page=2"
  claim: https://cognitevo.aron-homberg.de/?claim=singer-c59
  review: https://cognitevo.aron-homberg.de/?review=singer-c59
keywords: Singer C59 C 59 cyclic packing shifts translates disjoint difference sets circular symmetry optimization 24 enumeration Z3 8260 optimal packings nine classes full tiling
references:
  - id: Krcadinac2024
    role: Open case
    title: Mosaics of projective planes
    authors:
      - Vedran Krčadinac
    date: 2024-09-19
    date_type: presentation
    venue: "5th Croatian Combinatorial Days, Zagreb"
    locator: "Slide 32 of 33, PDF p. 43, row q = 59"
    url: "https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43"
    doi_status: No DOI located for the presentation
    institution: University of Zagreb
    description: The table marks the order-59 tiling with a question mark. It gives no proposed maximum.
  - id: Custic2015
    role: Method
    title: Tiling Groups with Difference Sets
    authors:
      - Ante Ćustić
      - Vedran Krčadinac
      - Yue Zhou
    date: 2015-06-22
    date_type: publication
    venue: "The Electronic Journal of Combinatorics 22(2), P2.56"
    locator: "Theorem 13, p. 9, and the order-17 example, p. 10"
    url: https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56
    doi: 10.37236/5157
    description: "Converts multiplication of difference sets to shifts in a smaller cyclic group. It gives tilings at orders 2, 5 and 8 and a maximum of 14 copies at order 17."
  - id: Tabak2018
    role: Full tiling
    title: Normalized difference set tiling conjecture
    authors:
      - Kristijan Tabak
    date: "2018"
    date_type: journal year
    venue: "Journal of Combinatorial Designs 26(10), 505–513"
    locator: Normalization for odd group order and difference multiplicity one
    url: https://doi.org/10.1002/jcd.21606
    doi: 10.1002/jcd.21606
    description: In this cyclic group every block in a complete tiling must have sum zero.
  - id: Singer1938
    role: Construction
    title: A theorem in finite projective geometry and some applications to number theory
    authors:
      - James Singer
    date: "1938-05"
    date_type: journal issue
    venue: "Transactions of the American Mathematical Society 43(3), 377–385"
    locator: Classical construction
    url: https://doi.org/10.1090/S0002-9947-1938-1501951-4
    doi: 10.1090/S0002-9947-1938-1501951-4
    description: Supplies the classical family of cyclic patterns.
---

# The maximum packing of the Singer tile C59 is 24

*Preprint · Combinatorics · Rev. 3 · 18 Dec 2026 · FMR v0.5.38 · 4h 09m average research time per paper*

[Claim primary authorship](https://cognitevo.aron-homberg.de/?claim=singer-c59) · [File a review](https://cognitevo.aron-homberg.de/?review=singer-c59)

**How many times can a pattern fit on a circle?**

## Open problem statement

Classical Singer patterns mark 60 of 3,541 positions on a circle so that every clockwise distance between marks occurs exactly once. Can 59 of them cover every position except zero without overlapping?

[Vedran Krčadinac](https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43) · University of Zagreb · 19 Sept 2024

## Proven answer

A full cover is impossible. The problem reduces to fitting 59 rotated copies of a pattern of 20 marks on a smaller circle of 1,180 positions, and the Lean kernel verifies that at most 24 fit.

## Revision history

- **Rev. 1 · FMR v0.5.38** · 17 Dec 2026: Initial preprint release.
- **Rev. 2 · FMR v0.5.39** · 17 Dec 2026: The Lean kernel now checks the whole maximum, so the proof no longer relies on native evaluation by the Lean compiler.
- **Rev. 3 · FMR v0.5.46** · 18 Dec 2026: Lean now also checks the construction from a cubic field and its reduction to the twenty marks, and new sections cover the tiling question, graph bounds and run times.

## Explained step by step

### 1. A circle and a pattern

Imagine a circle with 1,180 equally spaced positions and a particular pattern containing 20 dots.

![The 20 dots of the pattern C59 on a circle with 1,180 positions.](../../assets/explain/singer-c59-1.svg)

*The 20 dots of the pattern C59 on a circle with 1,180 positions.*

### 2. Rotated copies

I can rotate copies of this pattern around the circle. The only rule is that no two dots may occupy the same position.

How many copies can fit?

![A copy turned by 13 positions shares no position with the original.](../../assets/explain/singer-c59-2.svg)

*A copy turned by 13 positions shares no position with the original.*

### 3. 24 copies

I found an arrangement that accommodates 24 copies.

Together, they occupy 480 positions.

![All 1,180 positions in 20 rows of 59. Each color is one of the 24 copies.](../../assets/explain/singer-c59-3.svg)

*All 1,180 positions in 20 rows of 59. Each color is one of the 24 copies.*

### 4. 700 empty positions

There are still 700 empty positions. Why can't I fit another 20 dots?

Perhaps rearranging everything would allow 25 copies. Or even 30.

![In this arrangement a 25th copy always lands on occupied positions. Even one of the best rotations, by 125, hits 3 of them (crosses).](../../assets/explain/singer-c59-4.svg)

*In this arrangement a 25th copy always lands on occupied positions. Even one of the best rotations, by 125, hits 3 of them (crosses).*

### 5. 24 is the maximum

> With the help of Cognitevo, I proved that 24 is the absolute maximum for this particular pattern, regardless of how cleverly the copies are arranged.

Anyone can follow the reasoning and check the 24 copies by hand. Ruling out a 25th copy takes a search through about 36 million cases, a job for computers: the Lean proof assistant checks it, and independent programs confirm it.

![The 480 positions of the 24 copies around the circle. The Lean kernel checks both the 24 copies and that 25 cannot fit.](../../assets/explain/singer-c59-5.svg)

*The 480 positions of the 24 copies around the circle. The Lean kernel checks both the 24 copies and that 25 cannot fit.*

### 6. Real-life applications

Wherever several users repeat this exact pattern in a shared cycle of 1,180 time slots, each from its own starting slot, the result is their exact capacity:

- **Wireless networks:** at most 24 sensors that transmit in this pattern can share one radio channel without a single collision.
- **Real-time computing:** at most 24 periodic tasks that need a processor in this pattern can run on one processor without ever competing for it.
- **Production scheduling:** at most 24 machines that need a shared tool in this pattern can use it without ever waiting for each other.

In each case, 24 is also reachable: the packing of 24 copies shows how.

![Direct applications in wireless networks, real-time computing and production scheduling.](../../assets/explain/singer-c59-6.svg)

*Direct applications in wireless networks, real-time computing and production scheduling.*

## Problem origins

### The maximum packing of the Singer tile C59 is 24

#### Open problem

Can 59 classical Singer sets of 60 marks each cover all 3,540 nonzero positions modulo 3,541 exactly once?

Vedran Krčadinac listed the order-59 tiling as unresolved. The stronger question about fitting 25 copies appears on page 3 of the research note Disjunkte Singer-Differenzmengen, dated 16 December 2026.

#### Result in this preprint

The Lean kernel verifies a maximum of 24 rotated copies of the 20-mark pattern on a circle with 1,180 positions. This rules out a full classical tiling via the reduction in §3 and Tabak's normalization theorem. The bound of 24 applies to normalized partial packings only.

[View the question in the paper (PDF)](paper.pdf#page=2)

### Sources

- **Open case** · Presented 19 September 2024  
  [Mosaics of projective planes](https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43)  
  Vedran Krčadinac  
  5th Croatian Combinatorial Days, Zagreb · Slide 32 of 33, PDF p. 43, row q = 59  
  The table marks the order-59 tiling with a question mark. It gives no proposed maximum.  
  No DOI located for the presentation.
- **Method** · Published 22 June 2015  
  [Tiling Groups with Difference Sets](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56)  
  Ante Ćustić, Vedran Krčadinac, and Yue Zhou  
  The Electronic Journal of Combinatorics 22(2), P2.56 · Theorem 13, p. 9, and the order-17 example, p. 10  
  Converts multiplication of difference sets to shifts in a smaller cyclic group. It gives tilings at orders 2, 5 and 8 and a maximum of 14 copies at order 17.  
  DOI [10.37236/5157](https://doi.org/10.37236/5157)
- **Full tiling** · Published 2018  
  [Normalized difference set tiling conjecture](https://doi.org/10.1002/jcd.21606)  
  Kristijan Tabak  
  Journal of Combinatorial Designs 26(10), 505–513 · Normalization for odd group order and difference multiplicity one  
  In this cyclic group every block in a complete tiling must have sum zero.  
  DOI [10.1002/jcd.21606](https://doi.org/10.1002/jcd.21606)
- **Construction** · Published May 1938  
  [A theorem in finite projective geometry and some applications to number theory](https://doi.org/10.1090/S0002-9947-1938-1501951-4)  
  James Singer  
  Transactions of the American Mathematical Society 43(3), 377–385 · Classical construction  
  Supplies the classical family of cyclic patterns.  
  DOI [10.1090/S0002-9947-1938-1501951-4](https://doi.org/10.1090/S0002-9947-1938-1501951-4)

## License

The paper is licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
