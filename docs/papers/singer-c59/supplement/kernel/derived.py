"""Reproduce the field construction and its link to the kernel proof.
Paper §§3 and 9. The full route rebuilds all dependencies in an empty directory.
"""
import os,re,shutil,subprocess,sys,tempfile
from pathlib import Path
from verify import HERE,STANDARD,build,prepare,require

FIELD=("Trace59","Difference59","Lift59")
FINAL="SingerMaximum"

def extend(work,field_only=False):
    """Run after build(work,jobs) in the same process, or check only the field."""
    env=dict(os.environ,LEAN_PATH=str(work))
    lean=shutil.which("lean")
    require(lean,"Lean required")
    version=subprocess.check_output([lean,"--version"],env=env,cwd=work,text=True)
    require("version 4.19.0," in version,version)
    for module in (FIELD if field_only else FIELD+(FINAL,)):
        path=work/(module+".lean")
        shutil.copyfile(HERE/path.name,path)
        src=path.read_text()
        require(not re.search(r"\b(?:native_decide|ofReduceBool|trustCompiler|axiom|admit|sorry|sorryAx|unsafe|partial|implemented_by|extern)\b|\+native",src),"Unexpected token in "+module)
        reports=set()
        cmd=[lean,"-j1","-DElab.async=false","-DwarningAsError=true","-o",module+".olean",path.name]
        p=subprocess.run(cmd,cwd=work,env=env,capture_output=True,text=True)
        require(not p.returncode and not p.stderr,module+"\n"+p.stdout+p.stderr)
        for line in p.stdout.splitlines():
            m=re.fullmatch(r"'([^']+)' (?:does not depend on any axioms|depends on axioms: \[(.*)\])",line)
            require(m is not None, "Unexpected output "+line)
            require(not m[2] or set(m[2].split(', '))<=STANDARD,line)
            reports.add(m[1].split('.')[-1])
            print(line,flush=True)
        required=set(re.findall(r"^#print axioms (\w+)$",src,re.M))
        require(reports and reports==required,"Missing audit for "+module)
        if module==FINAL:
            require({'maximum','projective_maximum','bridge','lifted_size'}<=reports,"Incomplete final audit")

def main(mode):
    require(mode in ("field","singer"),"Choose field or singer")
    jobs=int(os.environ.get("C59_JOBS","2"))
    require(jobs>0,"Use a positive number of parallel workers")
    with tempfile.TemporaryDirectory(prefix="c59-") as tmp:
        work=Path(tmp).resolve()
        if mode=="singer":
            prepare(work)
            build(work,jobs)
        extend(work,mode=="field")

if __name__=="__main__":
    main(sys.argv[1])
