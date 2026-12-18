---
schema: fmr-paper-prospect/1
slug: ramsey-c4
title: The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle
subtitle: Disjoint Singer sets and a cube-root bound for every fixed number of colors
author: Aron Homberg
type: preprint
license: CC-BY-4.0
domain: graph-theory
field: Graph theory
date: 2026-12-18
revision: 3
fmr_version_used: 0.5.38
question: How efficiently can a network grow?
problem:
  heading: Open problem statement
  origin: Explicit published question and graph application
  statement: "For each fixed number of Singer patterns, three or more, are there infinitely many circle sizes where they fit without overlapping?"
  stated_by: Yamaan Attwa et al.
  institution: Freie Universität Berlin
  date: 2026-12-14
  url: "https://arxiv.org/pdf/2612.23273v1#page=23"
answer: "Any fixed number of Singer patterns fits without overlap at infinitely many sizes. One pattern per color then yields co-critical graphs whose maximum degree grows as slowly as possible, like the cube root of the vertex count."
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
    note: Proof review tightened several steps of the argument and states more precisely which parts the Lean proofs cover.
  - revision: 3
    date: 2026-12-18
    fmr_version: 0.5.46
    note: "Proof review added an example to the definition, a sharper lower-bound count and two open questions, and the paper now states precisely what Lean checks."
links:
  explanation: https://cognitevo.aron-homberg.de/?paper=ramsey-c4
  sources: https://cognitevo.aron-homberg.de/?sources=ramsey-c4
  html: https://cognitevo.aron-homberg.de/papers/ramsey-c4/paper.html
  pdf: https://cognitevo.aron-homberg.de/papers/ramsey-c4/paper.pdf
  zip: https://cognitevo.aron-homberg.de/papers/ramsey-c4.zip
  bibtex: https://cognitevo.aron-homberg.de/papers/ramsey-c4/citation.bib
  question_in_paper: "https://cognitevo.aron-homberg.de/papers/ramsey-c4/paper.pdf#page=3"
  claim: https://cognitevo.aron-homberg.de/?claim=ramsey-c4
  review: https://cognitevo.aron-homberg.de/?review=ramsey-c4
keywords: Ramsey C4 four cycle cycles coloring colour multicolour graph theory extremal combinatorics discrete mathematics disjoint Singer difference sets asymptotic bound
references:
  - id: Attwa2026
    role: Direct question
    title: Maximum degree of Ramsey co-critical graphs
    authors:
      - Yamaan Attwa
      - Anurag Bishnoi
      - David Fabian
      - Christoph Spiegel
    date: 2026-12-14
    date_type: arXiv v1 submission
    venue: "arXiv:2612.23273v1 [math.CO]"
    locator: "Question 3 and the paragraph immediately before it, p. 23"
    url: "https://arxiv.org/pdf/2612.23273v1#page=23"
    doi: 10.48550/arXiv.2612.23273
    doi_status: The arXiv record listed this DOI as pending on 17 December 2026.
    institution: Freie Universität Berlin
    description: "Question 3 asks about disjoint patterns. The preceding paragraph explains the application to more than two colors. Theorem 1.5, p. 4, covers two colors."
  - id: Chen2025
    role: Earlier question
    title: Star-quadrilateral Ramsey Number and Beyond
    authors:
      - Yaojun Chen
      - Xuemei Zhang
      - Yanbo Zhang
    date: "2025-03"
    date_type: journal issue
    venue: "Advances in Mathematics (China) 54(2), 292–314"
    locator: "Problem 7.5, p. 312"
    url: "https://ccj.pku.edu.cn/Article/DownLoad?id=679227200979013&type=ArticleFile#page=21"
    doi: 10.11845/sxjz.2024006a
    description: "Problem 7.5 asks for k disjoint Singer sets for some prime power, with k at least three."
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
    description: Defines the underlying family of difference sets.
  - id: Custic2015
    role: Earlier construction
    title: Tiling Groups with Difference Sets
    authors:
      - Ante Ćustić
      - Vedran Krčadinac
      - Yue Zhou
    date: 2015-06-22
    date_type: publication
    venue: "The Electronic Journal of Combinatorics 22(2), P2.56"
    locator: "§5, (8) and Examples 14–16"
    url: https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56
    doi: 10.37236/5157
    description: "Gives the trace formula and disjoint Singer sets that cover the nonzero positions at orders 2, 5 and 8."
  - id: Furedi1996
    role: Edge bound
    title: On the Number of Edges of Quadrilateral-Free Graphs
    authors:
      - Zoltán Füredi
    date: "1996-09"
    date_type: publication
    venue: "Journal of Combinatorial Theory, Series B 68(1), 1–6"
    locator: "Theorem 1, p. 2"
    url: https://doi.org/10.1006/jctb.1996.0052
    doi: 10.1006/jctb.1996.0052
    description: "Bounds the number of edges of a four-cycle-free graph, the count in (9)."
  - id: Furedi1988
    role: Extremal structure
    title: Quadrilateral-free graphs with maximum number of edges
    authors:
      - Zoltán Füredi
    date: "1988"
    date_type: manuscript
    venue: "Manuscript, revised 1990"
    locator: "Theorem 3, p. 3"
    url: https://www.renyi.hu/%7Efuredi/PUBS3/furedi_148c_C4from1988.pdf
    doi_status: No DOI for the manuscript
    description: "For orders above 25, a four-cycle-free graph with the most edges is a polarity graph of a projective plane."
---

# The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle

*Preprint · Graph theory · Rev. 3 · 18 Dec 2026 · FMR v0.5.38 · 4h 09m average research time per paper*

[Claim primary authorship](https://cognitevo.aron-homberg.de/?claim=ramsey-c4) · [File a review](https://cognitevo.aron-homberg.de/?review=ramsey-c4)

**How efficiently can a network grow?**

## Open problem statement

For each fixed number of Singer patterns, three or more, are there infinitely many circle sizes where they fit without overlapping?

[Yamaan Attwa et al.](https://arxiv.org/pdf/2612.23273v1#page=23) · Freie Universität Berlin · 14 Dec 2026

## Proven answer

Any fixed number of Singer patterns fits without overlap at infinitely many sizes. One pattern per color then yields co-critical graphs whose maximum degree grows as slowly as possible, like the cube root of the vertex count.

## Revision history

- **Rev. 1 · FMR v0.5.38** · 17 Dec 2026: Initial preprint release.
- **Rev. 2 · FMR v0.5.39** · 17 Dec 2026: Proof review tightened several steps of the argument and states more precisely which parts the Lean proofs cover.
- **Rev. 3 · FMR v0.5.46** · 18 Dec 2026: Proof review added an example to the definition, a sharper lower-bound count and two open questions, and the paper now states precisely what Lean checks.

## Explained step by step

### 1. Colored connections

Imagine a network of connected points. Each connection has a color.

![Six points and 14 connections in two colors.](../../assets/explain/ramsey-c4-1.svg)

*Six points and 14 connections in two colors.*

### 2. The rule

The network must follow a particular rule. No four distinct points may form a closed loop of four connections that all share the same color.

![A closed loop of four connections in one color breaks the rule. A loop with both colors is allowed.](../../assets/explain/ramsey-c4-2.svg)

*A closed loop of four connections in one color breaks the rule. A loop with both colors is allowed.*

### 3. No room left

Now imagine a network so carefully constructed that adding even one more connection would inevitably break this rule, even if every existing connection could be recolored.

![The network follows the rule. With the dashed connection added, every coloring of all 15 connections contains a loop of four in one color.](../../assets/explain/ramsey-c4-3.svg)

*The network follows the rule. With the dashed connection added, every coloring of all 15 connections contains a loop of four in one color.*

### 4. The busiest point

How few connections could the busiest point in such a network have?

![Here the four busiest points have 5 connections each.](../../assets/explain/ramsey-c4-4.svg)

*Here the four busiest points have 5 connections each.*

### 5. Patterns on circles

Surprisingly, a solution involves patterns on circles related to the one in [“The maximum packing of the Singer tile C59 is 24”](../singer-c59/prospect.md).

![Three patterns without shared positions on a circle of 31. The paper's construction uses circles of at least 15,751 positions. In each pattern, every distance from 1 to 30 occurs exactly once.](../../assets/explain/ramsey-c4-5.svg)

*Three patterns without shared positions on a circle of 31. The paper's construction uses circles of at least 15,751 positions. In each pattern, every distance from 1 to 30 occurs exactly once.*

### 6. Cube-root growth

> With the help of Cognitevo, I proved that, for any fixed number of colors from two upward, the smallest achievable number of connections at the busiest point follows a cube-root growth law.

To appreciate how slowly that grows, consider the following comparison.

| Number of points | Cube root |
| --- | ---: |
| 1,000 | 10 |
| 1,000,000 | 100 |
| 1,000,000,000 | 1,000 |

![The number of points and its cube root, on logarithmic scales.](../../assets/explain/ramsey-c4-6.svg)

*The number of points and its cube root, on logarithmic scales.*

### 7. Any size

Increasing the number of points by a factor of one million increases its cube root by a factor of just one hundred.

The table illustrates the growth rate. The actual number of connections also depends on the network and the number of colors.

The discovery establishes a general mathematical principle that applies to arbitrarily large networks of this kind.

![A million times more points raise the cube root a hundredfold.](../../assets/explain/ramsey-c4-7.svg)

*A million times more points raise the cube root a hundredfold.*

### 8. Real-life applications

This result is basic research. It settles a precise question about how networks can be built.

![Basic research: a precise question about how networks can be built, settled.](../../assets/explain/ramsey-c4-8.svg)

*Basic research: a precise question about how networks can be built, settled.*

## Problem origins

### The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle

#### Open problem

For every fixed integer r ≥ 3, do infinitely many prime powers q admit r pairwise disjoint Singer difference sets modulo q² + q + 1?

Chen, Zhang and Zhang asked for one suitable prime power in March 2025. Attwa, Bishnoi, Fabian and Spiegel asked for infinitely many in December 2026.

#### Result in this preprint

Theorem 2 answers Question 3 of Attwa et al. affirmatively. Theorem 1 establishes the matching degree bound `Θᵣ(n¹ᐟ³)` for every fixed number of colors r ≥ 2. Attwa et al. proved the two-color upper bound.

[View the question in the paper (PDF)](paper.pdf#page=3)

### Sources

- **Direct question** · Submitted 14 December 2026  
  [Maximum degree of Ramsey co-critical graphs](https://arxiv.org/pdf/2612.23273v1#page=23)  
  Yamaan Attwa, Anurag Bishnoi, David Fabian, and Christoph Spiegel  
  arXiv:2612.23273v1 [math.CO] · Question 3 and the paragraph immediately before it, p. 23  
  Question 3 asks about disjoint patterns. The preceding paragraph explains the application to more than two colors. Theorem 1.5, p. 4, covers two colors.  
  DOI [10.48550/arXiv.2612.23273](https://doi.org/10.48550/arXiv.2612.23273)  
  The arXiv record listed this DOI as pending on 17 December 2026.
- **Earlier question** · Published March 2025  
  [Star-quadrilateral Ramsey Number and Beyond](https://ccj.pku.edu.cn/Article/DownLoad?id=679227200979013&type=ArticleFile#page=21)  
  Yaojun Chen, Xuemei Zhang, and Yanbo Zhang  
  Advances in Mathematics (China) 54(2), 292–314 · Problem 7.5, p. 312  
  Problem 7.5 asks for k disjoint Singer sets for some prime power, with k at least three.  
  DOI [10.11845/sxjz.2024006a](https://doi.org/10.11845/sxjz.2024006a)
- **Construction** · Published May 1938  
  [A theorem in finite projective geometry and some applications to number theory](https://doi.org/10.1090/S0002-9947-1938-1501951-4)  
  James Singer  
  Transactions of the American Mathematical Society 43(3), 377–385 · Classical construction  
  Defines the underlying family of difference sets.  
  DOI [10.1090/S0002-9947-1938-1501951-4](https://doi.org/10.1090/S0002-9947-1938-1501951-4)
- **Earlier construction** · Published 22 June 2015  
  [Tiling Groups with Difference Sets](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56)  
  Ante Ćustić, Vedran Krčadinac, and Yue Zhou  
  The Electronic Journal of Combinatorics 22(2), P2.56 · §5, (8) and Examples 14–16  
  Gives the trace formula and disjoint Singer sets that cover the nonzero positions at orders 2, 5 and 8.  
  DOI [10.37236/5157](https://doi.org/10.37236/5157)
- **Edge bound** · Published September 1996  
  [On the Number of Edges of Quadrilateral-Free Graphs](https://doi.org/10.1006/jctb.1996.0052)  
  Zoltán Füredi  
  Journal of Combinatorial Theory, Series B 68(1), 1–6 · Theorem 1, p. 2  
  Bounds the number of edges of a four-cycle-free graph, the count in (9).  
  DOI [10.1006/jctb.1996.0052](https://doi.org/10.1006/jctb.1996.0052)
- **Extremal structure** · Written 1988  
  [Quadrilateral-free graphs with maximum number of edges](https://www.renyi.hu/%7Efuredi/PUBS3/furedi_148c_C4from1988.pdf)  
  Zoltán Füredi  
  Manuscript, revised 1990 · Theorem 3, p. 3  
  For orders above 25, a four-cycle-free graph with the most edges is a polarity graph of a projective plane.  
  No DOI for the manuscript.

## License

The paper is licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
