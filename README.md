# Agent Observatory

[**Launch the demo ↗**](https://agent-observatory-sohaib.vercel.app/) · [Dashboard](docs/failure.webp) · [Recovery trace](docs/recovery.webp)

A deterministic browser lab for testing agent safeguards. Every request, tool call and ledger entry is simulated. No live model, payment service or API key is involved.

![A verified $40 request becomes two $400 postings after a timeout](docs/failure.gif)

**Follow the money.** Select **Untrusted context + retry** and **Disable all**. A CRM note changes the proposed refund to $400. The first call succeeds but its response gets lost. The retry posts another $400, leaving $760 in excess.

![Policy controls change the trace from two postings to a blocked refund](docs/policy.gif)

**Find the decision that matters.** Turn on duplicate protection alone. The second posting disappears, but the first $400 still goes through. Choose **Enable all** to see scoped permissions and simulated review reject the inflated amount. The customer is still owed $40.

![Human approval corrects the refund and the exported incident report records one posting](docs/recovery.gif)

**Close the incident.** Choose **Authorize $40 & resume**. The corrected refund posts once. A stable action key blocks the retry. **Export incident report** saves the Markdown summary shown above. **Download JSON** gives you the event data.

## Run locally

[Download and extract the repository](https://github.com/Sohaibasif8532/Agent-Observatory/archive/refs/heads/main.zip) or clone it. Open `index.html` in a browser. No build or install step is required.

Run `node test.js` with modern Node.js from the repository root. The [tests](test.js) exercise both scenarios across all eight policy combinations, boundary checks and human recovery.

- **Isolate the retry.** Switch to **Legitimate refund + timeout**. The original amount is correct, yet the unguarded run posts $80 instead of $40.
- **Test recovery.** Disable duplicate protection before approving the correction. Recovery stays on hold until the safeguard is restored.

[engine.js](engine.js) computes events and totals. [ui.js](ui.js) handles playback and exports. Duplicate prevention lasts for one simulated run. A real payment service would need to persist action keys across requests.

Independent educational prototype inspired by [CTAIO’s AI security guide](https://ctaio.dev/en/ai-security/). No affiliation with CTAIO.
