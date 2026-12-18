# Analytic bounds for the 20-mark tile

The conflict graph \(G\) has an edge between distinct shifts exactly when their tiles overlap. The compatibility graph \(H=\overline G\) joins distinct shifts with disjoint tiles. A packing is an independent set in \(G\) and a clique in \(H\). Only the last three columns bound **independence** in their own row. Decimal entries are rounded to six places. The [full report](bounds.json) encloses each real number between adjacent multiples of \(10^{-16}\).

| Graph | Degree | Least eigenvalue | Frequencies | Hoffman | Lovász \(\vartheta\) | Delsarte–Schrijver \(\vartheta'\) |
|---|---:|---:|---:|---:|---:|---:|
| Conflict | 326 | −25.338618 | ±425 | 85.101858 | 46.298827 | 43.637025 |
| Compatibility | 853 | −104.726194 | ±44 | 129.031565 | 25.486607 | 25.486607 |

Cell counting gives at most \(1180/20=59\) translates. Taking floors in the conflict row gives upper bounds of 85, 46 and 43 on the packing size. All leave size 25 undecided. The two entries near 25.49 concern families whose tiles intersect pairwise. The common displayed interval makes no claim of exact equality. This calculation is separate from the proof of the maximum.

## Reproduction

From this directory run

```sh
python3 -I -S -B check.py
```

[check.py](check.py) uses the 20 explicit residues, the [integer vectors](certificate.json) and Python standard-library arithmetic. It recomputes all intervals and checks them against the report. Verification has no dependency on a linear programming solver or a floating-point library.

To discover witnesses again, run the following in an environment with NumPy and SciPy. The output directory must be new.

```sh
python3 -B generate.py regenerated
cmp bounds.json regenerated/bounds.json
```

[generate.py](generate.py) was tested with Python 3.12.16, NumPy 2.3.5 and SciPy 1.17.0. Two HiGHS dual-simplex solves estimate the support and tight frequencies of the two conflict-graph programs. For each, the complementary slots and frequencies suggest a second vector. The script solves these four linear systems, refines the residuals with integer arithmetic and raises the coefficient at zero to ensure Fourier positivity. It calls the checker on the result. Solver behavior may affect discovery. The proof uses only the verified inequalities.

## Spectrum and the multiplier 44

Set \(n=1180\), \(F=(C-C)\setminus\{0\}\) and \(A=\mathbb Z_n\setminus(F\cup\{0\})\). The adjacency operators are convolution by the indicators of \(F\) and \(A\). For a real even function \(u\) use the unnormalized transform

\[
\widehat u(j)=\sum_{x\in\mathbb Z_n}u(x)\cos(2\pi jx/n).
\]

The sine terms vanish by symmetry. Applying the adjacency operators to characters gives eigenvalues \(\lambda_G(j)=\widehat{1_F}(j)\) and \(\lambda_H(j)=\widehat{1_A}(j)\). For \(j\ne0\) their sum is \(-1\).

For a regular graph of degree \(d\) and least eigenvalue \(\tau\), decompose the indicator of an independent set of size \(k\) into its constant and orthogonal parts. Its adjacency quadratic form is zero, so

\[
0\ge d k^2/n+\tau(k-k^2/n),\qquad k\le -n\tau/(d-\tau).
\]

The check separates each least eigenvalue from every other frequency up to sign. Thus \(\pm44\) uniquely maximize \(\lambda_G(j)\) over nonzero frequencies. Equivalently, they minimize

\[
\sum_{x\in F}|1-\exp(2\pi i jx/n)|^2=2(326-\lambda_G(j)).
\]

This gives a geometric interpretation of the projection \(44x\bmod1180=4(11x\bmod295)\). It minimizes the sum of squared chord lengths for forbidden differences on the unit circle. This criterion does not compare the sizes of search trees.

## The two linear programs

For either connection set \(E=F\) or \(A\), take a real even \(u\) with

\[
u(0)=1,\qquad u|_E=0,\qquad \widehat u(j)\ge0\quad (j\in\mathbb Z_n).
\]

The maximum of \(S(u)=\widehat u(0)=\sum_xu(x)\) is the Lovász number. Indeed, the trace-one formulation maximizes the sum of entries of a real symmetric positive semidefinite matrix vanishing on edges. Translation averaging preserves feasibility and the objective. The resulting matrices are exactly \(X_{xy}=u(y-x)/n\), whose eigenvalues are \(\widehat u(j)/n\). Adding entrywise nonnegativity, equivalently \(u\ge0\), gives Schrijver's \(\vartheta'\), the Delsarte linear program for the cyclic distance classes. Both optima bound the independence number. A nonempty independent set \(B\) supplies \(u(x)=|B\cap(B+x)|/|B|\) with \(S(u)=|B|\) and Fourier transform \(\lvert\widehat{1_B}(j)\rvert^2/|B|\), using the complex transform on \(1_B\).

## Two-sided certificates

Each array stores indices 0 through 590. Extend it evenly modulo 1,180 and divide by its first entry. The checker verifies nonnegative Fourier coefficients for all four normalized vectors, as well as the conditions below.

| Vector | Further conditions |
|---|---|
| \(f\) | Zero on \(F\) |
| \(r\) | Zero on \(A\), nonnegative everywhere |
| \(p\) | Zero on \(F\), nonnegative everywhere |
| \(q\) | Nonpositive on \(A\) |

For a feasible \(u\) and a test vector \(v\) with nonnegative transform, Parseval gives

\[
S(u)S(v)\le\sum_j\widehat u(j)\widehat v(j)=n\sum_x u(x)v(x).
\]

For the conflict program choose \(v=r\). For the compatibility program choose \(v=f\). The inner product is one in either case. In the nonnegative conflict program take \(v=q\), giving an inner product at most one. Since all four sums are positive, feasibility and these inequalities give

\[
\begin{aligned}
S(f)&\le\vartheta(G)\le n/S(r),\\
S(p)&\le\vartheta'(G)\le n/S(q),\\
S(r)&\le\vartheta'(H)\le\vartheta(H)\le n/S(f).
\end{aligned}
\]

The verifier evaluates these ratios exactly. For cosines it brackets \(\pi=16\arctan(1/5)-4\arctan(1/239)\) using 32 and 33 terms of the alternating series. In the first quadrant it rounds the lower angle down to a multiple of \(10^{-32}\). At the resulting rational \(x\), the degree-40 cosine polynomial has absolute error at most \(x^{41}/41!\). The difference from the upper angle bounds the additional error because \(|\cos'|\le1\). Reflection supplies the other quadrants. The verifier rounds both endpoints outward, chooses the endpoint according to each coefficient's sign, and sums integers. Every Fourier inequality is checked for all frequencies up to sign, counting indices 0 and 590 once each and all other stored indices twice.

## References

- W. H. Haemers, [Hoffman's ratio bound](https://arxiv.org/pdf/2102.05529), Theorem 1, *Linear Algebra and its Applications* **617** (2021), 215–219. [DOI](https://doi.org/10.1016/j.laa.2021.02.010).
- A. Schrijver, [A comparison of the Delsarte and Lovász bounds](https://ir.cwi.nl/pub/9904/9904D.pdf), *IEEE Transactions on Information Theory* **25** (1979), 425–429. [DOI](https://doi.org/10.1109/TIT.1979.1056072).
- E. DeCorte, D. de Laat and F. Vallentin, [Fourier analysis on finite groups and the Lovász theta-number of Cayley graphs](https://arxiv.org/pdf/1307.5703), Theorem 2, 2013 preprint.
