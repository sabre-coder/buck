#!/usr/bin/env python3
"""Single snapshot of public release counters, with known test requests removed."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sys
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener

HERE = Path(__file__).resolve().parent


def unique(items, key):
    out = {}
    for row in items:
        name = row[key]
        if not name or name in out:
            raise ValueError(f"Missing or duplicate {key}")
        out[name] = row
    return out


def github_url(product):
    repo, tag = product["repo"], product["tag"]
    if not re.fullmatch(r"[a-zA-Z\d-]+/[\w.-]+", repo, re.ASCII) or repo.rsplit("/", 1)[1] in {".", ".."}:
        raise ValueError("Expected GitHub owner/name")
    if not tag or tag in {".", ".."}:
        raise ValueError("Expected a release tag")
    return f"https://api.github.com/repos/{repo}/releases/tags/{quote(tag, safe='')}"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError("Repository redirected. Verify the new owner and release.")


def fetch(product):
    request = Request(github_url(product), headers={
        "Accept": "application/vnd.github+json", "User-Agent": "buck-release-audit/1"
    })
    with build_opener(NoRedirect).open(request, timeout=18) as response:
        return json.load(response)


def checked(product, release):
    if (release["draft"] is not False or release["tag_name"] != product["tag"]
            or release["published_at"] != product["published_at"]):
        raise ValueError("Unexpected draft, tag or publication date")
    assets = unique(release["assets"], "name")
    expected = unique(product["assets"], "name")
    if not expected or set(assets) != set(expected):
        raise ValueError("Unexpected asset list")
    rows = []
    for name, model in expected.items():
        obj = assets[name]
        digest = model["sha256"]
        if (not re.fullmatch("[0-9a-f]{64}", digest)
                or obj["digest"] != "sha256:" + digest or obj["state"] != "uploaded"):
            raise ValueError(f"{name} changed or missing SHA-256")
        total, tests = obj["download_count"], model["tests"]
        if type(total) is not int or type(tests) is not int or not 0 <= tests <= total:
            raise ValueError(f"{name} counter invalid or still catching up")
        rows.append(dict(name=name, requests=total, tests=tests, unexplained=total-tests))
    return {"repo": product["repo"], "tag": product["tag"], "assets": rows}


def observe(products, read=fetch):
    rows = []
    errors = []
    for item in products:
        try:
            rows.append(checked(item, read(item)))
        except (OSError, ValueError, TypeError, KeyError) as err:
            errors.append({"repo": item["repo"], "reason": str(err)[:200]})
    end = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    return dict(checked_at=end, releases=rows, errors=errors)


def table(data):
    lines = [
        f'Checked at {data["checked_at"]}', "",
        "| Repository | File | Requests | Own tests | Unexplained |",
        "| --- | --- | ---: | ---: | ---: |"
    ]
    for release in data["releases"]:
        repo = release["repo"]
        for a in release["assets"]:
            lines.append(f'| {repo} | {a["name"]} | {a["requests"]} | {a["tests"]} | {a["unexplained"]} |')
    lines.append("\nUnexplained requests may include bots and repeats. No sales are inferred.")
    for err in data["errors"]:
        lines.append(f'Inconclusive for {err["repo"]}. {err["reason"]}')
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="Output plain JSON for reuse")
    parser.add_argument("--offline", action="store_true", help="Read the saved snapshot without network access")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--skills", action="store_const", dest="prefix", const="skill-",
                       help="Check the skill ZIPs instead of the original releases")
    group.add_argument("--more", action="store_const", dest="prefix", const="more-",
                       help="Check the six later product releases instead of the original releases")
    args = parser.parse_args()
    prefix = args.prefix or ""
    if args.offline:
        result = json.loads((HERE / (prefix + "snapshot.json")).read_text(encoding="utf8"))
    else:
        products = json.loads((HERE / (prefix + "catalog.json")).read_text(encoding="utf8"))
        result = observe(products)
    print(json.dumps(result, indent=2) if args.json else table(result))
    return 2 if result["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
