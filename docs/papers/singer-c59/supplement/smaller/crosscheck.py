"""Reconcile the independent bounded traversal with complete prefix levels (§11)."""
from csv import DictReader
from pathlib import Path
from math import gcd

HERE = Path(__file__).resolve().parent

def require(test):
    if not test:
        raise ValueError("Inconsistent comparison")

def records(name):
    with (HERE/name).open(newline="") as src:
        return list(DictReader(src))

def compare():
    reference = records("sweep17.csv") + records("sweep41.csv")
    independent = records("independent.csv")
    require(len(reference) == len(independent) == 338)
    for r, s in zip(reference, independent):
        require(all(s[k] == r[k] for k in ("q","m","gcd","L")))
        count = int(r["prefixes"])
        require(int(s["prefixes"]) == min(count, 500000))
        if count < 500000:
            require(r["status"] == s["status"] == "exact")
        else:
            require(s["status"] == "lower")
    print("Both traversals agree through the independent cutoff for all 338 classes.")

def subgroup(r, k):
    """Count from the definition, using residues modulo k to test disjointness."""
    n = r*k
    def cost(m):
        order = sorted(range(1,n), key=lambda x:m*x%n)
        def dfs(start, used):
            count = 1
            for i in range(start,len(order)):
                x = order[i]
                if (k+1)*(m*x%n) > n*len(used):
                    break
                if x%k not in used:
                    count += dfs(i+1,used | {x%k})
            return count
        return dfs(0,{0})
    zero = [m for m in range(1,n)
            if sum(min(m*d%n,(-m*d)%n) for d in range(k,n,k)) == 0]
    require(zero == list(range(r,n,r)))
    for m in zero:
        require(cost(m) == (r+1)**(gcd(m//r,k)-1))

if __name__ == "__main__":
    compare()
    for r in range(2,9):
        for k in range(2,13):
            subgroup(r,k)
    print("Checked the subgroup formula on 77 parameter pairs.")
