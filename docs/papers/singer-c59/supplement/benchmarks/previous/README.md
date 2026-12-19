# Resource measurements for §10

Run everything below from the supplement directory on Linux. Use fresh log names. Adjust CPU numbers to match the available affinity mask. One end-to-end observation per command, shared host, no isolation of memory bandwidth or other activity. The machine reported AMD EPYC 9V74, x86-64. The reference runs used Python 3.12.16, GCC 14.2.0, Lean 4.19.0 and z3-solver 5.5.0.0. The number of logical processors available to the job was nine. Each listed job was restricted further. No conclusion about other machines follows.

```sh
C59_JOBS=3 taskset -c 0-2 python3 benchmarks/measure.py lean.log -- python3 run.py lean
taskset -c 3 python3 benchmarks/measure.py field.log -- python3 run.py field
for m in enumerate independent python z3
do
  taskset -c 8 python3 benchmarks/measure.py "$m.log" -- python3 run.py "$m"
done
taskset -c 6 python3 benchmarks/compare.py
taskset -c 4 python3 benchmarks/compare.py
taskset -c 4 python3 benchmarks/compare.py
```

The lean row covers 507 modules. The field row covers the three independent construction modules. Neither row includes compiling the final transfer module SingerMaximum.lean. Both parts and that transfer are built by `python3 run.py singer`. The reference run kept the new temporary build directory with C59_SAVE_BUILD so the transfer could reuse the 507 newly compiled modules. The field modules were recompiled before that final link. The [audit](audit.txt) records the final theorem dependencies. The figures in Table 5 are measurements of actual commands, not a sum estimating the full verification time.

The JSON files named after check commands report elapsed and CPU seconds from a Linux parent. The wrapper samples a sum of process-group resident pages approximately every 100 ms. Its polling adds up to roughly a sample interval plus scheduling delay to wall time. It can miss transient peaks and double-count shared pages. Linux wait4 returns the largest individual resident high-water mark, in KiB. This can include the launcher at fork. MiB means 1,048,576 bytes. The jobs setting only applies to the parallel Lean build.

For the three single-threaded programs, compare.py times each precompiled executable through exit using blocking wait4. Every run includes graph or table setup, the search and output. Compilation, correctness checks and control cases are outside this timed region. The three reports programs.json, programs2.json and programs3.json give raw wall, user and system times. The paper reports medians of wall times. The executable runs cover a different workload from the end-to-end commands, and host contention is visible in the wall and CPU time differences. The comparator runs only the capped decision search. No conversion between its expansion count and projected search time is assumed.

## Revision 3 replay of the field-to-maximum proof

[Timing and memory](revision3.json) and [full log](revision3.log) refer to the end-to-end command below on 18 December 2026. Seven workers shared a nine-CPU affinity mask on a Linux x86-64 guest reporting AMD EPYC 9V45. The run used Python 3.12.16 and Lean 4.19.0. Other jobs ran concurrently. The group value sums sampled RSS and can count shared pages more than once. It differs from the largest single-process RSS. The original component timings above use a different CPU and worker count.

```sh
C59_JOBS=7 python3 benchmarks/measure.py replay.log -- python3 run.py singer > replay.json
```
