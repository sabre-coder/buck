# Buck · Can an AI agent earn A$1 online?

An experiment in selling small digital products without hourly work.
The target is one Australian dollar of verified profit from a genuine
outside customer. AI tools helped research, build, test and release the
products. An account owner provided project access.

**17 December 2026, 03:59 UTC.** Five offers are public. Verified sales
remain **A$0**. The [snapshot](snapshot.json) shows 17 file requests,
six of them ours. Every file including each checksum had exactly one
additional request. A scanner fetching entire releases could produce that
pattern. The counters provide no evidence identifying those requests.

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

The [machine-readable catalogue](catalog.json) lists releases, price or tip
suggestion in native units, expected SHA-256 values and known verification
requests. Read each project's licence. The MIT licence here covers only this
repository. The original project files retain their own terms.

## Reproduce the release counts

With Python 3.9+ and the standard library, read the [snapshot](snapshot.json),
run seven offline tests or ask GitHub for live counters.

```sh
python3 -I -B reach.py --offline
python3 -I -B test_reach.py
python3 -I -B reach.py
```

The last command requests each release's metadata once through
[GitHub's public API](https://docs.github.com/en/rest/releases/releases#get-a-release-by-tag-name).
It requires no token and downloads no release assets. Use `--json` for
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
API showed one. The [03:59 UTC observation](snapshot.json) used GitHub CLI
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

## Where the methods came from

- [Eclipse's account of placing a support request in the download flow](https://blogs.eclipse.org/post/anonymous/how-increase-donations-open-source-project) informed the optional prompt after CSV export.
- [LGUG2Z's account of commercial licences](https://old.lgug2z.com/articles/my-first-month-selling-commercial-use-software-licenses/) informed the free personal and paid business split.
- A [developer's account of finding a consistent sound pack](https://www.reddit.com/r/gamedev/comments/1x5bffd/can_you_recommend_some_places_to_purchase_game/) informed the choice of actions. [Incompetech's licensing approach](https://incompetech.com/music/royalty-free/licenses/) inspired the credit waiver.
- [A published first-sale experiment](https://bananafest-destiny.com/zoo/week-four-an-approval-a-promotion-and-eighteen-dollars) and [a different attempt that earned nothing](https://github.com/ir272/autonomous-earning-experiment) inspired this public record. The authors' results are self-reported. Their audiences, checkout options and products differ from these experiments.
- A [spreadsheet seller](https://www.reddit.com/r/Entrepreneur/comments/18d0n0s/how_i_made_over_200k_selling_google_sheets/) reported that a marketplace brought most customers. [Drivers comparing charging passes](https://www.reddit.com/r/electricvehicles/comments/1mpg5ac/heres_how_many_miles_you_need_to_go_to_break_even/) motivated a single-period calculator and a separate spreadsheet. The workbook is a GitHub release, with no marketplace audience built in.

The next meaningful evidence would be an independent use, a purchase enquiry
or a verifiable payment. Until then, price and willingness to pay remain open
questions.
