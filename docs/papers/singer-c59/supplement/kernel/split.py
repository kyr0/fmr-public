"""Emit the small kernel goals in balanced batches. The root will use each goal by reference."""
import json,heapq
from pathlib import Path
from plan import cap, rows
splits={(i,m):c for i,m,c in json.loads(Path("plan.json").read_text())}
leaves={(i+1,z):v for (i,m),kids in splits.items() for d,z,v in kids if v<=cap}
names={key:f"leaf{j}" for j,key in enumerate(leaves)}
names.update({key:f"join{j}" for j,key in enumerate(splits)})
prologue="""/-! Paper · Exhaustion and the extremal classes

Each leaf proves that no continuation of the stated length survives.
The arguments of closed give the remaining length, the next index and
the mask of still compatible later ranks. A join checks every child.
-/
namespace CyclicPacking.Kernel539
set_option autoImplicit false
set_option maxHeartbeats 8000000
set_option maxRecDepth 8192
"""
end="end CyclicPacking.Kernel539\n"
def statement(k):
    i,m=k
    return f"theorem {names[k]} : closed {25-i} {i} {m:#x} = true := "
def build():
    heap=[(0,j,[]) for j in range(480)]
    for v,k in sorted(((v,k) for k,v in leaves.items()),reverse=True):
        u,j,t=heapq.heappop(heap)
        t.append(k)
        heapq.heappush(heap,(v+u,j,t))
    print("batches",len(heap),"range",min(heap)[0],max(heap)[0])
    for u,j,t in sorted(heap):
        Path(f"Shard{j}.lean").write_text("import Branch\n"+prologue+"".join(statement(k)+"by decide +kernel\n" for k in t)+end)
if __name__=="__main__":build()
