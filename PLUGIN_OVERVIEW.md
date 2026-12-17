Five requests for your GitHub release. Two were your own checks. Could a single pass through all three files explain the rest?

## Start with the example

Open **Release Downloads**. The example uses real counts for an HTML editor, a sample PDF and a checksum file. Turn on **Compare with earlier snapshot** to see the six minutes in which only the checksum counter changed.

## Check a release

- Choose **Load release**. Paste one public GitHub release API response or open a single-release JSON snapshot from the [browser checker](https://sabre-coder.github.io/buck/). Add an earlier snapshot of the same release to compare.
- Enter your own requests for each file. When comparing, enter only the tests you made since the earlier check. The panel keeps the total in the saved JSON.
- Try different numbers of complete sets. Each set uses one request per uploaded file. See what remains, then save or copy a Markdown report and a snapshot for later.

GitHub counters can lag or include repeat requests. A complete set is one possible explanation. These counts cannot identify a bot, a new user or a sale.

## Privacy and requirements

Use only public release data. Limit each document to 1 MiB and 100 uploaded files. The panel runs locally. It has no automatic lookups, account access, tracking, chat reader or saved history. Links you open contact their destinations. Save before leaving and review exports before sharing.

Requires bb 0.52.0 or later with a compatible SDK and Git. This community plugin uses the host's trust permissions. Review the [source and installation guide](https://github.com/sabre-coder/buck#bb-panel) first. Chrome checks used a simulated host. Installation in bb remains unverified.

All features are free under the MIT licence. After export you can open a link to [optional project support](https://github.com/sabre-coder/buck#support).
