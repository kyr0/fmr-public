---
schema: fmr-paper-prospect/2
slug: ramsey-c4
title: "The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle"
subtitle: "Disjoint Singer sets and a cube-root bound for every fixed number of colors"
author: "Aron Homberg"
type: preprint
domain: graph-theory
field: "Graph theory"
subfield: "Ramsey theory"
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
    path: supplement/prospect/ramsey-c4-1.svg
    sha256: "3a1a4951ec4c2cac84dbce6b83fd8814901eba8599f2a7329c29c814a405bf73"
  - step: 2
    path: supplement/prospect/ramsey-c4-2.svg
    sha256: "d6d801baa9e0dda65904cd362db74fe13cb2c6528da5c5ceaa02ffa6998e663b"
  - step: 3
    path: supplement/prospect/ramsey-c4-3.svg
    sha256: "134afb1f556af95e45ef59e78befbc6095bea85038bdcce39972b9255923e00d"
  - step: 4
    path: supplement/prospect/ramsey-c4-4.svg
    sha256: "6e82189adddac96226703b83c10d5e1a3da52c58d5db9d4c30cbae654ecfb99a"
  - step: 5
    path: supplement/prospect/ramsey-c4-5.svg
    sha256: "d4d4030056b344dc3c63ed81d73ee0dba8fc3ed8f519b991da4883e30fe8b293"
  - step: 6
    path: supplement/prospect/ramsey-c4-6.svg
    sha256: "97408cc1d29750dbb7c58728f0fd42de8d973b67bb751ced241686c01552fd33"
  - step: 7
    path: supplement/prospect/ramsey-c4-7.svg
    sha256: "3d8480c2d5c3ec211ac74486e5ad7d1d0a414162f6d4bb57d03a730095020770"
  - step: 8
    path: supplement/prospect/ramsey-c4-8.svg
    sha256: "7378d8a77e18e98c5e1133b00dcdef7f0d9bfadf68a9cf3e8e00ac739d980b71"
question: "In a network with no room for one more link, how few links can the busiest point have?"
context: "A graph is a network of points joined by links. The degree of a point counts its links, so the maximum degree belongs to the busiest point. A four-cycle is a closed loop through four points. Ramsey theory studies which patterns must appear in one color when the links are colored. A graph is co-critical if its links can be colored with no four-cycle in one color, but adding any missing link makes that impossible. Multicolor means any fixed number of colors."
problem:
  heading: "The rule for adding a link"
  origin: "The paper answers Question 3 of Attwa and coauthors about the building blocks of the network. A Singer pattern places marks around a circle so that each nonzero clockwise distance occurs exactly once between two marks. A pattern of order q has q + 1 marks in q² + q + 1 slots. Theorem 2 answers yes at infinitely many orders that are powers of primes. Each pattern supplies one color in the network construction."
  stated_by: "Yamaan Attwa, Anurag Bishnoi, David Fabian and Christoph Spiegel"
  date: "2026-12-14"
  url: "https://arxiv.org/pdf/2612.23273v1#page=23"
  intro: "Draw points and join some pairs with links. Color every link red or blue, so that no four points form a closed loop in one color. Call the network full if such a coloring exists, but adding any missing link makes every coloring fail. How few links can the busiest point of a full network have?"
  statement: "Can we find three disjoint Singer patterns at infinitely many orders, and do the same for any fixed larger number of patterns?"
answer: "In a full network, the busiest point needs about the cube root of the number of points as links, and full networks exist where it has not many more. For a million points the cube root is $100$. This holds for any fixed number of colors from two upward. The proof also constructs any fixed number of disjoint Singer patterns at infinitely many sizes, which answers an open question of Attwa and coauthors."
applications_lead: "Designs built from circular patterns, for codes that must avoid short loops and for schedules that meet at every time offset:"
applications:
  - field: "Error-correcting codes"
    text: "Each color of the paper's building blocks is a network without loops of four, built from a circular pattern, which is the structure behind finite-geometry LDPC codes, a family of codes whose decoders work best without such short loops."
  - field: "Radio rendezvous"
    text: "If each of three channels is used in the six slots of one of the non-overlapping circular patterns of a $31$-slot cycle, two radios that start at different times meet exactly once per cycle on every channel."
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
    note: "Proof review tightened several steps of the argument and states more precisely which parts the Lean proofs cover."
  - revision: 3
    date: "2026-12-18"
    fmr_version: "0.5.46"
    note: "Proof review added an example to the definition, a sharper lower-bound count and two open questions, and the paper now states precisely what Lean checks."
links:
  explanation: "https://cognitevo.aron-homberg.de/?paper=ramsey-c4"
  sources: "https://cognitevo.aron-homberg.de/?sources=ramsey-c4"
  html: "https://cognitevo.aron-homberg.de/papers/ramsey-c4/paper.html"
  pdf: "https://cognitevo.aron-homberg.de/papers/ramsey-c4/paper.pdf"
  zip: "https://cognitevo.aron-homberg.de/papers/ramsey-c4.zip"
  bibtex: "https://cognitevo.aron-homberg.de/papers/ramsey-c4/citation.bib"
  question_in_paper: "https://cognitevo.aron-homberg.de/papers/ramsey-c4/paper.pdf#page=3"
  claim: "https://cognitevo.aron-homberg.de/?claim=ramsey-c4"
  review: "https://cognitevo.aron-homberg.de/?review=ramsey-c4"
keywords: "Ramsey C4 four cycle cycles coloring colour multicolour graph theory extremal combinatorics discrete mathematics disjoint Singer difference sets asymptotic bound"
references:
  - id: Attwa2026
    role: "Direct question"
    title: "Maximum degree of Ramsey co-critical graphs"
    authors:
      - "Yamaan Attwa"
      - "Anurag Bishnoi"
      - "David Fabian"
      - "Christoph Spiegel"
    date: "2026-12-14"
    date_type: "arXiv v1 submission"
    venue: "arXiv:2612.23273v1 [math.CO]"
    locator: "Question 3 and the paragraph immediately before it, p. 23"
    url: "https://arxiv.org/pdf/2612.23273v1#page=23"
    doi: "10.48550/arXiv.2612.23273"
    doi_status: "The arXiv record listed this DOI as pending on 17 December 2026."
    description: "Question 3 asks about disjoint patterns. The preceding paragraph explains the application to more than two colors. Theorem 1.5, p. 4, covers two colors."
  - id: Chen2025
    role: "Further reading on an earlier question"
    title: "Star-quadrilateral Ramsey Number and Beyond"
    authors:
      - "Yaojun Chen"
      - "Xuemei Zhang"
      - "Yanbo Zhang"
    date: "2025-03"
    date_type: "journal issue"
    venue: "Advances in Mathematics (China) 54(2), 292-314"
    locator: "Problem 7.5, p. 312"
    url: "https://ccj.pku.edu.cn/Article/DownLoad?id=679227200979013&type=ArticleFile#page=21"
    doi: "10.11845/sxjz.2024006a"
    description: "Problem 7.5 asks for k disjoint Singer sets for some prime power, with k at least three."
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
    description: "Defines the underlying family of difference sets."
  - id: Custic2015
    role: "Earlier construction"
    title: "Tiling Groups with Difference Sets"
    authors:
      - "Ante Ćustić"
      - "Vedran Krčadinac"
      - "Yue Zhou"
    date: "2015-06-22"
    date_type: publication
    venue: "The Electronic Journal of Combinatorics 22(2), P2.56"
    locator: "Example 2, pp. 2-3 and Example 15, p. 10"
    url: "https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56"
    doi: "10.37236/5157"
    description: "Gives the trace formula and disjoint Singer sets that cover the nonzero positions at orders 2, 5 and 8."
  - id: Furedi1996
    role: "Edge bound"
    title: "On the Number of Edges of Quadrilateral-Free Graphs"
    authors:
      - "Zoltán Füredi"
    date: "1996-09"
    date_type: publication
    venue: "Journal of Combinatorial Theory, Series B 68(1), 1-6"
    locator: "Theorem 1, p. 2"
    url: "https://doi.org/10.1006/jctb.1996.0052"
    doi: "10.1006/jctb.1996.0052"
    description: "Bounds the number of edges of a four-cycle-free graph, the count in (9)."
  - id: Furedi1988
    role: "Extremal structure"
    title: "Quadrilateral-free graphs with maximum number of edges"
    authors:
      - "Zoltán Füredi"
    date: "1988"
    date_type: manuscript
    venue: "Manuscript, revised 1990"
    locator: "Theorem 3, p. 3, as cited in the preprint"
    url: "https://www.renyi.hu/%7Efuredi/PUBS3/furedi_148c_C4from1988.pdf"
    doi_status: "No DOI for the manuscript"
    description: "For orders above 25, a four-cycle-free graph with the most edges is a polarity graph of a projective plane."
verification: "The paper proves both bounds in Theorem 1 and the disjoint-pattern construction in Theorem 2. Seven Lean modules check selected counting arguments, estimates and constructions under stated assumptions. The scripts here check the six-point example and the 31-slot schedule."
scope: "The field construction, the use of earlier graph theorems and the final argument for all sufficiently large networks still depend on the written proof. The six-point example illustrates the rule. It cannot establish how the optimum grows."
open_questions:
  - "Does one absolute constant times the cube root of rn bound M(r,n) from above for every r of at least two and all sufficiently large n depending on r?"
  - "For each fixed r of at least three, do r pairwise disjoint Singer sets exist at every sufficiently large prime order?"
example_files:
  - examples/circle.py
  - examples/six_points.py
---

# The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle

*Aron Homberg · Preprint · Graph theory · Revision 3 · 2026-12-18*

[Read the paper](paper.pdf) · [Interactive edition](paper.html)

**In a network with no room for one more link, how few links can the busiest point have?**

## Context

A graph is a network of points joined by links. The degree of a point counts its links, so the maximum degree belongs to the busiest point. A four-cycle is a closed loop through four points. Ramsey theory studies which patterns must appear in one color when the links are colored. A graph is co-critical if its links can be colored with no four-cycle in one color, but adding any missing link makes that impossible. Multicolor means any fixed number of colors.

## The rule for adding a link

Draw points and join some pairs with links. Color every link red or blue, so that no four points form a closed loop in one color. Call the network full if such a coloring exists, but adding any missing link makes every coloring fail. How few links can the busiest point of a full network have?

## Result and scope

In a full network, the busiest point needs about the cube root of the number of points as links, and full networks exist where it has not many more. For a million points the cube root is $100$. This holds for any fixed number of colors from two upward. The proof also constructs any fixed number of disjoint Singer patterns at infinitely many sizes, which answers an open question of Attwa and coauthors.

## Explained step by step

### 1. A network with one gap

A network is a set of points joined by links. Color each link red or blue. The rule: no four points may form a closed loop in one color, like a red square. Call a network full if some coloring follows the rule, but adding any missing link breaks it, even if every link may change its color.

Take six points A to F and draw all $15$ possible links except E-F. The $14$ links can be colored by the rule, as the drawing shows.

Is this network full?

![Six points A to F, joined by seven solid red and seven dashed blue links. Only E and F are not joined.](supplement/prospect/ramsey-c4-1.svg)

**Figure 1.** Solid lines are red, dashed lines are blue. Crossing lines do not create new points.

### 2. One color at a time

Look at the red links alone. They form a triangle and a loop of five points that share one link. No four red links close a loop. The blue links do the same. So this coloring follows the rule.

![The six points drawn twice. Left, the seven red links form the triangle A, B, F and the loop A, B, C, E, D. Right, the seven blue links form the triangle C, D, F and the loop A, C, D, B, E.](supplement/prospect/ramsey-c4-2.svg)

**Figure 2.** The red and the blue links of the same network, drawn apart. Neither color contains a loop of four points.

### 3. Add the missing link

Now add E-F. If it is red, the red path E-D-A-F becomes a red loop of four. If it is blue, the blue path E-A-C-F becomes a blue loop. With the old colors kept, both choices fail.

But could recoloring some old links make room?

![Left, the red links E-D, D-A and A-F with a new red link E-F that closes a loop. Right, the blue links E-A, A-C and C-F with a new blue link E-F that closes a loop.](supplement/prospect/ramsey-c4-3.svg)

**Figure 3.** Each color for E-F closes a loop of four in that color.

### 4. Recoloring can help

Sometimes it can. Keep only the six links of the two paths from step 3. Switch A-D from red to blue. Now E-F can be red: the red loop is broken, and no blue loop appears.

So one failed attempt does not prove that a network is full. We have to try every coloring.

![Two drawings with only the six links of the paths. In the second, A-D is dashed blue and a new solid red link joins E and F without closing a loop of one color.](supplement/prospect/ramsey-c4-4.svg)

**Figure 4.** A smaller network: only the two paths from step 3. Switching A-D to blue lets E-F be red.

### 5. Try every coloring

Back to all $14$ links. Each can be red or blue, which gives $16{,}384$ colorings. A computer finds that $24$ of them follow the rule. With E-F added, $15$ links give $32{,}768$ colorings, and none follows the rule.

So the six-point network is full: E-F fits under no coloring at all.

![Two counters. With 14 links, 24 of 16,384 colorings follow the rule. With E-F added, none of 32,768 does.](supplement/prospect/ramsey-c4-5.svg)

**Figure 5.** The computer checks every coloring, including those that change many old links.

### 6. Count three-link walks

Now the real question: in a large full network, how few links can the busiest point have? Pick a point $P$ and a point $Q$ that is not linked to $P$. Adding the link between $P$ and $Q$ in red must break the rule, so it must close a red loop. That needs a red path of three links from $P$ to $Q$.

So every point is a neighbor of $P$ or the end of a three-link walk from $P$. If no point has more than $10$ links, $P$ has at most $10$ neighbors and at most $10 \times 10 \times 10 = 1{,}000$ such walks. The network then has at most $1 + 10 + 1{,}000 = 1{,}011$ points.

![A tree from point P with 10 neighbors, then 100 two-link walks and 1,000 three-link walks, drawn in part.](supplement/prospect/ramsey-c4-6.svg)

**Figure 6.** The walks from one point when no point has more than $10$ links. Every other point is a neighbor or the end of a three-link walk.

### 7. The cube-root scale

Turned around, a full network with $n$ points needs a busiest point with at least about $\sqrt[3]{n}$ links, the cube root of $n$. The cube root of $1{,}000$ is $10$, because $10 \times 10 \times 10 = 1{,}000$. The cube root of a million is $100$.

The paper proves that this is the true scale: for every fixed number of colors from two upward, the fewest links at the busiest point grow like $\sqrt[3]{n}$. The exact numbers for a given $n$ stay open.

![A table: 1,000 points need about 10 links at the busiest point, a million about 100 and a billion about 1,000.](supplement/prospect/ramsey-c4-7.svg)

**Figure 7.** The cube root grows slowly. A network a thousand times larger needs only ten times as many links at its busiest point.

### 8. Patterns for big networks

To show that so few links are enough, the paper builds large full networks. Its building blocks are circular patterns in which every distance occurs exactly once. Here three patterns of six marks share a ring of $31$ positions without overlapping. In each, exactly one pair of marks is $4$ apart clockwise, and the same holds for every other distance from $1$ to $30$.

The paper constructs any fixed number of such non-overlapping patterns at infinitely many ring sizes. This answers an open question of Attwa and coauthors.

![A ring of 31 positions with three marker shapes on six positions each. Arcs join 1 and 5, 19 and 23, and 3 and 7.](supplement/prospect/ramsey-c4-8.svg)

**Figure 8.** Three patterns on a ring of $31$ positions, from Ćustić and coauthors. Count clockwise from $0$.

## Why the conclusion holds

Counting the points reachable in three steps gives the lower bound. The upper bound needs an actual construction. The paper uses disjoint circular patterns to build groups of points with so many internal links that each color is already at its limit inside each group. Even after recoloring, an outside point has at most two neighbors per color in each group. Choosing the group sizes carefully gives the cube-root upper bound.

**Check the example** · Run [`python3 examples/circle.py`](examples/circle.py) and [`python3 examples/six_points.py`](examples/six_points.py) from the paper folder. Each script uses only the Python standard library.

## Where this could help

Designs built from circular patterns, for codes that must avoid short loops and for schedules that meet at every time offset:

- **Error-correcting codes:** Each color of the paper's building blocks is a network without loops of four, built from a circular pattern, which is the structure behind finite-geometry LDPC codes, a family of codes whose decoders work best without such short loops.
- **Radio rendezvous:** If each of three channels is used in the six slots of one of the non-overlapping circular patterns of a $31$-slot cycle, two radios that start at different times meet exactly once per cycle on every channel.

### Building error-correcting codes without short loops

Error-correcting codes such as LDPC codes, used in Wi-Fi, 5G and satellite links, are described by a network that joins data bits to parity checks. Loops of four in that network weaken the decoder, which passes estimates along the links: an estimate can return to its origin after four steps and reinforce itself.

Each color of the paper's building blocks is a network without loops of four. Two points are linked when their labels add up to a mark of one circular pattern, and non-overlapping patterns give several such networks on the same points that share no link. Networks built this way from projective planes are the basis of finite-geometry LDPC codes.

This example only borrows the building blocks. How well such a code corrects errors also depends on its length, its rate and the decoder, which the paper does not study.

### Helping two radios find the same channel

A separate use of the circular patterns in the proof is to schedule two radios that start at different times. Let both repeat the same 31-slot schedule with six slots on each of three channels and the remaining slots idle.

If one radio is four slots ahead of the other, both tune to channel one at local slots 1 and 5, to channel two at 19 and 23, and to channel three at 3 and 7. The example script checks all 30 nonzero offsets.

This uses the difference patterns of Ćustić and coauthors. It assumes equal slot lengths and whole-slot offsets. Simultaneous tuning alone cannot guarantee successful transmission.

## What the proof covers

The paper proves both bounds in Theorem 1 and the disjoint-pattern construction in Theorem 2. Seven Lean modules check selected counting arguments, estimates and constructions under stated assumptions. The scripts here check the six-point example and the 31-slot schedule.

The field construction, the use of earlier graph theorems and the final argument for all sufficiently large networks still depend on the written proof. The six-point example illustrates the rule. It cannot establish how the optimum grows.

## Open questions

1. For two or more colors, can one constant times the cube root of the product of the point count and the color count always suffice, once the network is large enough for that number of colors?
2. For every fixed number of patterns from three upward, can we find that many disjoint Singer patterns at every sufficiently large prime order?

## Problem origins

Can we find three disjoint Singer patterns at infinitely many orders, and do the same for any fixed larger number of patterns?

The paper answers Question 3 of Attwa and coauthors about the building blocks of the network. A Singer pattern places marks around a circle so that each nonzero clockwise distance occurs exactly once between two marks. A pattern of order q has q + 1 marks in q² + q + 1 slots. Theorem 2 answers yes at infinitely many orders that are powers of primes. Each pattern supplies one color in the network construction.

[Yamaan Attwa, Anurag Bishnoi, David Fabian and Christoph Spiegel](https://arxiv.org/pdf/2612.23273v1#page=23) · 2026-12-14

[See the question in the paper](paper.pdf#page=3)

### Sources

**Direct question** · [Maximum degree of Ramsey co-critical graphs](https://arxiv.org/pdf/2612.23273v1#page=23)  
Yamaan Attwa, Anurag Bishnoi, David Fabian, Christoph Spiegel · arXiv:2612.23273v1 [math.CO] · 2026-12-14 · Question 3 and the paragraph immediately before it, p. 23 · DOI 10.48550/arXiv.2612.23273  
Question 3 asks about disjoint patterns. The preceding paragraph explains the application to more than two colors. Theorem 1.5, p. 4, covers two colors.

**Further reading on an earlier question** · [Star-quadrilateral Ramsey Number and Beyond](https://ccj.pku.edu.cn/Article/DownLoad?id=679227200979013&type=ArticleFile#page=21)  
Yaojun Chen, Xuemei Zhang, Yanbo Zhang · Advances in Mathematics (China) 54(2), 292-314 · 2025-03 · Problem 7.5, p. 312 · DOI 10.11845/sxjz.2024006a  
Problem 7.5 asks for k disjoint Singer sets for some prime power, with k at least three.

**Construction** · [A theorem in finite projective geometry and some applications to number theory](https://doi.org/10.1090/S0002-9947-1938-1501951-4)  
James Singer · Transactions of the American Mathematical Society 43(3), 377-385 · 1938-05 · Classical construction · DOI 10.1090/S0002-9947-1938-1501951-4  
Defines the underlying family of difference sets.

**Earlier construction** · [Tiling Groups with Difference Sets](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56)  
Ante Ćustić, Vedran Krčadinac, Yue Zhou · The Electronic Journal of Combinatorics 22(2), P2.56 · 2015-06-22 · Example 2, pp. 2-3 and Example 15, p. 10 · DOI 10.37236/5157  
Gives the trace formula and disjoint Singer sets that cover the nonzero positions at orders 2, 5 and 8.

**Edge bound** · [On the Number of Edges of Quadrilateral-Free Graphs](https://doi.org/10.1006/jctb.1996.0052)  
Zoltán Füredi · Journal of Combinatorial Theory, Series B 68(1), 1-6 · 1996-09 · Theorem 1, p. 2 · DOI 10.1006/jctb.1996.0052  
Bounds the number of edges of a four-cycle-free graph, the count in (9).

**Extremal structure** · [Quadrilateral-free graphs with maximum number of edges](https://www.renyi.hu/%7Efuredi/PUBS3/furedi_148c_C4from1988.pdf)  
Zoltán Füredi · Manuscript, revised 1990 · 1988 · Theorem 3, p. 3, as cited in the preprint  
For orders above 25, a four-cycle-free graph with the most edges is a polarity graph of a projective plane.

## Revision history

- **Revision 1** · 2026-12-17 · FMR v0.5.38 · Initial preprint release.

- **Revision 2** · 2026-12-17 · FMR v0.5.39 · Proof review tightened several steps of the argument and states more precisely which parts the Lean proofs cover.

- **Revision 3** · 2026-12-18 · FMR v0.5.46 · Proof review added an example to the definition, a sharper lower-bound count and two open questions, and the paper now states precisely what Lean checks.

**Research time** · 4h 09m. Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured.

**AI disclosure** · The author used OpenAI GPT-6.3 Astra Pro with the Formal Metaframework for Reasoning (FMR) v0.5.38 for the original work and OpenAI Codex (GPT-6) for proof review and revision.

[Champion this preprint](https://cognitevo.aron-homberg.de/?claim=ramsey-c4) · [File a review](https://cognitevo.aron-homberg.de/?review=ramsey-c4)

## License

The paper is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
