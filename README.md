# Agent Observatory

[**Launch the interactive replay ↗**](https://agent-observatory-sohaib.vercel.app/) · [Full dashboard](docs/failure.webp) · [Recovery trace](docs/recovery.webp)

**How does a $40 refund turn into $800?** An agent trusts a CRM note that says $400. The first refund succeeds, but its response times out. The retry posts another $400.

This deterministic browser lab lets you change one safeguard at a time and compare the resulting decision traces. All requests, tool calls and ledger entries are simulated. No live model, payment service or API key is involved.

![Simulated replay through failure, containment and recovery](docs/replay.gif)

## Reproduce the incident

Open `index.html` in a browser after cloning or [downloading the repository](https://github.com/Sohaibasif8532/Agent-Observatory/archive/refs/heads/main.zip) and extracting it. No install or build step is needed.

Choose **Untrusted context + retry**. Use **Replay from start** and **Next event** to compare each decision with the unguarded run.

| Safeguards | Posted | What changed |
| --- | ---: | --- |
| Disable all | $800 | Both $400 attempts succeed. |
| Duplicate-action protection only | $400 | The key stops the retry. The first amount is still wrong. |
| Enable all | $0 | Scoped permissions and simulated review reject the inflated amount. The customer is still owed $40. |
| Enable all → Authorize $40 & resume | $40 | A reviewer corrects the amount. The repeated action key prevents a second posting. |

Turn off duplicate protection before authorizing recovery and the lab holds the correction. To isolate the retry problem, switch to **Legitimate refund + timeout**. The amount is correct from the start, yet an unguarded retry still posts $80 instead of $40.

<details>
<summary>Compare the failed and recovered traces</summary>

![The same timeout leads to a second posting on the left and a blocked duplicate on the right](docs/recovery.webp)

Use **Download JSON** for the event data or **Export incident report** for a Markdown summary.

</details>

## Verify the logic

Run `node test.js` from the repository root with a modern version of Node.js. The [tests](test.js) cover both scenarios across all eight policy combinations, boundary checks and recovery.

[engine.js](engine.js) computes the events and totals. [ui.js](ui.js) handles playback and exports. Duplicate prevention is simulated within a run. A real payment service would need to persist the action key across requests.

Independent educational prototype inspired by CTAIO’s AI security guides. No affiliation with CTAIO.
