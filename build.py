"""Builds carrilloindustries.com into dist/ for Cloudflare Pages.

    python build.py           # the dev build, for the dev site (tells search engines not to index it)
    python build.py --live    # the live build, for carrilloindustries.com

The site comes from two repositories:
- this one, for the home page and /engineering/. Its files are taken as they are in this folder, so
  a change can be tried on the dev site before it's committed;
- CarrilloIndustries/web, the web-design portfolio, served at /web/. Its files come from its `main`
  branch through git, so work in progress on other branches never ships.

Each repository's .pagesignore lists the files that stay out of the site (VERSION, CHANGELOG.md, the
READMEs). Then, from this folder:

    npx --yes wrangler@4.30.0 pages deploy dist --project-name carrilloindustries --branch dev    # dev site
    npx --yes wrangler@4.30.0 pages deploy dist --project-name carrilloindustries --branch main   # live site
"""
import argparse
import fnmatch
import io
import pathlib
import shutil
import subprocess
import sys
import tarfile

HERE = pathlib.Path(__file__).resolve().parent
WEB = HERE.parent / "web"
DIST = HERE / "dist"
MAX_FILES, MAX_BYTES = 20000, 25 * 1024 * 1024  # Cloudflare Pages limits


def rules(text):
    return [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.lstrip().startswith("#")]


def ignored(rel, patterns):
    """rsync-style: a pattern matches a name at any depth; one ending in / matches only folders."""
    parts = pathlib.PurePosixPath(rel).parts
    for i, name in enumerate(parts):
        is_dir = i < len(parts) - 1
        for p in patterns:
            if p.endswith("/"):
                if is_dir and fnmatch.fnmatch(name, p[:-1]):
                    return True
            elif fnmatch.fnmatch(name, p):
                return True
    return False


def copy_root(patterns):
    n = 0
    for src in HERE.rglob("*"):
        rel = src.relative_to(HERE).as_posix()
        if src.is_dir() or rel.startswith("dist/") or ignored(rel, patterns):
            continue
        dst = DIST / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        n += 1
    return n


def copy_web(ref="main"):
    """The web repository's branch, read from git into dist/web/, minus that branch's .pagesignore."""
    tar_bytes = subprocess.run(["git", "-C", str(WEB), "archive", "--format=tar", ref],
                               capture_output=True, check=True).stdout
    patterns = []
    with tarfile.open(fileobj=io.BytesIO(tar_bytes)) as tar:
        member = next((m for m in tar.getmembers() if m.name == ".pagesignore"), None)
        if member:
            patterns = rules(tar.extractfile(member).read().decode("utf-8"))
        n = 0
        for m in tar.getmembers():
            if not m.isfile() or ignored(m.name, patterns):
                continue
            dst = DIST / "web" / m.name
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(tar.extractfile(m).read())
            n += 1
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--live", action="store_true", help="build for carrilloindustries.com")
    args = ap.parse_args()
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    root = copy_root(rules((HERE / ".pagesignore").read_text(encoding="utf-8")))
    web = copy_web()
    if not args.live:  # the dev site stays out of search results
        (DIST / "_headers").write_text("/*\n  X-Robots-Tag: noindex\n", encoding="utf-8")
    files = [p for p in DIST.rglob("*") if p.is_file()]
    big = [p for p in files if p.stat().st_size > MAX_BYTES]
    if len(files) > MAX_FILES or big:
        sys.exit(f"over Cloudflare's limits: {len(files)} files, too big: {[str(p) for p in big]}")
    for must in ("index.html", "404.html", "engineering/index.html", "web/index.html"):
        if not (DIST / must).exists():
            sys.exit(f"dist is missing {must}")
    size = sum(p.stat().st_size for p in files) / 1e6
    print(f"{'live' if args.live else 'dev'} build: {root} files from this repo, {web} from web's main, "
          f"{len(files)} in all, {size:.1f} MB, in dist/")


if __name__ == "__main__":
    main()
