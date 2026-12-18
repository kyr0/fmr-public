"""Rebuild the proof in a fresh directory using Lean 4.19.0 and Python only.

Paper · Formal verification and reproduction
No compiled proof objects are supplied. Python chooses the shape of the
certificate. Lean checks the entire tree and proves the literal statement.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse, os, re, shutil, subprocess, sys, tempfile, time

HERE = Path(__file__).resolve().parent
SHARED = HERE.parent / "lean"
FOUNDATIONS = ("Packing","Singer","Window","Rotation","Transfer")
MODULES = ("Core539","Branch","Join","Rows","Rank","Coverage","Maximum","Literal")
STANDARD = {"propext","Quot.sound","Classical.choice"}
PREFIX = "CyclicPacking.Kernel539."

def require(condition,message):
    if not condition:
        raise ValueError(message)

def prepare(work):
    """Emit the certificate in a temporary folder. Only the sources are inputs."""
    for module in FOUNDATIONS+MODULES:
        root = SHARED if module in FOUNDATIONS else HERE
        shutil.copyfile(root/(module+".lean"),work/(module+".lean"))
    for script in ("plan.py","split.py","merge.py"):
        subprocess.run([sys.executable,"-B",str(HERE/script)],cwd=work,check=True)
    sources = list(work.glob("*.lean"))
    require(len(sources)==507,"Unexpected source file count")
    for path in sources:
        source=path.read_text(encoding="utf-8")
        require(not re.search(r"\b(?:native_decide|ofReduceBool|trustCompiler|axiom|admit|sorry|sorryAx|unsafe|partial|implemented_by|extern)\b|\+native",source),"Unexpected token in "+path.name)
    print("Generated and checked the inventory of 507 Lean source files.",flush=True)

def build(work,jobs):
    env=dict(os.environ,LEAN_PATH=str(work))
    lean=shutil.which("lean")
    require(lean,"Lean 4.19.0 is required on PATH")
    version=subprocess.check_output([lean,"--version"],env=env,cwd=work,text=True)
    print(version.strip(),flush=True)
    require("version 4.19.0," in version,"Use Lean 4.19.0")
    def check(module):
        # Each declaration gets its own evaluation. Disabling parallel elaboration
        # keeps a batch from holding several large reduction caches at once.
        cmd=[lean,"-j1","-DElab.async=false","-DwarningAsError=true",
             "-o",module+".olean",module+".lean"]
        result=subprocess.run(cmd,cwd=work,env=env,capture_output=True,text=True)
        if result.returncode or result.stderr:
            raise RuntimeError(f"{module} exit {result.returncode}\n{result.stdout}\n{result.stderr}")
        if module not in ("Literal","Maximum","Root"):
            return
        print(result.stdout.strip(),flush=True)
        reports={}
        for line in result.stdout.splitlines():
            match=re.fullmatch(r"'([^']+)' depends on axioms: \[(.+)\]",line)
            require(match is not None, "Unexpected axiom output "+line)
            reports[match[1]]=set(match[2].split(", "))
            require(reports[match[1]]<=STANDARD,"Additional dependency "+line)
        if module=="Literal":
            expected={"CyclicPacking.lower","IndependentStatement.maximum"}
            expected.update(PREFIX+x for x in ("row_mem","rerank","upperIf","exhausted","no25","optimum"))
            require(set(reports)==expected,"Missing declaration in transitive audit")
            require(reports["IndependentStatement.maximum"]==STANDARD,"Unexpected dependencies")
    for module in FOUNDATIONS+MODULES[:-2]:
        check(module)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        for i,_ in enumerate(pool.map(check,(f"Shard{i}" for i in range(480))),1):
            if i%20==0:print(f"{i}/480 terminal batches checked",flush=True)
        check("Forest")
        list(pool.map(check,(f"Cluster{j}" for j in range(12))))
    for module in ("Root","Maximum","Literal"):
        check(module)
    print("Verified the literal maximum using only the three standard axioms.",flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jobs",type=int,default=int(os.environ.get("C59_JOBS","2")))
    parser.add_argument("--emit",type=Path,help="Also preserve all Lean source files in a new directory")
    args=parser.parse_args()
    require(args.jobs>0,"Use a positive number of parallel workers")
    start=time.monotonic()
    # Optional new directory for inspection and separate derived-tile replay.
    # Require it to be fresh. No earlier compiled module is trusted on entry.
    target=os.environ.get("C59_SAVE_BUILD")
    if target:
        path=Path(target).resolve()
        path.mkdir()
        prepare(path)
        build(path,args.jobs)
        print("Finished in %.1f seconds."%(time.monotonic()-start))
        return
    with tempfile.TemporaryDirectory(prefix="singer-proof-") as directory:
        work=Path(directory).resolve()
        prepare(work)
        if args.emit:
            args.emit.mkdir(parents=True)
            for path in work.glob("*.lean"):
                shutil.copyfile(path,args.emit/path.name)
        build(work,args.jobs)
    print("Finished in %.1f seconds."%(time.monotonic()-start))

if __name__=="__main__":
    main()
