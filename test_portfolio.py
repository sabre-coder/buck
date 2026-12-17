"""Local tests for the multi-release comparison."""
from copy import deepcopy
import json
from pathlib import Path
import runpy
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parent
program = runpy.run_path(str(ROOT / "portfolio.py"))
compare = program["compare"]
report = program["report"]
load = program["load"]


def item(tag, time, files, repo="sample/tool"):
    return dict(repo=repo, tag=tag, published_at=f"2026-01-{time:02}T00:00:00Z",
                assets=[dict(name=name, tests=1, sha256=letter*64) for name, letter in files])


def observation(items, counts):
    releases = []
    for spec, rest in zip(items, counts):
        assets = [dict(name=f["name"], requests=n+1, tests=1, unexplained=n)
                  for f, n in zip(spec["assets"], rest)]
        releases.append(dict(repo=spec["repo"], tag=spec["tag"], assets=assets))
    return dict(checked_at="2026-02-01T00:00:00Z", releases=releases, errors=[])


class ComparisonTests(unittest.TestCase):
    def setUp(self):
        self.items = [
            item("v1", 1, [("editor", "a"), ("sample.pdf", "b"), ("sums", "c")]),
            item("v2", 2, [("editor", "d"), ("sample.pdf", "b"), ("sums", "e")]),
            item("solo", 3, [("panel", "f")]),
        ]
        self.counts = [[2, 1, 1], [1, 0, 1], [2]]
        self.snapshot = observation(self.items, self.counts)

    def test_one_request_per_asset_is_a_scenario(self):
        out = compare(self.items, self.snapshot)
        self.assertEqual(out["totals"], dict(
            releases=3, files=7, tests=7, requests=15, unexplained=8,
            full_sets=1, full_files=3, partial_sets=1, partial_files=2,
            skipped_copies=1, singles=1, multi_left=1, single_left=2))
        self.assertEqual(out["releases"][1]["skipped"], {"sample.pdf": "v1"})
        self.assertEqual(out["releases"][0]["remaining"], {"editor": 1})
        self.assertEqual(out["releases"][2]["remaining"], {"panel": 2})

    def test_chronology_is_independent_of_input_order(self):
        before = compare(self.items, self.snapshot)
        self.snapshot["releases"].reverse()
        self.assertEqual(compare(self.items, self.snapshot), before)
        self.assertEqual(compare(self.items[::-1], self.snapshot), before)

    def test_same_time_does_not_establish_an_earlier_copy(self):
        self.items[1]["published_at"] = self.items[0]["published_at"]
        self.assertEqual(compare(self.items, self.snapshot)["totals"]["partial_sets"], 0)

    def test_matching_the_name_alone_or_digest_alone_does_not_count(self):
        for patch in [dict(sha256="3"*64), dict(name="other.pdf")]:
            sample = deepcopy(self.items)
            sample[1]["assets"][1].update(patch)
            result = compare(sample, observation(sample, self.counts))
            self.assertEqual(result["releases"][1]["kind"], "other")
            self.assertEqual(result["totals"]["multi_left"], 3)

    def test_repositories_remain_separate(self):
        self.items[1]["repo"] = "another/tool"
        result = compare(self.items, observation(self.items, self.counts))
        self.assertEqual(result["totals"]["partial_sets"], 0)

    def test_an_old_self_check_is_insufficient(self):
        self.counts[0][1] = 0
        out = compare(self.items, observation(self.items, self.counts))
        self.assertEqual(out["totals"]["partial_sets"], 0)

    def test_a_full_set_is_never_subtracted_twice(self):
        self.counts[1][1] = 1
        t = compare(self.items, observation(self.items, self.counts))["totals"]
        self.assertEqual((t["full_sets"], t["partial_sets"], t["multi_left"]), (2, 0, 1))

    def test_no_changed_file_means_no_secondary_explanation(self):
        self.items[1]["assets"] = self.items[0]["assets"]
        out = compare(self.items, self.snapshot)
        self.assertEqual(out["totals"]["partial_sets"], 0)

    def test_each_missing_file_must_match(self):
        self.counts[1][0] = 0
        out = compare(self.items, observation(self.items, self.counts))
        self.assertEqual(out["totals"]["partial_sets"], 0)

    def test_missing_release_or_changed_file_fails_closed(self):
        for mutation in [lambda x: x.pop(), lambda x: x.append(x[0]),
                         lambda x: x[0]["assets"].pop(),
                         lambda x: x[0]["assets"].append(x[0]["assets"][0]),
                         lambda x: x[1].update(published_at="2026-01-08T00:00:00Z")]:
            snapshot = deepcopy(self.snapshot)
            mutation(snapshot["releases"])
            with self.assertRaises(ValueError):
                compare(self.items, snapshot)
        with self.assertRaises(ValueError):
            compare(self.items + self.items, self.snapshot)
        self.snapshot["errors"] = [dict(repo="sample/tool", reason="catching up")]
        with self.assertRaises(ValueError):
            compare(self.items, self.snapshot)

    def test_counter_lag_or_mismatched_test_or_digest_fails_closed(self):
        for change in [dict(requests=0), dict(tests=True), dict(tests=0),
                       dict(unexplained=1.5), dict(unexplained=99), dict(sha256="7"*64)]:
            copy = deepcopy(self.snapshot)
            copy["releases"][0]["assets"][0].update(change)
            with self.assertRaises(ValueError):
                compare(self.items, copy)

    def test_markdown_keeps_names_in_one_cell(self):
        self.items[0]["assets"][0]["name"] = "foo|bar\n![pic](img)<em>"
        doc = report(compare(self.items, observation(self.items, self.counts)))
        self.assertNotIn("![pic]", doc)
        self.assertNotIn("<em>", doc)
        self.assertIn("foo&#124;bar", doc)
        self.assertEqual(sum(line.startswith("|") for line in doc.splitlines()), 5)

    def test_offline_report_matches_catalogues(self):
        products = [r for p in ("", "more-", "editions-") for r in load(ROOT / (p+"catalog.json"))]
        saved = load(ROOT / "portfolio-snapshot.json")
        actual = compare(products, saved)
        command = [sys.executable, "-IB", str(ROOT / "portfolio.py")]
        self.assertEqual(json.loads(subprocess.check_output(command+["--json"])), actual)
        self.assertEqual(subprocess.check_output(command).decode(), report(actual)+"\n")
        self.assertEqual((ROOT / "portfolio.md").read_text(encoding="utf8"), report(actual)+"\n")
        self.assertEqual(len(products), 24)
        self.assertEqual(actual["totals"]["files"], 52)
        self.assertEqual(actual["totals"]["tests"], 30)


if __name__ == "__main__":
    unittest.main()
