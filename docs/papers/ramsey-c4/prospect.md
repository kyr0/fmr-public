---
schema: fmr-paper-prospect/2
slug: ramsey-c4
title: "The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle"
subtitle: "Disjoint Singer sets and a cube-root bound for every fixed number of colors"
author: "Aron Homberg"
type: preprint
domain: graph-theory
field: "Graph theory"
subfield: "Extremal graph theory"
date: "2026-12-19"
revision: 6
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
  - claim: "Theorems 1-2"
    status: "Mathematically proved"
  - claim: "Selected steps of Theorems 1-2 listed in §6, under their stated hypotheses"
    status: "Formally verified"
  - claim: "Theorem 3, Proposition 4 and Corollary 5"
    status: "Mathematically proved"
  - claim: "Examples checked by the scripts in §6"
    status: "Computationally supported"
original_models:
  - "OpenAI GPT-6.3 Astra Pro"
review_models:
  - "OpenAI Codex (GPT-6)"
cover: paper.png
illustrations:
  - step: 1
    path: supplement/prospect/ramsey-c4-1.svg
    sha256: "09e3034adb3ab06380fead87563cf278c3d9a1105b682c1a9822ed08341f5de4"
  - step: 2
    path: supplement/prospect/ramsey-c4-2.svg
    sha256: "ebe3b3f1dccc28c2ee364eb380e497bb1615f17354ba71747dbd77921d303354"
  - step: 3
    path: supplement/prospect/ramsey-c4-3.svg
    sha256: "91d577779dbedd4e0bcd1a8e25f3e2b262837a69c624618b57894d5f0f00309f"
  - step: 4
    path: supplement/prospect/ramsey-c4-4.svg
    sha256: "dbd0e3db1232232434248f5f2a213e5bd2ab89268b9f457b272c94e7366cfcb9"
  - step: 5
    path: supplement/prospect/ramsey-c4-5.svg
    sha256: "92e5957f71469d046acd18b4ae1daa909ab99855676a6edbebd12a320ef0a0c5"
  - step: 6
    path: supplement/prospect/ramsey-c4-6.svg
    sha256: "801562e0899b116911d79dbbde2529d04c19338d514a77dec51ae9dcc774473c"
  - step: 7
    path: supplement/prospect/ramsey-c4-7.svg
    sha256: "2d757cfc8740e12fed9d698962b889fdbb8f043e0f17352b4a9479716eb72f14"
  - step: 8
    path: supplement/prospect/ramsey-c4-8.svg
    sha256: "d805a02b49758358eaf8b4e8a084cb63cd52a2ada26ba2285190092ddf44be91"
question: "How few neighbors can the busiest point have if adding any link breaks the coloring rules?"
context: "A network is co-critical if it has a missing link and admits a coloring without single-color four-point loops, yet adding any missing link defeats every recoloring. Attwa, Bishnoi, Fabian and Spiegel (2026, Question 3) asked whether, for each fixed $r \\ge 3$, there are $r$ disjoint Singer patterns at infinitely many prime-power orders. Here each circular pattern supplies one color inside a group of points. How few neighbors can the busiest point have?"
problem:
  heading: "The rule for adding a link"
  origin: "Chen, Zhang and Zhang (2025, Problem 7.5) asked for $k \\ge 3$ disjoint Singer difference sets at some prime power. Attwa, Bishnoi, Fabian and Spiegel (2026, Question 3) asked for $r \\ge 3$ pairwise disjoint Singer difference sets at infinitely many prime powers. The paragraph preceding Question 3 explains how these sets could extend the two-color degree bound. Theorem 2 constructs the sets, settling both questions. Theorem 1 establishes the degree bound for each fixed number of colors from two upward."
  stated_by: "Yamaan Attwa, Anurag Bishnoi, David Fabian and Christoph Spiegel"
  date: "2026-12-14"
  url: "https://arxiv.org/pdf/2612.23273v1#page=23"
  intro: "Imagine a network of points with at least one pair unconnected. Give each link one of $r$ colors so that no loop through four distinct points uses just one color. Adding any missing link must make a valid coloring impossible, even if you can recolor every existing link. How small can the busiest point's neighbor count be?"
  original_statement: "Question 3. For every integer $r \\ge 3$, can we find $r$ pairwise disjoint Singer difference sets in $\\mathbb{Z}_{q^2+q+1}$ for infinitely many prime powers $q$?"
  statement: "Can we find three disjoint Singer patterns at infinitely many orders, and do the same for any fixed larger number of patterns?"
answer: "For every fixed number of colors $r \\ge 2$, the smallest possible neighbor count at the busiest point grows like the cube root of the number of points $n$. The constants in this comparison may depend on $r$. The paper's upper estimate grows linearly in $r$ while its lower estimate grows like the cube root of $r$. Closing that gap remains open."
applications_lead: "Two possible uses of the patterns and the six-point examples are scheduling and solver testing."
applications:
  - field: "Wireless rendezvous"
    text: "Two radios following the same repeating 31-slot Singer schedule from step 8 share a slot on each channel for every nonzero whole-slot offset modulo the period, provided their slot boundaries align."
  - field: "Constraint-solver testing"
    text: "The two examples test whether a solver can distinguish a failed insertion with fixed colors from impossibility under every recoloring."
license: CC-BY-4.0
looking_for:
  - champion
  - reviews
research_time: "4h 09m"
time_basis: "Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured. This estimate covers the initial research only."
history_basis: "The author supplied the release history, website routes and license. These notes describe revision 6 of the preprint."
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
  - revision: 4
    date: "2026-12-19"
    fmr_version: "0.5.57"
    note: "The paper sharpens the degree estimates, gives exact Ramsey numbers for stars, illustrates the block argument and extends the Lean path count."
  - revision: 5
    date: "2026-12-19"
    fmr_version: "0.5.59"
    note: "Sections 1 and 4 now include the six-point and 31-slot examples. The illustrated guide separates the source question from its explanation and states the assumptions for scheduling and solver tests."
  - revision: 6
    date: "2026-12-19"
    fmr_version: "0.5.60"
    note: "The abstract states the degree bound and the construction. The notation for section references is consistent. The guide now keeps the same line styles for both colors when adding a link."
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
    doi_status: "The arXiv record listed this DOI as pending on 17 December 2026. Use the versioned URL."
    description: "Question 3 asks about disjoint patterns. The preceding paragraph explains the application to more than two colors. Theorem 1.5, p. 4, covers two colors."
  - id: Chen2025
    role: "Earlier question"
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
    role: "Construction"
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
    locator: "Example 2, pp. 2-3 and §5, (8), Examples 14-16, p. 10"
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
    venue: "Unpublished manuscript, revised 1990"
    locator: "Theorem 3, p. 3"
    url: "https://www.renyi.hu/%7Efuredi/PUBS3/furedi_148c_C4from1988.pdf"
    doi_status: "No DOI for the manuscript"
    description: "For q greater than 25, a graph with q² + q + 1 vertices, q(q + 1)²/2 edges and no four-cycle must be a polarity graph of a projective plane."
  - id: Bennett2018
    role: "Distribution of primes"
    title: "Explicit bounds for primes in arithmetic progressions"
    authors:
      - "Michael A. Bennett"
      - "Greg Martin"
      - "Kevin O’Bryant"
      - "Andrew Rechnitzer"
    date: "2018"
    date_type: "journal volume"
    venue: "Illinois Journal of Mathematics 62(1-4), 427-532"
    locator: "Theorem 1.2, p. 431"
    url: "https://personal.math.ubc.ca/~bennett/BeMaObRe-IJM-2018.pdf#page=5"
    doi: "10.1215/ijm/1552442669"
    description: "Supplies the prime estimate that lets the largest block fit closely in Section 7."
  - id: Furedi1994
    role: "Published statement"
    title: "Quadrilateral-free graphs with maximum number of edges"
    authors:
      - "Zoltán Füredi"
    date: "1994"
    date_type: "proceedings"
    venue: "Proceedings of the Japan Workshop on Graph Theory and Combinatorics, Keio University, Yokohama, 13-22"
    locator: "Theorem 1.1, PDF p. 2"
    url: "https://www.renyi.hu/~furedi/PUBS3/furedi_148b_C4-free_extended_abstract.pdf#page=2"
    doi_status: "No DOI verified"
    description: "The extended abstract states the equality case. The proof is in the 1988 manuscript."
  - id: Zhang2019
    role: "Star Ramsey upper bound"
    title: "On three color Ramsey numbers R(C4, C4, K1,n)"
    authors:
      - "Xuemei Zhang"
      - "Yaojun Chen"
      - "T. C. Edwin Cheng"
    date: "2019-02"
    date_type: "journal issue"
    venue: "Discrete Mathematics 342(2), 285-291"
    locator: "As recorded in Chen et al. (2025), Theorem 6.5, p. 307"
    url: "https://doi.org/10.1016/j.disc.2018.09.030"
    doi: "10.1016/j.disc.2018.09.030"
    description: "Bounds the average degree one vertex beyond a block and supplies the upper bound in Section 9."
verification: "The paper proves the degree bounds in Theorem 1 and constructs the disjoint patterns in Theorem 2. Eight Lean modules check selected steps of Theorems 1-2 under the hypotheses listed in the supplement. Section 6 gives replay instructions. Python scripts check the six-point example, the 31-slot patterns, the star examples and finite cases of the weighted path count."
scope: "The written proofs construct the base Singer set using finite fields, establish the edge count (9), invoke Füredi's extremal theorems and justify maximal extension and the asymptotic bounds. Theorem 3, Proposition 4 and Corollary 5 also have written proofs outside Lean. The six-point example illustrates co-criticality. It cannot determine large-$n$ growth."
open_questions:
  - "Is there an absolute constant A such that M(r,n) is at most A times the cube root of rn for every integer r ≥ 2 and all sufficiently large n depending on r?"
  - "For each fixed r of at least three, do r pairwise disjoint Singer sets exist at every sufficiently large prime order?"
example_files:
  - examples/circle.py
  - examples/six_points.py
---

# The minimum maximum degree of multicolor Ramsey co-critical graphs for the four-cycle

*Aron Homberg · Preprint · Graph theory · Revision 6 · 2026-12-19*

[Read the paper](paper.pdf) · [Interactive edition](paper.html)

**How few neighbors can the busiest point have if adding any link breaks the coloring rules?**

## Context

A network is co-critical if it has a missing link and admits a coloring without single-color four-point loops, yet adding any missing link defeats every recoloring. Attwa, Bishnoi, Fabian and Spiegel (2026, Question 3) asked whether, for each fixed $r \ge 3$, there are $r$ disjoint Singer patterns at infinitely many prime-power orders. Here each circular pattern supplies one color inside a group of points. How few neighbors can the busiest point have?

## The rule for adding a link

Imagine a network of points with at least one pair unconnected. Give each link one of $r$ colors so that no loop through four distinct points uses just one color. Adding any missing link must make a valid coloring impossible, even if you can recolor every existing link. How small can the busiest point's neighbor count be?

## Result and scope

For every fixed number of colors $r \ge 2$, the smallest possible neighbor count at the busiest point grows **like the cube root of the number of points** $n$. The constants in this comparison may depend on $r$. The paper's upper estimate grows linearly in $r$ while its lower estimate grows like the cube root of $r$. Closing that gap remains open.

## Explained step by step

### 1. Connect almost every pair

Imagine six points labeled A through F. Each could link to five others. The count $6 \times 5 = 30$ counts each link from both ends. Halving it gives $15$ possible links. Draw every link except E-F, leaving $14$ links. Points A through D each have five neighbors, while E and F each have four. Color seven links solid red and seven dashed blue as shown.

![Six labeled points with seven solid red links and seven dashed blue links. Only E and F are unconnected.](supplement/prospect/ramsey-c4-1.svg)

**Figure 1.** Fourteen colored links on six points, with only E-F missing. Crossing lines do not create new points.

### 2. Check each color separately

Separate the $14$ links by color and rearrange the same six points to make the loops easier to trace. In red, a triangle and a five-point loop share A-B. In blue, they share C-D. In either view, going around the outside gives the only other loop. It has $3 + 5 - 2 = 6$ links because the shared link drops out of both loops. Neither color contains a four-point loop.

![The same six points are drawn twice. The seven links in each view form a triangle and a pentagon sharing one edge.](supplement/prospect/ramsey-c4-2.svg)

**Figure 2.** Separating red and blue confirms that neither color contains a four-point loop.

### 3. Try adding the missing link

Now keep all $14$ old colors fixed and try adding E-F. Follow the three links across each row. The line underneath closes the loop. Solid lines still mean red and dashed lines mean blue. A red E-F closes E-D-A-F-E. A blue E-F closes E-A-C-F-E. Both choices fail. Could changing an old color help?

![A red path visits E, D, A and F. A blue path visits E, A, C and F. A return link underneath completes each loop. Red is solid and blue is dashed.](supplement/prospect/ramsey-c4-3.svg)

**Figure 3.** With the old colors frozen, E-F closes a four-point loop in either color.

### 4. See when recoloring works

Keep only the two three-link paths from step 3. B now has no links and is omitted. As in step 1, solid links are red and dashed links are blue. E-F still fails in either color. Switch A-D to blue and add E-F in red. The red links now form the path D-E-F-A. The new blue link ends at D, which has no other blue link, so it cannot complete a loop. This smaller network is **not** co-critical.

![In a smaller example only the two paths remain. Switching A-D from solid red to dashed blue permits a new solid red E-F link.](supplement/prospect/ramsey-c4-4.svg)

**Figure 4.** In the stripped-down network, recoloring A-D makes room for a red E-F link.

### 5. Test every possible recoloring

Restore all $14$ links from step 1. Each link has two color choices, so there are $2^{14} = 16{,}384$ red and blue assignments. Exactly $24$ avoid single-color four-point loops. After adding E-F, all $2^{15} = 32{,}768$ assignments contain such a loop. Since E-F was the only missing link, the original network is **co-critical**.

![The labeled 14-link graph has 24 valid colorings. The 15-link graph has none, even among 32,768 assignments.](supplement/prospect/ramsey-c4-5.svg)

**Figure 5.** Exhaustive check over all $32{,}768$ assignments proves no coloring survives once E-F is added.

### 6. Count three-step walks

Step 3 showed two paths between E and F. In any valid coloring of a co-critical network, every unconnected pair needs a three-link path in each color. Otherwise we could join the pair in a color lacking that path without closing a single-color four-point loop.

Suppose each point has at most $10$ neighbors. A walk follows links and can revisit points. From one starting point we have at most $10$, $100$ and $1{,}000$ walks of one, two and three steps respectively. Every point other than the start and its neighbors already occurs at the end of a three-step walk. We can therefore skip the two-step count and get at most $1 + 10 + 1{,}000 = 1{,}011$ points.

![A starting point has at most 10 one-step walks, 100 two-step walks and 1,000 three-step walks. The network has at most 1,011 points.](supplement/prospect/ramsey-c4-6.svg)

**Figure 6.** Bounded neighbor count caps how many points can be reached in three steps, giving the cube-root lower bound.

### 7. Read the cube-root scale

Call the largest neighbor count $D$. Replacing $10$ by $D$ gives $n \le 1 + D + D^3$, so the cube term sets the scale of the lower bound. Multiply the number of points by $1{,}000$ and its cube root grows by a factor of $10$. The cube roots of a thousand, a million and a billion are $10$, $100$ and $1{,}000$. These are reference values for the growth rate. To prove an upper bound on the same scale, we still need to build large co-critical networks.

![A thousand, a million and a billion points have cube roots ten, one hundred and one thousand respectively.](supplement/prospect/ramsey-c4-7.svg)

**Figure 7.** Cube-root scaling across orders of magnitude. Exact constants depend on the number of colors.

### 8. Build with circular patterns

To build a group of points, called a **block**, number its points like slots around a ring. In the example from Ćustić et al. (2015), the $31$ slots run clockwise from $0$ to $30$. A **Singer difference set** of order $q$ marks $q+1$ slots out of $q^2+q+1$. Here $q=5$, so each of three patterns marks six slots. Within each set, every clockwise distance from $1$ to $30$ occurs exactly once between two marks. Follow the three shapes in Figure 8 to check distance $4$.

No slot carries two patterns. Give each pattern its own color. To color a link, add its endpoint labels, wrapping around after $30$. For example, $29 + 7 = 36$ wraps to $5$, a filled circle. Leave the pair unlinked if its sum lands on an unmarked slot. The example shows the rule. For each fixed $r \ge 2$, Theorem 2 supplies $r$ disjoint patterns at infinitely many larger orders.

![Three different marker shapes occupy six positions each on a 31-slot ring. The four-slot pairs are 1 to 5, 19 to 23 and 3 to 7.](supplement/prospect/ramsey-c4-8.svg)

**Figure 8.** Three disjoint Singer patterns on $31$ slots. At distance $4$, the unique pairs are $1$ → $5$, $19$ → $23$, and $3$ → $7$.

## Why the conclusion holds

Each missing link needs a different three-step path in every color. Counting those paths gives a lower bound proportional to $(rn)^{1/3}$ for large $n$. For the upper bound, two points in a block can share at most one neighbor of a given color. Two such neighbors would give two pairs of marks with the same clockwise difference. That rules out a four-point loop, whose opposite points would share two neighbors.

Start with separate blocks and add as many links as possible while allowing recoloring. In the large blocks used in the proof, every color already has the maximum possible number of links without a four-point loop. A valid recoloring must preserve every one of those counts. Section 5 uses Füredi's equality theorem to show that an outside point can have at most two neighbors per color in each block. Section 7 balances the number and size of blocks to keep the busiest point's neighbor count below a constant times $r n^{1/3}$. For large $n$ this leaves missing links, and maximality makes the network co-critical.

**Check the example** · Run [`python3 examples/circle.py`](examples/circle.py) and [`python3 examples/six_points.py`](examples/six_points.py) from the paper folder. Each script uses only the Python standard library.

## A second consequence: star Ramsey thresholds

Imagine a complete network on $74$ points where every link gets one of nine colors. Try to avoid a four-point loop in each of the first eight colors. In the ninth, allow at most one link per point. Two links of that color at the same point would form a **star** with two leaves. Section 9 proves that one of these rules must fail. With $73$ points, both rules can hold at once, as [the 73-point check](supplement/star.py) verifies. The exact threshold is therefore $74$.

## Where this could help

Two possible uses of the patterns and the six-point examples are scheduling and solver testing.

- **Wireless rendezvous** · Two radios following the same repeating 31-slot Singer schedule from step 8 share a slot on each channel for every nonzero whole-slot offset modulo the period, provided their slot boundaries align.
- **Constraint-solver testing** · The two examples test whether a solver can distinguish a failed insertion with fixed colors from impossibility under every recoloring.

### Helping two radios find the same channel

Suppose two radios repeat the same $31$-slot schedule with aligned slot boundaries and a fixed whole-slot offset. Each uses one channel at a time. Assign channels 1, 2 and 3 to the filled circles, squares and hollow circles in Figure 8. This gives each channel six slots. Leave the remaining $31 - 18 = 13$ slots idle.

If one radio runs four slots ahead, both are on channel 1 at local slots $1$ and $5$, channel 2 at $19$ and $23$, and channel 3 at $3$ and $7$. The script `examples/circle.py` verifies one shared slot per period on every channel for each of the $30$ nonzero offsets. At zero offset, all six slots per channel coincide. The guarantee concerns simultaneous tuning. Clock drift, partial-slot offsets and interference require separate analysis.

### Testing a coloring solver

Suppose a solver must decide whether E-F can be added while allowing all old colors to change. It should accept the network from step 4 and reject the one from step 5. A solver that freezes the old colors would reject both. Passing these two cases alone cannot establish correctness on larger networks.

## Verification and reproducibility

The paper proves the degree bounds in Theorem 1 and constructs the disjoint patterns in Theorem 2. Eight Lean modules check selected steps of Theorems 1-2 under the hypotheses listed in the supplement. Section 6 gives replay instructions. Python scripts check the six-point example, the 31-slot patterns, the star examples and finite cases of the weighted path count.

## Scope and limitations

The written proofs construct the base Singer set using finite fields, establish the edge count (9), invoke Füredi's extremal theorems and justify maximal extension and the asymptotic bounds. Theorem 3, Proposition 4 and Corollary 5 also have written proofs outside Lean. The six-point example illustrates co-criticality. It cannot determine large-$n$ growth.

## Open questions

1. Is there an absolute constant A such that M(r,n) is at most A times the cube root of rn for every integer r ≥ 2 and all sufficiently large n depending on r?
2. For each fixed r of at least three, do r pairwise disjoint Singer sets exist at every sufficiently large prime order?

The first question concerns how the two bounds depend on $r$. The second distinguishes primes from higher prime powers. In Theorem 2 the base $p \equiv 2 \pmod 3$ can itself be a prime power. Even when $p$ is prime, the order $q = p^{3^s}$ with $s \ge 1$ is a higher power.

## Problem origins

**Original problem (Attwa et al., 2026, Question 3, p. 23):** *"Question 3. For every integer $r \ge 3$, can we find $r$ pairwise disjoint Singer difference sets in $\mathbb{Z}_{q^2+q+1}$ for infinitely many prime powers $q$?"*

**What this means:** Can we find three disjoint Singer patterns at infinitely many orders, and do the same for any fixed larger number of patterns?

Chen, Zhang and Zhang (2025, Problem 7.5) asked for $k \ge 3$ disjoint Singer difference sets at some prime power. Attwa, Bishnoi, Fabian and Spiegel (2026, Question 3) asked for $r \ge 3$ pairwise disjoint Singer difference sets at infinitely many prime powers. The paragraph preceding Question 3 explains how these sets could extend the two-color degree bound. Theorem 2 constructs the sets, settling both questions. Theorem 1 establishes the degree bound for each fixed number of colors from two upward.

[Yamaan Attwa, Anurag Bishnoi, David Fabian and Christoph Spiegel](https://arxiv.org/pdf/2612.23273v1#page=23) · 2026-12-14

[See the question in the paper](paper.pdf#page=3)

### Sources

**Direct question** · [Maximum degree of Ramsey co-critical graphs](https://arxiv.org/pdf/2612.23273v1#page=23)  
Yamaan Attwa, Anurag Bishnoi, David Fabian, Christoph Spiegel · arXiv:2612.23273v1 [math.CO] · 2026-12-14 · Question 3 and the paragraph immediately before it, p. 23 · DOI listed as pending on 17 December 2026  
Question 3 asks about disjoint patterns. The preceding paragraph explains the application to more than two colors. Theorem 1.5, p. 4, covers two colors.

**Earlier question** · [Star-quadrilateral Ramsey Number and Beyond](https://ccj.pku.edu.cn/Article/DownLoad?id=679227200979013&type=ArticleFile#page=21)  
Yaojun Chen, Xuemei Zhang, Yanbo Zhang · Advances in Mathematics (China) 54(2), 292-314 · 2025-03 · Problem 7.5, p. 312 · DOI 10.11845/sxjz.2024006a  
Problem 7.5 asks for k disjoint Singer sets for some prime power, with k at least three.

**Construction** · [A theorem in finite projective geometry and some applications to number theory](https://doi.org/10.1090/S0002-9947-1938-1501951-4)  
James Singer · Transactions of the American Mathematical Society 43(3), 377-385 · 1938-05 · Classical construction · DOI 10.1090/S0002-9947-1938-1501951-4  
Defines the underlying family of difference sets.

**Earlier construction** · [Tiling Groups with Difference Sets](https://www.combinatorics.org/ojs/index.php/eljc/article/view/v22i2p56)  
Ante Ćustić, Vedran Krčadinac, Yue Zhou · The Electronic Journal of Combinatorics 22(2), P2.56 · 2015-06-22 · Example 2, pp. 2-3 and §5, (8), Examples 14-16, p. 10 · DOI 10.37236/5157  
Gives the trace formula and disjoint Singer sets that cover the nonzero positions at orders 2, 5 and 8.

**Edge bound** · [On the Number of Edges of Quadrilateral-Free Graphs](https://doi.org/10.1006/jctb.1996.0052)  
Zoltán Füredi · Journal of Combinatorial Theory, Series B 68(1), 1-6 · 1996-09 · Theorem 1, p. 2 · DOI 10.1006/jctb.1996.0052  
Bounds the number of edges of a four-cycle-free graph, the count in (9).

**Extremal structure** · [Quadrilateral-free graphs with maximum number of edges](https://www.renyi.hu/%7Efuredi/PUBS3/furedi_148c_C4from1988.pdf)  
Zoltán Füredi · Unpublished manuscript, revised 1990 · 1988 · Theorem 3, p. 3  
For q greater than 25, a graph with q² + q + 1 vertices, q(q + 1)²/2 edges and no four-cycle must be a polarity graph of a projective plane.

**Distribution of primes** · [Explicit bounds for primes in arithmetic progressions](https://personal.math.ubc.ca/~bennett/BeMaObRe-IJM-2018.pdf#page=5)  
Michael A. Bennett, Greg Martin, Kevin O’Bryant, Andrew Rechnitzer · Illinois Journal of Mathematics 62(1-4), 427-532 · 2018 · Theorem 1.2, p. 431 · DOI 10.1215/ijm/1552442669  
Supplies the prime estimate that lets the largest block fit closely in Section 7.

**Published statement** · [Quadrilateral-free graphs with maximum number of edges](https://www.renyi.hu/~furedi/PUBS3/furedi_148b_C4-free_extended_abstract.pdf#page=2)  
Zoltán Füredi · Proceedings of the Japan Workshop on Graph Theory and Combinatorics, Keio University, Yokohama, 13-22 · 1994 · Theorem 1.1, PDF p. 2  
The extended abstract states the equality case. The proof is in the 1988 manuscript.

**Star Ramsey upper bound** · [On three color Ramsey numbers R(C4, C4, K1,n)](https://doi.org/10.1016/j.disc.2018.09.030)  
Xuemei Zhang, Yaojun Chen, T. C. Edwin Cheng · Discrete Mathematics 342(2), 285-291 · 2019-02 · As recorded in Chen et al. (2025), Theorem 6.5, p. 307 · DOI 10.1016/j.disc.2018.09.030  
Bounds the average degree one vertex beyond a block and supplies the upper bound in Section 9.

## Revision history

- **Revision 1** · 2026-12-17 · FMR v0.5.38 · Initial preprint release.

- **Revision 2** · 2026-12-17 · FMR v0.5.39 · Proof review tightened several steps of the argument and states more precisely which parts the Lean proofs cover.

- **Revision 3** · 2026-12-18 · FMR v0.5.46 · Proof review added an example to the definition, a sharper lower-bound count and two open questions, and the paper now states precisely what Lean checks.

- **Revision 4** · 2026-12-19 · FMR v0.5.57 · The paper sharpens the degree estimates, gives exact Ramsey numbers for stars, illustrates the block argument and extends the Lean path count.

- **Revision 5** · 2026-12-19 · FMR v0.5.59 · Sections 1 and 4 now include the six-point and 31-slot examples. The illustrated guide separates the source question from its explanation and states the assumptions for scheduling and solver tests.
- **Revision 6** · 2026-12-19 · FMR v0.5.60 · The abstract states the degree bound and the construction. The notation for section references is consistent. The guide now keeps the same line styles for both colors when adding a link.

**Initial research time** · 4h 09m. Approximate share of 12 h 28 min of active work across three papers, divided equally. Individual paper times were not measured. This estimate covers the initial research only.

**AI disclosure** · The author used multiple frontier AI models through his Formal Metaframework for Reasoning (FMR) to conduct automated mathematical research, develop, review and verify proofs, perform computational experiments and prepare and revise this manuscript.

[Champion this preprint](https://cognitevo.aron-homberg.de/?claim=ramsey-c4) · [File a review](https://cognitevo.aron-homberg.de/?review=ramsey-c4)

## License

The paper is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
