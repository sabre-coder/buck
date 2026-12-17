#!/usr/bin/env python3
"""Compare checked GitHub releases, including uploads that repeat older files."""
import argparse
from collections import Counter
from datetime import datetime
import json
from pathlib import Path
import re
import runpy
import sys

ROOT = Path(__file__).resolve().parent
AUDIT = runpy.run_path(str(ROOT / "reach.py"))
STAMP = "%Y-%m-%dT%H:%M:%SZ"


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


def index(rows):
    if not isinstance(rows, list) or not rows:
        raise ValueError("Expected at least one release")
    records = {}
    for item in rows:
        key = AUDIT["github_url"](item)
        if key in records:
            raise ValueError("Duplicate release")
        records[key] = item
    return records


def validate(products):
    index(products)
    for item in products:
        datetime.strptime(item["published_at"], STAMP)
        if not isinstance(item["tag"], str):
            raise ValueError("Invalid release tag")
        assets = AUDIT["unique"](item["assets"], "name")
        if not assets:
            raise ValueError("No assets in release")
        for asset in assets.values():
            if not isinstance(asset["name"], str):
                raise ValueError("Invalid asset name")
            if not re.fullmatch("[a-f0-9]{64}", asset["sha256"]):
                raise ValueError("Missing SHA-256")
            if type(asset["tests"]) is not int or asset["tests"] < 0:
                raise ValueError("Expected a non-negative test count")


def compare(products, observation):
    """Compare exactly the same files and tags. Require an intact observation."""
    validate(products)
    if observation["errors"] != []:
        raise ValueError("Partial observation. Check the errors and counts before comparing.")
    checked = datetime.strptime(observation["checked_at"], STAMP)
    items, observed = index(products), index(observation["releases"])
    if items.keys() != observed.keys():
        raise ValueError("Release list changed")
    earlier = {}
    totals = Counter(dict.fromkeys((
        "releases", "files", "requests", "tests", "unexplained",
        "full_sets", "full_files", "partial_sets", "partial_files",
        "skipped_copies", "multi_left", "singles", "single_left"
    ), 0))
    details = []
    by_date = sorted(items.items(), key=lambda pair: datetime.strptime(pair[1]["published_at"], STAMP))
    for url, item in by_date:
        stamp = datetime.strptime(item["published_at"], STAMP)
        if stamp > checked:
            raise ValueError("Release is newer than the observation")
        spec = AUDIT["unique"](item["assets"], "name")
        if observed[url].get("published_at", item["published_at"]) != item["published_at"]:
            raise ValueError("Publication time changed")
        rows = AUDIT["unique"](observed[url]["assets"], "name")
        if spec.keys() != rows.keys():
            raise ValueError("Asset list changed")
        before, missing, left = {}, [], {}
        for name, asset in spec.items():
            row = rows[name]
            if row.get("sha256", asset["sha256"]) != asset["sha256"]:
                raise ValueError("Observation digest disagrees with catalogue")
            n, tests, rest = row["requests"], row["tests"], row["unexplained"]
            if (any(type(x) is not int for x in (n, tests, rest))
                    or tests != asset["tests"] or not 0 <= tests <= n or rest != n-tests):
                raise ValueError("Inconsistent counts for " + name)
            totals.update(files=1, requests=n, tests=tests, unexplained=rest)
            left[name] = rest
            # A matching file must predate this release and have a request
            # left after tests. Do not match a name, digest or repo alone.
            key = (item["repo"], name, asset["sha256"])
            prior = earlier.get(key)
            if prior and prior[0] < stamp:
                before[name] = prior[1]
            if rest:
                earlier.setdefault(key, (stamp, item["tag"]))
            else:
                missing.append(name)
        totals.update(releases=1)
        skipped = {}
        if len(spec) == 1:
            kind = "single"
            totals.update(singles=1, single_left=sum(left.values()))
        else:
            if not missing:
                kind = "full"
                totals.update(full_sets=1, full_files=len(spec))
            elif (all(name in before for name in missing)
                  and any(name not in before and left[name] for name in spec)):
                # Alternative scenario for an otherwise incomplete set.
                # Only subtract one per file that actually has a request.
                kind = "partial"
                skipped = {name: before[name] for name in missing}
                totals.update(partial_sets=1, partial_files=len(spec)-len(missing),
                              skipped_copies=len(missing))
            else:
                kind = "other"
            if kind in ("full", "partial"):
                left = {name: max(0, n-1) for name, n in left.items()}
            totals.update(multi_left=sum(left.values()))
        details.append(dict(repo=item["repo"], tag=item["tag"], kind=kind, skipped=skipped,
                            remaining={name: n for name, n in left.items() if n}))
    if totals["unexplained"] != (totals["full_files"] + totals["partial_files"]
                                 + totals["multi_left"] + totals["single_left"]):
        raise ValueError("Reconciliation failed")
    return dict(checked_at=observation["checked_at"], totals=dict(totals), releases=details)


def report(result):
    t = result["totals"]
    # Escape Markdown table delimiters and keep file names on a single line.
    def cell(s):
        text = " ".join(str(s).splitlines())
        return re.sub(r"[^\w .,/:×()–+-]", lambda m: "&#" + str(ord(m[0])) + ";", text)
    labels = dict(single="One file", full="Full set", partial="Skip copies", other="No set")
    lines = [
        "# Release file requests",
        "",
        f"Checked {result['checked_at']} across {t['releases']} tags and {t['files']} files.",
        "",
        f"**{t['requests']} requests − {t['tests']} known tests = {t['unexplained']} unexplained.**",
        "",
        f"- One complete set on each of {t['full_sets']} multi-file tags could explain {t['full_files']}.",
        f"- Skipping {t['skipped_copies']} unchanged uploads across {t['partial_sets']} other tags "
        f"could explain another {t['partial_files']}.",
        f"- After both scenarios, {t['multi_left']} remain on multi-file releases.",
        f"- {t['single_left']} are on {t['singles']} single-file releases, kept separate.",
        "",
        "Each scenario uses at most one request per file. A skipped upload needs an older",
        "match in the same repository with the same name, SHA-256 and a request after tests.",
        "These patterns cannot identify bots, people, installations or purchases.",
        "",
        "| Repository | Tag | Scenario | Skipped file and earlier tag | Requests left by file |",
        "| --- | --- | --- | --- | --- |"
    ]
    for row in result["releases"]:
        skipped = ", ".join(f"{name} ({tag})" for name, tag in row["skipped"].items())
        remaining = ", ".join(f"{name} × {n}" for name, n in row["remaining"].items())
        parts = (row["repo"], row["tag"], labels[row["kind"]], skipped or "–", remaining or "–")
        lines.append("| " + " | ".join(map(cell, parts)) + " |")
    return "\n".join(lines)


def main(argv=None):
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--catalog", nargs="+", type=Path, help="One or more catalogues")
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument("--live", action="store_true", help="Read public GitHub metadata once per tag")
    mode.add_argument("--snapshot", type=Path, help="Use a matching reach.py JSON observation")
    cli.add_argument("--json", action="store_true", help="Write the comparison as JSON")
    args = cli.parse_args(argv)
    paths = args.catalog or [ROOT / (prefix+"catalog.json") for prefix in ("", "more-", "editions-")]
    try:
        products = [item for path in paths for item in load(path)]
        validate(products)
        if args.live:
            snapshot = AUDIT["observe"](products)
        else:
            snapshot = load(args.snapshot or ROOT / "portfolio-snapshot.json")
        if snapshot["errors"]:
            for err in snapshot["errors"]:
                print("Inconclusive", err["repo"], err["reason"], file=sys.stderr)
        result = compare(products, snapshot)
        print(json.dumps(result, indent=2) if args.json else report(result))
        return 0
    except (OSError, ValueError, TypeError, KeyError) as exc:
        print("Cannot compare releases.", exc, file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
