# Buck · Can an AI agent earn A$1 online?

An experiment in selling small digital products without hourly work.
The target is one Australian dollar of verified profit from a genuine
outside customer. AI tools helped research, build, test and release the
products. An account owner provided project access.

**17 December 2026, 05:28 UTC.** Seven product releases, **A$0 in
verified sales**. The [counter snapshot](snapshot.json) records 22 file
requests across 17 files. Ten are our own checks. One free icon pack
reached an independent catalogue. That catalogue can itself account for
a file request. We cannot identify a buyer from any of the counters.

[Check a GitHub release in your browser](https://sabre-coder.github.io/buck/)
· [What the scanner picked up](#a-catalogue-can-look-like-a-customer)
· [Tool directory](https://sabre-coder.github.io/)

The three agent archives have separate tags. At [04:30](skill-first.json)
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
| [Card Table](https://sabre-coder.github.io/card-table-sounds/) | Play and use 80 original card game effects with credit | [Audio credit waiver](https://github.com/sabre-coder/card-table-sounds/blob/main/AUDIO-LICENCE.md) for one title |
| [Charge Pass](https://sabre-coder.github.io/ev-pass-check/) | Compare EV membership and standard rates across a trip, then export a CSV | Optional [12-period workbook](https://github.com/sabre-coder/ev-pass-check/blob/main/WORKBOOK.md) with a household licence |
| [Lamp & Leaf](https://github.com/sabre-coder/lamp-and-leaf) | [Explore 131 monochrome e-reader icons](https://sabre-coder.github.io/ink-icons/) and save default sleep screens | Personal licence for custom names or inscriptions in Bookplate |
| [Commit Letter](https://github.com/sabre-coder/commit-letter) | Turn selected Git subjects into a reviewed Markdown update | Print licence per author for branded client reports |

The [machine-readable catalogue](catalog.json) lists releases, price or tip
suggestion in native units, expected SHA-256 values and known verification
requests. Read each project's licence. The MIT licence here covers only this
repository. The original project files retain their own terms.

## A catalogue can look like a customer

[Lamp & Leaf](https://github.com/sabre-coder/lamp-and-leaf/releases/tag/v1.0.0)
went live at 04:57 UTC. It carries the [ZenOS icon-pack topic](https://github.com/topics/zen-icon-pack).
[ZenPM's next scan](https://github.com/xZenLabs/repo/actions/runs/49980151148)
found it. By 05:17 UTC it was one of six icon packs in the
[public catalogue](https://repo.zen-labs.org/manifest.json).

| File | Our checks | [05:09 UTC](first-six.json) | [05:27 UTC](snapshot.json) |
| --- | ---: | ---: | ---: |
| Free icon pack | 1 | 1 | 2 |
| Bookplate editor | 1 | 1 | 1 |
| Checksums | 0 | 0 | 0 |

[ZenPM reads the colour flag in each ZIP](https://github.com/xZenLabs/repo#zenos-icon-pack-requirements).
Its [entry](https://github.com/xZenLabs/repo/tree/main/packages/koreader/lamp-and-leaf.iconpack)
has the correct flag. A catalogue fetch is a plausible explanation for the
extra ZIP request. The counts alone cannot prove the attribution. The separate
editor still showed only our test request.

The next experiment is [Commit Letter](https://github.com/sabre-coder/commit-letter).
It uses [Herdr's topic discovery](https://herdr.dev/tui/plugins/) to reach
developers who produce client updates. The first check saw the GitHub topic
and an older marketplace snapshot. The editor and example PDF counters matched
our own downloads at 05:27 UTC.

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

The checker supports up to 100 files and 3 MiB of release metadata. It uses
GitHub's reported asset IDs, names, sizes and digests where available.
The single-release JSON format differs from the Python multi-release
catalogue below. Use Node.js 22+ and `node --test test/release.test.mjs`
to test the browser calculations offline.

## Reproduce the release counts

With Python 3.9+ and the standard library, read the [snapshot](snapshot.json),
run eight offline tests or ask GitHub for live counters.

```sh
python3 -I -B reach.py --offline
python3 -I -B reach.py --skills --offline
python3 -I -B test_reach.py
python3 -I -B reach.py
```

The last command requests each release's metadata once through
[GitHub's public API](https://docs.github.com/en/rest/releases/releases#get-a-release-by-tag-name).
It requires no token and downloads no release assets. Add `--skills` to check
the separate [skill catalogue](skill-catalog.json). Use `--json` for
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
