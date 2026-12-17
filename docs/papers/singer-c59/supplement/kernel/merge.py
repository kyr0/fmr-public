"""Prove the internal nodes, consuming one checked child per selected bit."""
from split import *
from plan import due

def join(k):
    i,m=k
    live=m & due[i]
    head=statement(k) + f"\n  split {25-i-1} {i} {m:#x} (\n"
    head+=f"    let f := branch {25-i-1} {i} {m:#x}\n"
    j=1180
    for d,z,v in splits[k]:
        assert 1<<d == live & -live and z==m & rows[d]
        j-=1
        head+=f"    push f {j} {live:#x} {names[(i+1,z)]} (\n"
        live-=1<<d
    assert live==0
    return head+f"    done f {j}"+")"*(1181-j)+"\n\n"

def assemble():
    # Group disjoint subtrees at level three. Finish the first two levels last.
    bins=[(0,j,[]) for j in range(12)]
    def walk(k):
        nodes=[]
        for d,z,v in splits[k]:
            if v>cap:nodes.extend(walk((k[0]+1,z)))
        nodes.append(k)
        return nodes
    for k in splits:
        if k[0]==3:
            subtree=walk(k)
            cost,j,values=heapq.heappop(bins)
            heapq.heappush(bins,(cost+sum(1+len(splits[z]) for z in subtree),j,values+subtree))
    assert sum(len(ns) for _,_,ns in bins)==sum(i>=3 for i,m in splits)
    Path("Forest.lean").write_text("import Join\n"+"".join(f"import Shard{j}\n" for j in range(480))+"\n/-! Paper · Formal verification and reproduction. All terminal batches. -/\n")
    for _,j,vs in bins:
        Path(f"Cluster{j}.lean").write_text("import Forest\n"+prologue+"".join(join(k) for k in vs)+end)
    Path("Root.lean").write_text("".join(f"import Cluster{j}\n" for j in range(len(bins)))+
       prologue+"set_option exponentiation.threshold 1200\n"+"".join(join(k) for k in splits if k[0]<=2)+
       f"/-- Every branch of the normalized 25-shift search closes. -/\n"+
       f"theorem exhausted : closed 24 1 (adj 0 &&& (2^1180 - 1)) = true := {names[(1,rows[0])]}\n"+
       "#print axioms exhausted\n"+end)
if __name__=="__main__":assemble()
