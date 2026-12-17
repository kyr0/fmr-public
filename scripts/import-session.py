"""Derive relative timing data from a reconstructed session CSV, keeping subjects private."""
import csv
from datetime import datetime, timedelta, timezone
from pathlib import Path
import json
import sys

def timing(path):
    intervals = []
    first = previous = None
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for index, row in enumerate(csv.DictReader(stream), start=1):
            start, end = [datetime.fromisoformat(row[k].replace("Z", "+00:00"))
                          for k in ("request_utc", "final_reply_utc")]
            if first is None:
                first = previous = start
            duration = int(row["response_window_seconds"])
            gap = int(row["preceding_gap_seconds"])
            if (int(row["interval"]) != index or duration <= 0 or gap < 0
                    or start.utcoffset() != timedelta(0) or end.utcoffset() != timedelta(0)
                    or end - start != timedelta(seconds=duration)
                    or start - previous != timedelta(seconds=gap)):
                raise ValueError(f"Inconsistent timestamps at row {index}")
            intervals.append([int((start - first).total_seconds()), int((end - first).total_seconds())])
            previous = end
    if not intervals or first is None or previous is None:
        raise ValueError("Empty session")
    return {"startUtc": first.astimezone(timezone.utc).isoformat().replace("+00:00","Z"),
            "endUtc": previous.astimezone(timezone.utc).isoformat().replace("+00:00","Z"),
            "windowsSeconds": intervals}

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/import-session.py <session.csv>")
    print(json.dumps(timing(Path(sys.argv[1])), indent=2))
