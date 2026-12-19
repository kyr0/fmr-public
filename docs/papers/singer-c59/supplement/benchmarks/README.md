# Revision 4 measurements for §10

[Full log](r4/singer.log) · [Full timing](r4/singer.json) · [Main axiom audit](../axioms.json) · [511 source hashes](modules.txt)

All rows of Table 5 and all three repetitions of the executable comparison used the same shared Linux x86-64 guest. It reported AMD EPYC 9V74, with nine logical CPUs available. The toolchain was Python 3.12.16, GCC 14.2.0, Lean 4.19.0 and Z3 5.5.0. No GPU was used. The raw JSON gives elapsed, user and system times in seconds. Other work overlapped on the host. Timings reflect both search costs and contention.

Run the commands below from the supplement directory. Use fresh log names. Adjust the affinity masks if necessary. We ran the three groups on disjoint CPU masks with overlapping execution windows. Each row represents a single run. The seven-worker proof uses parallel terminal batches and serial stages. The field command repeats three modules included in the 511-module run. Do not add these times.

~~~sh
C59_JOBS=7 taskset -c 0-6 python3 benchmarks/measure.py singer.log -- python3 run.py singer > singer.json
python3 audit.py singer.log
for m in field enumerate independent python z3
do
  C59_JOBS=1 taskset -c 8 python3 benchmarks/measure.py "$m.log" -- python3 run.py "$m" > "$m.json"
done
for i in 1 2 3
do
  taskset -c 7 python3 benchmarks/compare.py > "programs$i.json"
done
~~~

Each table row corresponds to one pair of files in [r4/](r4/). [measure.py](measure.py) samples the sum of process-group resident pages every 100 ms. This can double-count shared pages or miss short peaks. Polling also increases the measured wall time by up to roughly one sample interval plus scheduling delay. Linux wait4 reports the largest individual resident high-water mark, including launcher overhead. Convert bytes to MiB by dividing by 2²⁰ and KiB to MiB by dividing by 1,024. The complete proof took 592.3199 s and reached 4,162,236,416 sampled bytes (3.88 GiB).

[compare.py](compare.py) times each executable separately after compiling, including setup and output. It verifies the output outside that interval. The paper gives the medians of [run 1](r4/programs1.json), [run 2](r4/programs2.json) and [run 3](r4/programs3.json). The BBMC2 control only tackles the capped decision problem. Its expansion count does not predict the time to finish. The two enumeration programs cover both target sizes.

[Additional checks](r4/checks.log) and [smaller-order sweeps](r4/sweep.log) have their own transcripts. These do not enter Table 5. From the expanded directory in the outer archive, run `sha256sum -c ../supplement/benchmarks/modules.txt` to compare all 511 Lean files. The [earlier measurements](previous/README.md) refer to previous revisions and are retained for comparison only. Their hashes and axiom logs describe those earlier files.
