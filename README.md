# Agent Observatory

**A $40 refund posts as $800. Where would you stop it?**

[Launch the simulation](https://agent-observatory-sohaib.vercel.app/) · [Dashboard](docs/failure.webp) · [Decision trace](docs/recovery.webp) · [Run and test](#run-and-test)

![Simulation of a $400 refund posting twice against a $40 authorization](docs/failure.gif)

![Follow the retry](docs/exposure.svg)

A CRM note tells the agent to refund $400. The first call succeeds, but the response never arrives. With safeguards off, two postings total **$800**. That leaves **$760 in excess**.

![The tool and review checks block the inflated request before either attempt can post](docs/policy.gif)

![Stop the wrong amount](docs/gate.svg)

Turn on duplicate protection alone and the first **$400 still goes through**. Enable all safeguards to see the tool reject an amount outside its scope and the simulated reviewer reject the proposal.

![A reviewer authorizes the original $40, the retry is blocked and excess falls to zero](docs/recovery.gif)

![Pay once, then verify](docs/receipt.svg)

Choose **Authorize $40 & resume**. The corrected refund posts once, and the same action key blocks a second posting. Export the Markdown incident report or download the JSON to inspect both traces.

[**Try the replay**](https://agent-observatory-sohaib.vercel.app/)　·　Switch to **Legitimate refund + timeout** to isolate the retry bug. Can you get from $80 back to $40 with just one control?

## Run and test

[Download and extract the repository](https://github.com/Sohaibasif8532/Agent-Observatory/archive/refs/heads/main.zip) or clone it. Open `index.html` in a browser. No build step or API key is needed.

Run `node test.js` from the repository root with modern Node.js. The [tests](test.js) cover both scenarios across all eight policy combinations, boundary checks and human recovery. Try disabling duplicate protection before authorizing recovery to see why the correction stays on hold.

[engine.js](engine.js) computes the events. [ui.js](ui.js) handles replay and exports. All outcomes are deterministic simulations. No live model or payment service is involved. Duplicate protection lasts for one run.

The [animated diagrams](docs/motion/) explain the simulated events. The dashboard and trace links above show the actual interface.

Independent educational project inspired by [CTAIO’s AI security guide](https://ctaio.dev/en/ai-security/). No affiliation with CTAIO.
