"""One Linux run per executable, checks after timing. Run from supplement/."""
from pathlib import Path
import tempfile,subprocess,sys,os,time,json
def run():
    compiler=os.environ.get("CXX","c++")
    flags=["-std=c++20","-O3","-Wall","-Wextra","-pedantic"]
    result=dict(compiler=subprocess.check_output([compiler,"--version"],text=True).splitlines()[0],
                affinity=sorted(os.sched_getaffinity(0)),flags=flags)
    with tempfile.TemporaryDirectory() as tmp:
        for name,path in [('difference','enumeration/enumerate.cpp'),
                          ('occupation','independent/enumerate.cpp'),
                          ('bbmc','baseline/bbmc.cpp')]:
            binary=Path(tmp)/name
            subprocess.run([compiler,*flags,path,'-o',binary],check=True)
            out=Path(tmp)/(name+'.out')
            with out.open("wb") as stream:
                start=time.monotonic()
                process=subprocess.Popen([binary],stdout=stream)
                pid,status,r=os.wait4(process.pid,0)
                elapsed=time.monotonic()-start
                process.returncode=os.waitstatus_to_exitcode(status)
                if process.returncode: raise ValueError(f"{name} failed")
            result[name]=dict(source=path,elapsed_s=round(elapsed,4),user_s=round(r.ru_utime,4),
                              system_s=round(r.ru_stime,4),max_individual_kib=r.ru_maxrss)
            if name=='occupation':
                subprocess.run([sys.executable,'-B','independent/verify.py',out],check=True,stdout=subprocess.DEVNULL)
            else:
                expected='data/enumeration.jsonl' if name=='difference' else 'baseline/expected.txt'
                if Path(expected).read_bytes()!=out.read_bytes():raise ValueError(name)
                if name=='bbmc': subprocess.run([binary,'--test'],check=True,stdout=subprocess.DEVNULL)
    print(json.dumps(result,indent=2))
if __name__=='__main__':run()
