"""Linux process-tree measurements for the paper's computational comparisons.

Start one command in a fresh session. Measure elapsed time and wait4 resource
usage, plus sampled sum of resident pages across the command's process group.
The latter may count shared pages more than once and miss short peaks.
Run from the supplement directory. Use -- before the actual command.
"""
import json,os,platform,sys,time,subprocess
from pathlib import Path

def measure(argv,log):
    interval=0.1
    page=os.sysconf('SC_PAGE_SIZE')
    peak=samples=0
    start=time.monotonic()
    with Path(log).open('xb') as f:
        proc=subprocess.Popen(argv,stdout=f,stderr=subprocess.STDOUT,start_new_session=True)
        while True:
            pid,status,usage=os.wait4(proc.pid,os.WNOHANG)
            if pid:
                proc.returncode=os.waitstatus_to_exitcode(status)
                break
            total=0
            for entry in Path('/proc').iterdir():
                if not entry.name.isdigit():
                    continue
                try:
                    if os.getpgid(int(entry.name))==proc.pid:
                        total+=page*int((entry/'statm').read_text().split()[1])
                except (ProcessLookupError,FileNotFoundError,PermissionError,IndexError):
                    continue
            samples+=1
            peak=max(total,peak)
            time.sleep(interval)
    elapsed=time.monotonic()-start
    if proc.returncode:
        raise SystemExit(f'failed with code {proc.returncode}, see {log}')
    cpu=next((x.split(':',1)[1].strip() for x in Path('/proc/cpuinfo').read_text().splitlines()
              if x.startswith('model name')),'unknown')
    return dict(command=argv,os=platform.system(),machine=platform.machine(),cpu=cpu,
                python=platform.python_version(),affinity=sorted(os.sched_getaffinity(0)),
                jobs=os.environ.get('C59_JOBS','2'),elapsed_s=round(elapsed,4),
                user_s=round(usage.ru_utime,4),system_s=round(usage.ru_stime,4),
                max_individual_kib=usage.ru_maxrss,sampled_group_bytes=peak,
                samples=samples,interval_s=interval)
if __name__=='__main__':
    if len(sys.argv)<4 or sys.argv[2]!='--':
        raise SystemExit('Example: python3 benchmarks/measure.py lean.log -- python3 run.py lean')
    print(json.dumps(measure(sys.argv[3:],sys.argv[1]),indent=2))
