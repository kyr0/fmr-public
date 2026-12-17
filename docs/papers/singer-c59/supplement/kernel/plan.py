"""Compute a proposed split. No result or count here is a proof premise."""
from pathlib import Path
C = [0,52,141,247,301,323,351,384,434,485,643,670,730,839,861,896,932,1048,1072,1154]
D = {(a-b)%1180 for a in C for b in C}
def rank(x):
    return 44*x%1180+x%4
ys = sorted(range(1180),key=rank)
assert all(rank(x)==i for i,x in enumerate(ys))
rows = [sum(1<<j for j in range(i+1,1180) if (ys[j]-x)%1180 not in D) for i,x in enumerate(ys)]
due = [(1<<(4*(295*i//25+1)))-1 for i in range(25)]
counts=[0]*25
splits={}
cap=4600
def size(i,m):
    counts[i-1]+=1
    s=1
    b=m&due[i]
    if i==24 and b:raise ValueError("25 possible")
    if not b:return s
    kids=[]
    while b:
        p=b&-b
        b-=p
        d=p.bit_length()-1
        z=m&rows[d]
        v=size(i+1,z)
        kids.append((d,z,v))
        s+=v
    if s>cap:
        splits[i,m]=kids
    return s
if __name__=="__main__":
    print('nodes',size(1,rows[0]),counts,flush=True)
    leaves={(i+1,z):v for (i,m),kids in splits.items() for d,z,v in kids if v<=cap}
    print('joins',len(splits),'leaves',len(leaves),'mass',sum(leaves.values()),'unique',len(set(z for i,z in leaves)))
    import json
    Path("plan.json").write_text(json.dumps([[i,m,k] for (i,m),k in splits.items()]))
