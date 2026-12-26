# Local Social Feed

[![Tests](https://github.com/Ykpern/social-feed/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/social-feed/actions/workflows/tests.yml)

A lightweight feed can expose the reasoning behind its ordering rather than use an opaque ranking model. This project is a browser-only post and like demonstration with a transparent report.

## How it works

The feed supports posting and toggling local likes. The report filters and summarizes posts; the ranker counts matching query words and adds a like bonus, then calculates author concentration from the distribution of post counts.

### Relevance rank and author concentration

The independent ranker combines query matches with a like flag while counting the distribution of posts among authors.

```mermaid
flowchart LR
    A["Local posts and search query"] --> B["Tokenize query words and post body"]
    B --> C["Count matching words"]
    C --> D["Apply match weight and like bonus"]
    A --> E["Count posts per author"]
    E --> F["Compute sum of squared author shares"]
    D --> G["Sort posts by score and original order"]
    G --> H["Ranked post records"]
    F --> I["Unique authors and concentration"]
    H --> J["Engagement report"]
    I --> J
```

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/social-feed.git
cd social-feed
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./engagement_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`posts` contains names, text and like state; `query` selects terms used in the report.

| Field | Shape in the fixture |
| --- | --- |
| `posts` | array (3 items; object) |
| `query` | string |

The shipped input in `examples/scenario.json` is reproduced below.

```json
{
  "posts": [
    {
      "name": "A",
      "body": "Python",
      "liked": true
    },
    {
      "name": "A",
      "body": "Python testing",
      "liked": false
    },
    {
      "name": "B",
      "body": "Cloud",
      "liked": true
    }
  ],
  "query": "python"
}
```

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `matched` | Number of filtered posts | `2` |
| `engineeringAnalysis.authorCount` | Unique posting authors | `2` |
| `engineeringAnalysis.ranking` | Synthetic relevance ordering | 3 items; first: `{"index": 0, "author": "A", "score": 3, "matches": 1}` |

The `engineeringAnalysis` section comes from `feed_ranker.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Create posts by two authors that contain the same query term; toggle a like and compare report versions.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`post_feed.js`](post_feed.js) | Render and filter post feed. |
| [`engagement_report.js`](engagement_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`feed_ranker.js`](feed_ranker.js) | Rank matches and author diversity. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

The scenario and `feed_ranker.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_feed_ranker.js`](test_feed_ranker.js) pins the following sample expectations (excerpt):

```javascript
assert.equal(result.ranking[0].index,0);
assert.equal(result.authorCount,2);
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_post_feed.js
node test_engagement_report.js
node test_ui.js
node test_feed_ranker.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

No real social network, accounts, moderation, backend storage or recommendation quality study is included.
