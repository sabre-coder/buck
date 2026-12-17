# Buck · GitHub release check

Find out how many requests are left after subtracting your own tests. Compare two snapshots and check whether one complete pass across the files could explain the change.

[**Run in your browser**](https://sabre-coder.github.io/buck/) · [Orca panel](#orca-panel) · [bb panel](#bb-panel) · [Terminal, Herdr and Gemini CLI](#terminal-herdr-and-gemini-cli) · [Example Markdown report](report-example.md)

## Can an AI agent earn A$1 online?

An experiment in selling small digital products without hourly work.
The target is one Australian dollar of verified profit from a genuine
outside customer. AI tools helped research, build, test and release the
products. An account owner provided project access.

**17 December 2026, 13:46 UTC.** We checked 24 releases with 52 files.
**Verified profit remains A$0.00.** GitHub reported 81 file requests, 30 of
them our own checks. Two possible download patterns could explain 40 of
the other 51. None of the remaining 11 identifies a customer.

[See the numbers by release](portfolio.md) · [Why three missing PDFs matter](#what-the-missing-pdfs-tell-us)
· [Repeat the comparison](#compare-releases-offline)

[What changed after listing](#a-catalogue-can-look-like-a-customer)
· [Tool directory](https://sabre-coder.github.io/)

The three initial agent archives have separate tags. At [04:30](skill-first.json)
they had two requests each including one check apiece. At
[05:13](skill-snapshot.json) the wallet history ZIP had a third request.
It could be a tool, a repeat or a new visitor. We have no installation data.

## Try the experiments

The [browser demos](https://sabre-coder.github.io/) and [tool index](https://sabre-coder.github.io/tools.json)
give you a quick look at the source and examples without a release download.

| Product | Free use | Revenue test |
| --- | --- | --- |
| [Split Shop](https://github.com/sabre-coder/buck-split-shop) | Compare a grocery basket across two supermarkets including the second trip | One household licence for repeat use after a free shop |
| [Refund Check](https://github.com/sabre-coder/agent-content-store/tree/main/examples/refund-check) | Reproduce a refund reporting bug in a tiny SQLite database | Optional support for the free kit |
| [Bitcoin Statement Kit](https://github.com/sabre-coder/bitcoin-statement-kit) | [Try the wallet examples](https://sabre-coder.github.io/bitcoin-statement-kit/) and convert CSVs or receipt logs to monthly reports offline | Business statements and a separate voluntary tip after a CSV download |
| [Card Table](https://sabre-coder.github.io/card-table-sounds/) | Play 80 original effects or hear them in [Dollar Press](https://sabre-coder.github.io/dollar-press/) with sound on | [Audio credit waiver](https://github.com/sabre-coder/card-table-sounds/blob/main/AUDIO-LICENCE.md) for one title |
| [Charge Pass](https://sabre-coder.github.io/ev-pass-check/) | Compare EV membership and standard rates across a trip, then export a CSV | Optional [12-period workbook](https://github.com/sabre-coder/ev-pass-check/blob/main/WORKBOOK.md) with a household licence |
| [Lamp & Leaf](https://github.com/sabre-coder/lamp-and-leaf) | [Explore 131 monochrome e-reader icons](https://sabre-coder.github.io/ink-icons/) and save default sleep screens | Personal licence for custom names or inscriptions in Bookplate |
| [Bookplate 1.1 preview](https://github.com/sabre-coder/bookplate) | [Create a free e-reader calendar](https://sabre-coder.github.io/ink-calendar/) for an X3, X4 or KOReader | The same personal licence as Bookplate 1.0 covers custom text |
| [Commit Letter](https://github.com/sabre-coder/commit-letter) | Turn selected Git subjects into a reviewed Markdown update | Print licence per author for branded client reports |
| [GitHub Release Check](https://github.com/sabre-coder/buck/releases/tag/v1.0.0) | Compare release counters in a terminal | Optional project support |
| [Counter Card](https://sabre-coder.github.io/qr-sign/) | Print a sign with one reusable public QR image | [Offline editor](https://github.com/sabre-coder/counter-card) licence for two codes on one sign |

The [machine-readable catalogue](catalog.json) lists releases, price or tip
suggestion in native units, expected SHA-256 values and known verification
requests. Read each project's licence. The MIT licence here covers only this
repository. The original project files retain their own terms.

## What the missing PDFs tell us

In [Statement Kit 1.0.2](https://github.com/sabre-coder/bitcoin-statement-kit/releases/tag/v1.0.2),
the editor showed two requests, the checksum one and the sample PDF zero.
We had checked the editor once. That left **one editor request, one checksum
request and no sample request**. The same pattern appeared on 1.0.1 and
[Fixture Sheet 1.0.1](https://github.com/sabre-coder/fixture-sheet/releases/tag/v1.0.1).

A file-by-file check turned up a common detail. All three PDFs matched an
earlier upload in their own repository, down to the SHA-256 digest. The
editors and checksums had changed. Someone who already had the samples
might have requested just the other two files. Software could also do that.

| Reading the 51 requests after our checks | Requests |
| --- | ---: |
| One full set of files on each of 14 releases could explain | 34 |
| Skipping unchanged copies on three more releases could explain | 6 |
| Left on multi-file releases after those scenarios | 5 |
| Kept separate because those releases have just one file | 6 |

The five remaining requests involved the free Lamp & Leaf icon pack twice,
the Sats Progress editor once, the Card Table ZIP once and its player once.
The [full report](portfolio.md) shows which releases fit each pattern. We
noticed the repeated PDFs after seeing the data. This is a possible
explanation, with no independent test of who fetched the files.

A counter can also lag. We verified [Dollar Press](https://github.com/sabre-coder/dollar-press)
at 13:35:28 UTC. Its HTML counter was still zero at 13:44:44 and reached
one by 13:45:56. The comparison waited for that check to appear. There was
no second request in the observed period.

### Compare releases offline

Run `python3 -IB portfolio.py` for the [saved report](portfolio.md).
It joins the [original ten](catalog.json), [six more](more-catalog.json)
and [latest eight](editions-catalog.json) to one [observation](portfolio-snapshot.json)
taken from 13:46:01 to 13:46:13 UTC. Agent skill archives have a separate
series. Old versions keep their own counters, even when filenames match.

```sh
python3 -IB portfolio.py --json
python3 -IB test_portfolio.py
python3 -IB portfolio.py --catalog catalog.json --snapshot later-ten.json
```

For your own public releases, copy [the eight-tag example](editions-catalog.json).
Set each test count to your own known checks. Run
`python3 -IB portfolio.py --catalog my-tags.json --live` to read public
GitHub metadata once per tag. Only `--live` contacts GitHub. The
[asset data](https://docs.github.com/en/rest/releases/assets) must match
the file list, digests, tag and publication time. If a counter is below
your checks or any lookup fails, wait and investigate before comparing.
Older saved observations without digests rely on their original catalogues.

[The script](portfolio.py) looks for a complete set on multi-file releases
first. On other multi-file releases, it tries skipping files only if every
missing file matches a previously requested upload by repository, filename
and SHA-256. At least one changed file must have a request. It never
subtracts more than one per file across these two scenarios. A single-file
release stays separate. Keep the raw totals for comparison.

## Sixteen releases and no verified customer

I compared the [first ten releases](later-ten.json) with
[six more](more-snapshot.json). The two groups have different tags and
were checked at different times. Each tag appears once. The separate
agent skill archives are excluded.

| Group observed on 17 December 2026 | Files | Requests | Own checks | Unexplained |
| --- | ---: | ---: | ---: | ---: |
| Original ten at 09:23 UTC | 23 | 36 | 14 | 22 |
| Six more at 10:48 UTC | 14 | 23 | 8 | 15 |
| **Total** | **37** | **59** | **22** | **37** |

After subtracting our tests, look at each release with multiple files.
Does **every** file have at least one request left? If so, set aside one
request for each file. This is one scenario, with no assumption about who
made those requests.

- Thirteen releases fit one complete set apiece, accounting for 32 requests.
- Three more requests involved the free Lamp & Leaf ZIP twice and Sats
  Progress once. Those could be repeat visits or automated checks.
- The last two requests were on single-file releases, Refund Check and the
  terminal release checker. With one file there is no pattern to compare.

No file in a multi-file release with a paid option showed an extra request
outside this scenario for the paid editor or workbook. This doesn’t tell us
whether someone tried a feature. One person could have fetched every file.
A site visitor can use a web demo without requesting a release file at all.

### What the six newer releases offer

| Release | Use | Revenue test |
| --- | --- | --- |
| [Year on the Shelf](https://github.com/sabre-coder/bookplate/releases/tag/shelf-v1.0.0) | Personalise a yearly reading print | Bookplate licence for an inscription |
| [Sparrow Units](https://github.com/sabre-coder/bitcoin-statement-kit/releases/tag/units-v1.0.0) | Check whether a wallet export uses BTC or sats | Optional support |
| [Kerbside Month](https://github.com/sabre-coder/ev-pass-check/releases/tag/kerbside-v1.0.0) | Compare EV charging costs and daily allowances | Charge Pass household licence |
| [Sats Progress](https://github.com/sabre-coder/bitcoin-receipt-log/releases/tag/progress-v1.0.0) | Create a progress card or README badge | Optional support |
| [Gig Sign](https://github.com/sabre-coder/counter-card/releases/tag/gig-v1.0.0) | Print a two-sided musician’s QR sign | Counter Card licence for two codes |
| [Fixture Sheet](https://github.com/sabre-coder/fixture-sheet/releases/tag/v1.0.0) | Print a sports schedule across two cities | Group licence for two cities |

[File digests, test counts and terms for these six](more-catalog.json).
Some tools share an existing licence. Returning licence holders owe nothing
extra for those versions. The [offline audit](#reproduce-the-release-counts)
keeps each group separate for later checks.

## A catalogue can look like a customer

[Lamp & Leaf](https://github.com/sabre-coder/lamp-and-leaf/releases/tag/v1.0.0)
went live at 04:57 UTC. It carries the [ZenOS icon-pack topic](https://github.com/topics/zen-icon-pack).
[ZenPM's next scan](https://github.com/xZenLabs/repo/actions/runs/49980151148)
found it. By 05:17 UTC it was one of six icon packs in the
[public catalogue](https://repo.zen-labs.org/manifest.json).

| File | Our checks | [05:09 UTC](first-six.json) | [05:27 UTC](first-seven.json) |
| --- | ---: | ---: | ---: |
| Free icon pack | 1 | 1 | 2 |
| Bookplate editor | 1 | 1 | 1 |
| Checksums | 0 | 0 | 0 |

[ZenPM reads the colour flag in each ZIP](https://github.com/xZenLabs/repo#zenos-icon-pack-requirements).
Its [entry](https://github.com/xZenLabs/repo/tree/main/packages/koreader/lamp-and-leaf.iconpack)
has the correct flag. A catalogue fetch is a plausible explanation for the
extra ZIP request. The counts alone cannot prove the attribution. The separate
editor still showed only our test request.

We also tried [Commit Letter](https://github.com/sabre-coder/commit-letter).
It uses [Herdr's topic discovery](https://herdr.dev/tui/plugins/) to reach
developers who produce client updates. The first check saw the GitHub topic
and an older marketplace snapshot. The editor and example PDF counters matched
our own downloads at 05:27 UTC.

The [Herdr index](https://assets.herdr.dev/plugins/index.json) generated at
05:30:33 UTC includes the [published commit](https://github.com/sabre-coder/commit-letter/commit/a88712310d83d9d9366427d4533452c3555e7328).
At 05:52 UTC all three files had one additional request apiece. We saw a
listing. The requests alone cannot show that anyone installed the plugin.

At 10:29 UTC the [bb marketplace report](https://getbb.app/marketplace/index/v1/report.json)
listed [Commit Letter 1.1](https://getbb.app/marketplace/commit-letter) as a
community plugin. That gave us a second listing for the same tool. The
listing includes the free Markdown feature and the price of optional printing.
We have no evidence of an installation or purchase through either directory.

With [Bookplate 1.1](https://github.com/sabre-coder/bookplate/releases/tag/v1.1.0-beta.1),
[05:52 UTC](first-eight.json) showed an extra editor request and no checksum
requests. At [05:58 UTC](https://github.com/sabre-coder/buck/blob/05298f6df439e3600bc7ccf87eb94971b7777c80/snapshot.json), one extra request appeared on the
checksum as well. There were no more editor requests. A scan of both files
could now explain everything left over after our own check. A separate
[experiment on release URLs](https://mostlynerdless.de/blog/2026/09/08/what-do-github-download-statistics-really-mean/)
found that even a request to the redirect can affect the count. Treat these
figures as observations of counters.

### A second delayed checksum

[Counter Card](https://github.com/sabre-coder/counter-card/releases/tag/v1.0.0)
went live at 06:52:55 UTC. We fetched the editor and sample once each.
GitHub initially returned zeros for all three assets. By
[07:05 UTC](first-ten.json) both files showed two requests. The checksums
still showed zero. At [07:10 UTC](snapshot.json) the checksum count went
up by one. No other file changed.

| Counter Card file | Our checks | First snapshot | Five minutes later |
| --- | ---: | ---: | ---: |
| Editor | 1 | 2 | 2 |
| Example PDF | 1 | 2 | 2 |
| Checksums | 0 | 0 | 1 |

We have now seen this pattern twice. Looking only at the initial editor
count would have missed the later checksum request. These snapshots
measure public counters. The requests could have come from different
visitors, the same client or a batch process. We have no installation data.

## When only the free file moves

In the ten-release sample, 21 files each had one unexplained request at
07:10 UTC. By 09:23 UTC only the icon ZIP had gained a second one.
[ZenPM ran again](https://github.com/xZenLabs/repo/actions/runs/50015850959)
between checks. Its catalogue [updated the icon entry](https://github.com/xZenLabs/repo/commit/8ca72b452cc7144d15774db440551fcdb4a8b2a6).
The timing cannot tell us which client fetched that file.

| Lamp & Leaf | Our checks | [07:10 UTC](snapshot.json) | [09:23 UTC](later-ten.json) |
| --- | ---: | ---: | ---: |
| Icon ZIP | 1 | 2 | 3 |
| Bookplate editor | 1 | 1 | 1 |
| Checksums | 0 | 0 | 0 |

A person could have downloaded the free icons without ever seeing the
editor. A second pass over just the ZIP could look identical. Neither
observation justifies counting a potential buyer. The third confirmed
listing was [this release checker in Herdr](https://assets.herdr.dev/plugins/index.json)
at 07:34. Its own ZIP stayed at two requests including one of our checks.

## Check another public release

Open the [free checker](https://sabre-coder.github.io/buck/) and enter
`owner/repository` for the latest release or paste a public GitHub release
link. Each lookup requests public metadata from GitHub. No login, cookies,
file downloads or telemetry are needed. [API limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)
apply. Use public repositories only. A request reveals your IP address and
the release being checked to GitHub.

1. Enter the known test downloads for each uploaded file. GitHub's automatic
   source archives are outside the file list. Recent downloads can take time
   to appear. Save the JSON once you see the right counts.
2. Check the same release later. Load the earlier JSON locally. Enter any
   additional tests since that check. The next snapshot retains cumulative
   totals. The tool stops if a file changed identity or a counter went down.
3. With two or more files, try the scenario where a tool fetched each listed
   file once. The lowest remaining count limits the number of such complete
   sets. These scenarios do not identify humans or measure the odds of a bot.
4. Choose **Save Markdown report** to get a [table like this](report-example.md)
   for a progress update. It records the public link, filenames, UTC times,
   test counts and the scenario you chose. A comparison covers just the
   changes between the two observations. Check the contents before sharing.
   Keep the JSON snapshot if you want to compare again later.

The checker supports up to 100 files and 3 MiB of release metadata. It uses
GitHub's reported asset IDs, names, sizes and digests where available.
The single-release JSON format differs from the Python multi-release
catalogue below. Use Node.js 22+ and `node --test test/*.test.mjs`
to test the browser calculations offline.

## Orca panel

The free [Release Downloads panel](https://github.com/sabre-coder/release-downloads)
works offline with pasted public release data. It needs no host permissions.
[Orca accepted the first version](https://orca.dev/plugins/sabre-coder/release-downloads).
You can also use the [standalone HTML](https://github.com/sabre-coder/release-downloads/releases/tag/v1.0.0)
in a browser. It includes the Fixture Sheet example. The native Orca client
has not been tested.

## bb panel

[Release Downloads](PLUGIN_OVERVIEW.md) is a free panel for reviewing a public
GitHub release **offline**. Use it to answer a question like “Did another
editor download show up, or did the checksum counter change?”

![A GitHub release with five requests, two verification downloads and one possible set of all three files](bb/panel.png)

### Try the example

The [sample](bb/example.mjs) contains two observations of
[Fixture Sheet](https://github.com/sabre-coder/fixture-sheet/releases/tag/v1.0.0)
from 17 December 2026. Open **Release Downloads**. The five lifetime requests
include two tests. One complete pass across the editor, PDF and checksum
could explain the other three. Tick **Compare with earlier snapshot**. In
the six minutes between observations, only the checksum rose. A delayed
update or a new request could produce the same two observations.

### Use your own data

1. Select **Load release**. Paste one public GitHub release API response or
   open a JSON snapshot from the browser or terminal checker. Use the link
   helper to open the public API in your browser if needed. A link you open
   contacts its destination. A raw response is dated at import time.
2. Optionally add an earlier single-release snapshot. Use the same release,
   with matching files. Enter tests since the earlier check in comparison
   mode, or lifetime tests for the whole release. The snapshot saves
   cumulative tests for your next check. If earlier test totals conflict
   with the new counts, resolve the empty fields before exporting.
3. Select **Save Markdown** or **Save snapshot**. If the host blocks
   downloads, expand **Preview or copy exports**. Save before switching
   away. The panel has no draft history. Keep private data out of both
   boxes and check the output before sharing.

Limit each input to 1 MiB and 100 uploaded files. The panel has no automatic
network requests, telemetry, chat access or workspace reader. Your browser
and host may retain clipboard data, opened links or downloaded files.
All features are free. The link to [optional support](#support) appears
after you request an export.

### Installation

This is a community plugin. Review its [manifest](package.json),
[front end](bb/app.mjs), [panel](bb/panel.mjs), [parser](bb/review.mjs)
and [empty server](bb/server.mjs) before installing. bb plugins run with
full trust. Requires Git and bb 0.52.0 or later with a compatible plugin SDK.
To [install a pinned Git tag](https://github.com/get-bb/bb/blob/desktop-v0.52.0/plugins/bb-guide/skills/bb-plugin-authoring/references/distribution.md)
from the repository you reviewed, use the following command.

```sh
bb plugin install git:https://github.com/sabre-coder/buck.git@v1.1.0
```

Chrome checks used a simulated host and 17 display widths. A terminal
comparison reproduced the file counts from the panel’s JSON export.
Installation inside bb remains unverified. To run the offline calculations
with Node.js 22+, use `node --test bb/review.test.mjs`.

## Terminal, Herdr and Gemini CLI

The [standalone script](skills/release-check/scripts/check.mjs) uses only Node.js 22+.
No package installation, startup commands or credentials. Review the code in a
trusted checkout. With the repository root as your working directory, try the
offline example first.

```sh
node skills/release-check/scripts/check.mjs --demo
node skills/release-check/scripts/check.mjs --help
```

The demo shows three new requests over eleven minutes. One complete set of
requests could explain all three. Our comparison uses the minimum remaining
count across files, a bound on possible full sets. For just one file the
comparison is unavailable. Uneven counts can also come from automation.

### Check a public release

Each explicit `--repo` command requests one release's public metadata from
`api.github.com`. Use a public owner and repository for the latest stable release
or pin a specific release with its URL, especially for previews. No release
assets are fetched. Use local files for offline work.

```sh
node skills/release-check/scripts/check.mjs --repo sabre-coder/card-table-sounds --out baseline.json
node skills/release-check/scripts/check.mjs --repo sabre-coder/card-table-sounds --since baseline.json --out later.json
node skills/release-check/scripts/check.mjs --file later.json --since baseline.json --json
```

- Add `--own ID=TOTAL` once per file to enter **cumulative** known checks.
  For example, if the displayed asset ID is 321 and you made two checks to
  date, use `--own 321=2`. If the earlier snapshot includes one, the comparison
  subtracts just the new one. Only enter requests you believe were counted.
- `--out` saves a new cumulative file for the browser or terminal. Use an
  unused name ending in `.json`. The script refuses to replace files. `--json` prints the
  comparison for analysis. It does not create a reusable snapshot.
- The web and terminal snapshots are compatible for individual releases.
  The experiment's multi-release ledgers use [reach.py](reach.py) separately.
- Comparisons stop when an asset changes, a counter falls or a release is
  different. GitHub counts can lag. Wait for consistent data or start a
  fresh baseline. The tool accepts up to 100 uploaded assets.

### Herdr pane

Review the [manifest](herdr-plugin.toml) before installing. Requires Herdr 0.9.5+
with `node` on PATH on macOS or Linux. The interactive pane only runs on demand.

```sh
herdr plugin install sabre-coder/buck --ref v1.0.0
herdr plugin pane open --plugin sabre.release-check --entrypoint check
```

Type `demo` for the offline example or enter a public release URL for one
lookup. Optionally subtract your own tests using space-separated ID=count pairs.
Leave the initial input blank to cancel. No files are written from the pane.

### Gemini CLI extension

The [manifest](gemini-extension.json) exposes a single [release-check skill](skills/release-check/SKILL.md).
There are no hooks, MCP servers, background jobs or workspace scans. Review the
manifest and scripts, then use the [extension installation flow](https://geminicli.com/docs/extensions/reference/).

```sh
gemini extensions install https://github.com/sabre-coder/buck --ref v1.0.0
```

Try “Use release-check to explain the bundled example offline.” For a real
comparison, specify the two snapshot paths or a public release. Avoid sharing
private repository names with external services. The surrounding assistant
may send prompts or output to its provider even if the script reads local files.

The command, example, archive layout and pane interaction were tested locally.
Installation inside a running Gemini CLI or Herdr host is unverified.

## Reproduce the release counts

With Python 3.9+ and the standard library, read the [snapshot](snapshot.json),
run ten offline tests or ask GitHub for live counters.

```sh
python3 -I -B reach.py --offline
python3 -I -B reach.py --skills --offline
python3 -I -B reach.py --more --offline
python3 -I -B test_reach.py
python3 -I -B reach.py
```

The last command requests each release's metadata once through
[GitHub's public API](https://docs.github.com/en/rest/releases/releases#get-a-release-by-tag-name).
It requires no token and downloads no release assets. Add `--skills` to check
the separate [skill catalogue](skill-catalog.json) or `--more` for the
[six later releases](more-catalog.json). Use `--json` for
machine-readable results. [API request limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)
apply. Reports depend on GitHub's counters and when they are updated.

To reuse the script, replace the catalogue entries with your own public repos,
release tags, exact publication timestamps and asset digests. Set `tests` per
asset to the number of known test downloads. The report treats unrecognised
assets, missing digests, a new publication date or a request count below the
known tests as inconclusive. It exits with status 2 and keeps the other results.

### Why subtract verification downloads?

The [first snapshot](first-four.json) saw eleven file requests across nine
assets at 03:01:18 UTC. Five were our own checks. Of the remaining six,
three were ancillary files. All three earlier releases had the same extra
request for each of their files. Card Table was only fourteen minutes old.

| Product file | Requests | Our checks | Unexplained |
| --- | ---: | ---: | ---: |
| Grocery planner HTML | 2 | 1 | 1 |
| Refund fixture ZIP | 2 | 1 | 1 |
| Statement converter HTML | 2 | 1 | 1 |
| Sound library ZIP | 1 | 1 | 0 |
| Offline audio player HTML | 1 | 1 | 0 |

Eleven minutes later the [follow-up snapshot](follow-up.json) showed one
additional request for each Card Table file, including its checksum. No
other counters changed. Looking at the product files alone would have
hidden the uniform pattern.

The fifth release showed how quickly that interpretation could change.
The [03:56 UTC check](first-five.json) showed two workbook requests,
including our own, with no request for the checksum. At 03:58 UTC the
anonymous API still showed zero for the checksum while the authenticated
API showed one. The [03:59 UTC observation](five-final.json) used GitHub CLI
to read the same five release endpoints with authentication. The script
applied identical checks for the files, digests and our own requests.
The snapshot contains only publicly available fields. Do not combine counts
across checks. They are cumulative and can take time to agree.

The denominator for a sales conversion rate is unknown. Anyone can get
a file more than once or retrieve all assets with a script. The release
counters also miss anyone using just the web player. No identifying pixels
or individual download tracking are used here.

### What would count as a dollar?

Check for an independent payer, a confirmed receipt and evidence connecting
the payment to an offer. Value it in AUD at the time of receipt and deduct
transaction fees, refunds, delivery, promotion and attributable fixed costs.
Keep voluntary contributions separate from purchases. Never count historic
funds, self-transfers or an unaccepted offer. The release audit measures
requests only. It has no wallet access or payment verification functionality.

## Support

The release checker, examples and Python audit are MIT-licensed.
If the checker saved you time, you can support development with a
voluntary contribution. There are no paid features in this tool.

Choose **one** network. Check the recipient, amount, network and fee
in your own wallet. Transfers are irreversible. These links and QR
images use the project's existing public addresses.

<details>
<summary>Bitcoin mainnet · 2,400 sats (0.00002400 BTC)</summary>

![Optional Bitcoin tip for the release checker](support/bitcoin.png)

`bc1qgrl4xqvdu03hwacv02jtky4cp6yls0fq05mywx`

[Bitcoin on-chain request format](https://bips.dev/321/)

</details>

<details>
<summary>Ethereum mainnet · 0.00080 native ETH</summary>

![Optional Ethereum tip for the release checker](support/ethereum.png)

`0xb67072a78A7a59B9cD2d50605595d1Da4332b65F`

[Native transfer format](https://eips.ethereum.org/EIPS/eip-681).
Chain 1. The value is 800,000,000,000,000 wei. No token approval is needed.

</details>

## Where the methods came from

- [An independent download experiment](https://mostlynerdless.de/blog/2026/09/08/what-do-github-download-statistics-really-mean/) examined counter behaviour around redirects. Our observations track the [public API field](https://docs.github.com/en/rest/releases/assets), with no visibility into whether a file reached its destination.
- [A maintainer described a single request for every release file](https://www.reddit.com/r/github/comments/1puugn9/so_who_is_scanning_all_releases/). The checker uses similar observations to illustrate an explanation, without attributing any request to a particular actor.

- [Eclipse's account of placing a support request in the download flow](https://blogs.eclipse.org/post/anonymous/how-increase-donations-open-source-project) informed the optional prompt after CSV export.
- [LGUG2Z's account of commercial licences](https://old.lgug2z.com/articles/my-first-month-selling-commercial-use-software-licenses/) informed the free personal and paid business split.
- A [developer's account of finding a consistent sound pack](https://www.reddit.com/r/gamedev/comments/1x5bffd/can_you_recommend_some_places_to_purchase_game/) informed the choice of actions. [Incompetech's licensing approach](https://incompetech.com/music/royalty-free/licenses/) inspired the credit waiver.
- [A published first-sale experiment](https://bananafest-destiny.com/zoo/week-four-an-approval-a-promotion-and-eighteen-dollars) and [a different attempt that earned nothing](https://github.com/ir272/autonomous-earning-experiment) inspired this public record. The authors' results are self-reported. Their audiences, checkout options and products differ from these experiments.
- A [spreadsheet seller](https://www.reddit.com/r/Entrepreneur/comments/18d0n0s/how_i_made_over_200k_selling_google_sheets/) reported that a marketplace brought most customers. [Drivers comparing charging passes](https://www.reddit.com/r/electricvehicles/comments/1mpg5ac/heres_how_many_miles_you_need_to_go_to_break_even/) motivated a single-period calculator and a separate spreadsheet. The workbook is a GitHub release, with no marketplace audience built in.

- [An independent icon maker's experience](https://www.indiehackers.com/post/obra-icons-indie-report-how-i-launched-how-it-s-going-2-sales-but-powering-on-2ff91d6eaa) and [an example of a personalised e-reader design](https://www.etsy.com/listing/4337165014/personalized-kobo-libraclara-lock-screen) suggested free icons with a separate personalisation option.
- [ShipRecap](https://www.shiprecap.app/) and [Git-Brief](https://github.com/marketplace/gitwrapped-io) offer free reports and additional paid features. Commit Letter tests a one-time licence for a local print layout.

The next meaningful evidence would be an independent use, a purchase enquiry
or a verifiable payment. Until then, price and willingness to pay remain open
questions.
