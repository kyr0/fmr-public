---
schema: fmr-paper-prospect/2
slug: singer-c59
title: "The maximum packing of the Singer tile C59 is 24"
subtitle: "Coincident projections and the classification of maximum packings"
author: "Aron Homberg"
type: preprint
domain: combinatorics
field: "Combinatorics"
subfield: "Difference sets and cyclic packings"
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
  - claim: "Theorem 1 and its transfer to normalized classical blocks"
    status: "Formally verified"
  - claim: "General ordering rule in Theorem 2"
    status: "Mathematically proved"
  - claim: "Classification and search comparisons"
    status: "Computationally supported"
original_models:
  - "OpenAI GPT-6.3 Astra Pro"
review_models:
  - "OpenAI Codex (GPT-6)"
cover: paper.png
illustrations:
  - step: 1
    path: supplement/prospect/singer-c59-1.svg
    sha256: "2efe3a4a84f293e2c531577802f8c7342aadaab5eb2219f1e1d18708a0154408"
  - step: 2
    path: supplement/prospect/singer-c59-2.svg
    sha256: "fc0bdddb0b9fc1f9dd0db921b5c44e38b1aad8127800f2ee0da40997623baf79"
  - step: 3
    path: supplement/prospect/singer-c59-3.svg
    sha256: "7bd7540923a2826414943bbf67855e2e5b00804986b4498f65c9a226d7e466e8"
  - step: 4
    path: supplement/prospect/singer-c59-4.svg
    sha256: "08ebeb9caa76aaa046927a5e7a879803bbc1404889d2f0314cf0daa3e982ec66"
  - step: 5
    path: supplement/prospect/singer-c59-5.svg
    sha256: "d64356671359abcb5212ef52475e102b2b18be0450d874cf54729c9977f0aac5"
  - step: 6
    path: supplement/prospect/singer-c59-6.svg
    sha256: "9a571213b3f172a24103db1810bb707e1d0f54e73176d92a43a1acc84efdc6b9"
question: "If 700 slots are still empty, why can’t we fit 20 more marks?"
context: "A Singer difference set marks a ring so that each nonzero clockwise offset occurs for exactly one ordered pair of marks. James Singer constructed these sets in 1938. Grouping the $3{,}540$ nonzero positions of the order-$59$ ring into triples turns a normalized block of $60$ marks into the tile $C_{59}$ with $20$ marks on $1{,}180$ slots. How many rotated copies fit without sharing a slot?"
problem:
  heading: "The packing problem"
  origin: "Vedran Krčadinac’s table lists $1{,}180$ normalized Singer blocks for the group of $3{,}541$ positions. The question mark concerns a complete tiling. By Tabak (2018), each block in such a tiling must be normalized, meaning that its labels sum to $0$ modulo $3{,}541$. Section 3 groups the nonzero positions into triples so that normalized classical blocks become rotations of one tile and overlaps are preserved in both directions. A tiling would need $59$ disjoint copies. This paper asks how many actually fit."
  stated_by: "Vedran Krčadinac"
  institution: "University of Zagreb"
  date: "2024-09-19"
  url: "https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43"
  intro: "Picture a strip of $1{,}180$ slots numbered $0$ through $1{,}179$, joined end-to-end into a ring. Imagine a rigid stencil called $C_{59}$ that stamps $20$ marks at fixed spacings. You may rotate the stencil by any whole number of slots before stamping. How many copies can you stamp around the ring without marking any slot twice?"
  original_statement: "?"
  statement: "Can $59$ classical Singer blocks of order $59$ cover all $3{,}540$ nonzero positions exactly once?"
answer: "Exactly $24$ copies fit, occupying $480$ of the $1{,}180$ slots. The $700$ empty slots would have to contain all $20$ marks of another copy at the prescribed spacings. Even rearranging every copy cannot make room for a $25$th. A full cover would require $59$ copies."
applications_lead: "The bound applies when synchronized users share one repeating frame and can choose only the starting slot of the same pulse pattern."
applications:
  - field: "Time-slotted wireless scheduling"
    text: "If each sensor sends the $20$ single-slot bursts of $C_{59}$ in every $1{,}180$-slot frame, at most $24$ sensors can share one receiver without a collision."
  - field: "Optical orthogonal codes"
    text: "For synchronized optical transmitters using shifts of $C_{59}$, exactly $24$ pulse trains can occupy disjoint slots. Allowing nonzero overlap or unknown relative delays changes the problem."
license: CC-BY-4.0
looking_for:
  - champion
  - reviews
research_time: "4h 09m"
time_basis: "Approximate share of 12 h 28 min of original research across three papers, divided equally. Later revisions are excluded. Individual paper times were not measured."
history_basis: "The author supplied the release history, website routes and license. These notes describe revision 6 of the preprint."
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
  - revision: 4
    date: "2026-12-18"
    fmr_version: "0.5.56"
    note: "The comparison covers every nonzero multiplier up to sign at orders 17 and 41. A counting argument explains a tie at order 8. Lean now checks that the labels cover all normalized classical blocks at order 59."
  - revision: 5
    date: "2026-12-19"
    fmr_version: "0.5.59"
    note: "The reading guide now states the source question separately from its explanation, uses a worked example with labeled diagrams and specifies when the applications fit the model."
  - revision: 6
    date: "2026-12-19"
    fmr_version: "0.5.60"
    note: "The abstract distinguishes the packing maximum from the enumeration of optimal arrangements. The guide explains why equal labels need not mean a collision. The Fourier notation has been reset."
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
    locator: "Slide 32 of 33, PDF p. 43, row q = 59, Tiling column"
    url: "https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43"
    doi_status: "No DOI located for the presentation"
    institution: "University of Zagreb"
    description: "The table marks the order-59 tiling with a question mark. It gives no proposed maximum."
  - id: Custic2015
    role: "Method"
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
    doi: "10.1016/j.laa.2021.02.010"
    description: "Explains the eigenvalue bound used for comparison."
  - id: decorte2013
    role: "Fourier bound"
    title: "Fourier analysis on finite groups and the Lovász theta-number of Cayley graphs"
    authors:
      - "Evan DeCorte"
      - "David de Laat"
      - "Frank Vallentin"
    date: "2013"
    date_type: preprint
    venue: "arXiv"
    locator: "Theorem 2"
    url: "https://arxiv.org/abs/1307.5703"
    doi: "10.48550/arXiv.1307.5703"
    description: "Explains how to exploit symmetry when computing a graph bound."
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
    doi: "10.1109/TIT.1979.1056072"
    description: "Compares linear programming and theta bounds."
  - id: prosser2012
    role: "Search baseline"
    title: "Exact Algorithms for Maximum Clique: A Computational Study"
    authors:
      - "Patrick Prosser"
    date: "2012"
    date_type: publication
    venue: "Algorithms"
    locator: "Sections 2.4.1 and 4.3"
    url: "https://doi.org/10.3390/a5040545"
    doi: "10.3390/a5040545"
    description: "Describes the maximum-clique search used for comparison."
  - id: lean2026
    role: "Proof checking"
    title: "The Lean Language Reference"
    authors:
      - "Lean"
    date: "2026-12-17"
    date_type: accessed
    venue: "Lean documentation"
    locator: "Tactic Reference, decide +kernel"
    url: "https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/"
    description: "Documents the proof-checking evaluation used in the supplement."
verification: "Lean's kernel checks the construction of the $20$ marks, the packing of $24$ copies, the exclusion of $25$ and the transfer to all normalized classical blocks of order $59$. Section 10 gives replay instructions. A separate computation counts $8{,}260$ maximum sets of starts, in nine classes under rotation or eight if the sets of starts may also be reflected."
scope: "The maximum of $24$ applies to cyclic shifts of $C_{59}$ and to classical order-$59$ blocks whose labels sum to zero modulo $3{,}541$. Allowing independent translations of the original blocks changes the problem. Theorem 2 proves the general ordering rule mathematically, while Lean checks the order-$59$ instance needed for the maximum. The classification and search comparisons rely on separate computations."
open_questions:
  - "For every prime power $q \\equiv 2 \\pmod 3$ with $q^2 + q + 1$ prime, is there a nonzero projection multiplier that minimizes both the conflict-distance sum and the number of prefixes visited when ruling out one copy above the maximum?"
example_files:
  - examples/check_singer.py
---

# The maximum packing of the Singer tile $C_{59}$ is 24

*Aron Homberg · Preprint · Combinatorics · Revision 6 · 2026-12-19*

[Read the paper](paper.pdf) · [Interactive edition](paper.html)

**If 700 slots are still empty, why can’t we fit 20 more marks?**

## Context

A Singer difference set marks a ring so that each nonzero clockwise offset occurs for exactly one ordered pair of marks. James Singer constructed these sets in 1938. Grouping the $3{,}540$ nonzero positions of the order-$59$ ring into triples turns a normalized block of $60$ marks into the tile $C_{59}$ with $20$ marks on $1{,}180$ slots. How many rotated copies fit without sharing a slot?

## The packing problem

Picture a strip of $1{,}180$ slots numbered $0$ through $1{,}179$, joined end-to-end into a ring. Imagine a rigid stencil called $C_{59}$ that stamps $20$ marks at fixed spacings. You may rotate the stencil by any whole number of slots before stamping. How many copies can you stamp around the ring without marking any slot twice?

## Result and scope

Exactly **$24$ copies** fit, occupying $480$ of the $1{,}180$ slots. The $700$ empty slots would have to contain all $20$ marks of another copy at the prescribed spacings. Even rearranging every copy cannot make room for a $25$th. A full cover would require $59$ copies.

## Explained step by step

### 1. Place one stencil

Imagine the ring with slot $0$ at the top. Count clockwise to $1{,}179$ and then return to $0$. Start the stencil at $0$. Its first two marks land at $0$ and $52$. The stencil is rigid, so choosing the first slot fixes all $19$ remaining marks.

![The ring has 20 unevenly spaced marks. Slot zero is at the top.](supplement/prospect/singer-c59-1.svg)

**Figure 1.** The $20$ marks of $C_{59}$ on the $1{,}180$-slot ring. Every rotated copy preserves these exact spacings.

### 2. Slide all 20 marks together

Keep the first copy in place and try two rotations of the second. Moving $13$ slots clockwise sends the first two marks to $13$ and $65$. Checking all $20$ marks shows no overlap. Moving $52$ slots instead sends those marks to $52$ and $104$. The first lands on the original mark at $52$, the only collision between these two copies.

![The first two marks move from 0 and 52 to 13 and 65, or to 52 and 104. The second move reuses 52.](supplement/prospect/singer-c59-2.svg)

**Figure 2.** Shift $13$ clears the original copy, whereas shift $52$ collides immediately at slot $52$.

### 3. Pack 24 copies cleanly

Keep the copies at $0$ and $13$ and add four more at $34$, $44$, $264$ and $274$. A quarter turn is $295$ slots because $4 \times 295 = 1{,}180$. Repeat the six starts at offsets $295$, $590$ and $885$. Checking all pairs confirms that the $24$ copies occupy $24 \times 20 = 480$ distinct slots, leaving $700$ empty.

![Each of six symbols groups four copies. The grid shows 480 occupied slots and 700 empty dots.](supplement/prospect/singer-c59-3.svg)

**Figure 3.** Read the ring from slot $0$ across $20$ rows of $59$. Each color and shape identifies one start and its three quarter-turn repeats. Small dots mark empty slots.

### 4. Try a 25th copy

Keep those $24$ copies fixed. Try each of the $1{,}180$ possible starts for another copy and count how many marks hit occupied slots. Eight starts tie for the fewest collisions. At one of them, $125$, the marks at $323$, $434$ and $485$ move to occupied slots $448$, $559$ and $610$. The other $17$ land in empty slots.

![Seventeen blue rings mark free slots. Three red crosses mark conflicts in slots 448, 559 and 610.](supplement/prospect/singer-c59-4.svg)

**Figure 4.** The same grid now shows the fixed packing in gray. Rings mark $17$ free slots reached by shift $125$. Crosses mark its three collisions.

### 5. Keep starts with matching labels

No extra copy fits this layout. Could rearranging the copies make room for $25$? To organize the search, label each start by multiplying it by $11$ and taking the remainder after division by $295$. This puts the labels on a smaller ring. The four starts $0$, $295$, $590$ and $885$ from step 3 all get label $0$. The label sorts the starts for the search. It does not say which slots a copy covers. These four copies fit together, so we keep ties and test collisions on the original ring.

![Four disjoint copies start at 0, 295, 590 and 885. The smaller circle assigns all four the same label, zero.](supplement/prospect/singer-c59-5.svg)

**Figure 5.** Four non-overlapping copies share projected label $0$, so equal labels are allowed and kept together.

### 6. Rule out every 25-copy layout

Sort the starts by label, keeping ties. Theorem 2 guarantees that any packing of $25$ copies could be rotated to start at $0$ with its second label at most $11$, its third at most $23$, and so on. The search extends each ordered list, called a *prefix*, by every collision-free start within the next limit. It finds $1{,}488$ prefixes of length $21$, $254$ of length $22$, $32$ of length $23$, $3$ of length $24$ and **none of length $25$**.

![At sizes 21, 22, 23, 24 and 25 the search retains 1,488, 254, 32, 3 and 0 prefixes, respectively.](supplement/prospect/singer-c59-6.svg)

**Figure 6.** The search for $25$ copies leaves just three prefixes of length $24$. None extends to a full list of $25$.

## Why the conclusion holds

The $24$ copies in step 3 prove that many fit. Testing the empty slots in step 4 only rules out extending that particular layout. To cover every layout, Theorem 2 compares the sorted labels with evenly spaced points on the smaller ring. Choosing the start furthest ahead of its evenly spaced point and rotating it to zero puts every later label within its limit. After $i$ starts the next label can be at most $295i/25$, rounded down. The search tries every such next start, keeping later candidates for their own turns. With no prefix of length $25$, there can be no packing of $25$ or more.

**Check the example** · Run [`python3 examples/check_singer.py`](examples/check_singer.py) from the paper folder to check the construction, packing and all single insertions. Add `--exhaustive` to repeat the search for $25$. The script uses only the Python standard library.

## Where this could help

The bound applies when synchronized users share one repeating frame and can choose only the starting slot of the same pulse pattern.

- **Time-slotted wireless scheduling** · If each sensor sends the $20$ single-slot bursts of $C_{59}$ in every $1{,}180$-slot frame, at most $24$ sensors can share one receiver without a collision.
- **Optical orthogonal codes** · For synchronized optical transmitters using shifts of $C_{59}$, exactly $24$ pulse trains can occupy disjoint slots. Allowing nonzero overlap or unknown relative delays changes the problem.

### Can a receiver take one more sensor?

Imagine sensors sharing one radio receiver, where each device transmits $20$ short bursts inside a repeating $1{,}180$-slot frame. Its firmware fixes the burst spacings to $C_{59}$, and an installer can only pick each device's starting slot.

Assume synchronized slots, one slot per burst and a receiver that can accept only one burst per slot. The $24$ starts in step 3 give a schedule. Even resetting every start time cannot accommodate a $25$th sensor. Clock drift, a different pattern or a receiver that separates simultaneous bursts would require a new analysis.

## Verification and reproducibility

Lean's kernel checks the construction of the $20$ marks, the packing of $24$ copies, the exclusion of $25$ and the transfer to all normalized classical blocks of order $59$. Section 10 gives replay instructions. A separate computation counts $8{,}260$ maximum sets of starts, in nine classes under rotation or eight if the sets of starts may also be reflected.

## Scope and limitations

The maximum of $24$ applies to cyclic shifts of $C_{59}$ and to classical order-$59$ blocks whose labels sum to zero modulo $3{,}541$. Allowing independent translations of the original blocks changes the problem. Theorem 2 proves the general ordering rule mathematically, while Lean checks the order-$59$ instance needed for the maximum. The classification and search comparisons rely on separate computations.

## Open questions

1. For every prime power $q \equiv 2 \pmod 3$ with $q^2 + q + 1$ prime, is there a nonzero projection multiplier that minimizes both the conflict-distance sum and the number of prefixes visited when ruling out one copy above the maximum?

   A multiplier sets the order of the search. Its score adds the shorter projected distances for all distinct directed offsets that cause collisions. Up to sign, the unique score minimizer also gives the smallest search at orders $17$ and $41$. At order $8$, four multipliers tie on score, but their searches visit $1$, $4$, $1$ and $64$ prefixes, respectively. [See the comparisons and order-8 proof](paper.pdf#page=12).

## Problem origins

**Original problem (Krčadinac, 2024, slide 32 of 33, PDF p. 43, row $q = 59$, Tiling column):** *"?"*

**What this means:** Can $59$ classical Singer blocks of order $59$ cover all $3{,}540$ nonzero positions exactly once?

Vedran Krčadinac’s table lists $1{,}180$ normalized Singer blocks for the group of $3{,}541$ positions. The question mark concerns a complete tiling. By Tabak (2018), each block in such a tiling must be normalized, meaning that its labels sum to $0$ modulo $3{,}541$. Section 3 groups the nonzero positions into triples so that normalized classical blocks become rotations of one tile and overlaps are preserved in both directions. A tiling would need $59$ disjoint copies. This paper asks how many actually fit.

[Vedran Krčadinac](https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43) · 2024-09-19

[See the question in the paper](paper.pdf#page=2)

### Sources

**Original covering question** · [Mosaics of projective planes](https://www.grad.hr/crocodays/2024/pres_2024/Kr%C4%8Dadinac.pdf#page=43)  
Vedran Krčadinac · 5th Croatian Combinatorial Days, Zagreb · 2024-09-19 · Slide 32 of 33, PDF p. 43, row q = 59, Tiling column  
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

- **Revision 4** · 2026-12-18 · FMR v0.5.56 · The comparison covers every nonzero multiplier up to sign at orders 17 and 41. A counting argument explains a tie at order 8. Lean now checks that the labels cover all normalized classical blocks at order 59.

- **Revision 5** · 2026-12-19 · FMR v0.5.59 · The reading guide now states the source question separately from its explanation, uses a worked example with labeled diagrams and specifies when the applications fit the model.
- **Revision 6** · 2026-12-19 · FMR v0.5.60 · The abstract distinguishes the packing maximum from the enumeration of optimal arrangements. The guide explains why equal labels need not mean a collision. The Fourier notation has been reset.

**Initial research time** · 4h 09m. Approximate share of 12 h 28 min of original research across three papers, divided equally. Later revisions are excluded. Individual paper times were not measured.

**AI disclosure** · The author used multiple frontier AI models through his Formal Metaframework for Reasoning (FMR) to conduct automated mathematical research, develop, review and verify proofs, perform computational experiments and prepare and revise this manuscript.

[Champion this preprint](https://cognitevo.aron-homberg.de/?claim=singer-c59) · [File a review](https://cognitevo.aron-homberg.de/?review=singer-c59)

## License

The paper is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
