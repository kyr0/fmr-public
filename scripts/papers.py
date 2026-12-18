"""Audit pinned preprint bundles. Only create missing extracts on --extract."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import stat
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
PAPERS = ROOT / "docs" / "papers"
# The build writes these beside each extracted preprint. They describe the paper on the site and are not part of the
# sealed archive, which stays byte for byte as published.
SITE_FILES = {"prospect.md"}
# macOS Finder writes this into any folder it shows. Git ignores it, so it never reaches the site.
OS_FILES = {".DS_Store"}

def require(ok, message):
    if not ok:
        raise ValueError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def verify(paper, extract):
    slug = paper["slug"]
    require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug), "Invalid paper identifier")
    target = PAPERS / slug
    source = PAPERS / (slug + ".zip")
    require(not source.is_symlink() and not target.is_symlink(), "Unexpected symlink")
    require(sha(source.read_bytes()) == paper["sha256"], f"Archive mismatch: {slug}")
    files = {}
    with ZipFile(source) as bundle:
        for info in bundle.infolist():
            name = info.filename
            p = PurePosixPath(name)
            require(not (p.is_absolute() or ".." in p.parts or "\\" in name
                         or stat.S_ISLNK(info.external_attr >> 16)), f"Invalid entry: {name}")
            if info.is_dir():
                continue
            require(str(p) == name and name not in files, f"Ambiguous path: {name}")
            files[name] = bundle.read(info)
    require(not SITE_FILES & files.keys(), f"Archive contains a site file: {slug}")
    lines = files["SHA256SUMS"].decode().splitlines()
    sums = dict(line.split("  ", 1)[::-1] for line in lines)
    expected = {name: sha(data) for name, data in files.items() if name != "SHA256SUMS"}
    require(len(sums) == len(lines) and expected == sums, f"Incorrect file manifest: {slug}")
    require(files[paper["pdf"]].startswith(b"%PDF-"), f"Invalid PDF: {slug}")
    html = files[paper["html"]].decode()
    require(paper["title"] in html and paper["author"] in html and paper["date"] in html,
            f"Unexpected paper metadata: {slug}")
    # BibTeX braces protect capitals, as in {C59}; they are not part of the title.
    citation = files[paper["citation"]].decode().replace("{", "").replace("}", "")
    require(paper["title"] in citation, f"Unexpected citation: {slug}")
    if extract and not target.exists():
        target.mkdir()
        for name, data in files.items():
            dest = target / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
    paths = list(target.rglob("*"))
    require(not any(p.is_symlink() for p in paths), f"Symlink under {slug}")
    actual = {p.relative_to(target).as_posix() for p in paths
              if p.is_file() and p.name not in OS_FILES} - SITE_FILES
    require(actual == files.keys(), f"Missing or extra files in {slug}: {actual ^ files.keys()}")
    for name, data in files.items():
        require((target / name).read_bytes() == data, f"Modified file: {slug}/{name}")
    print(f"{slug}  {len(files)} files identical, {len(sums)} checksums verified")
    return len(files)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--extract", action="store_true", help="restore wholly missing paper folders")
    args = parser.parse_args()
    papers = json.loads((ROOT / "src/papers.json").read_text(encoding="utf-8"))
    require(not PAPERS.is_symlink(), "Unexpected symlink")
    total = sum(verify(paper, args.extract) for paper in papers)
    names = {p["slug"] + suffix for p in papers for suffix in ("", ".zip")}
    listed = {p.name for p in PAPERS.iterdir() if p.name not in OS_FILES}
    require(len(names) == len(papers) * 2 and listed == names,
            "Duplicate or unlisted publication")
    print(f"Verified {len(papers)} archives and {total} extracted files")
