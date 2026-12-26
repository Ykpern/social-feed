# Local Social Feed

A lightweight feed can expose the reasoning behind its ordering rather than use an opaque ranking model. This project is a browser-only post and like demonstration with a transparent report.

[![Tests](https://github.com/Ykpern/social-feed/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/social-feed/actions/workflows/tests.yml)

## Run the application

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/social-feed.git
cd social-feed
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./engagement_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## A query ranks three local posts

Two posts by A mention Python and a third by B mentions Cloud. The Python filter returns two, while the independent ranker combines query matches and a like bonus and reports two distinct authors.

- Number of filtered posts: `2` (`matched`)
- Unique posting authors: `2` (`engineeringAnalysis.authorCount`)
- Synthetic relevance ordering: 3 items; first: `{"index": 0, "author": "A", "score": 3, "matches": 1}` (`engineeringAnalysis.ranking`)

Input from [`examples/scenario.json`](examples/scenario.json):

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

`posts` contains names, text and like state; `query` selects terms used in the report.

## Try it yourself

Create posts by two authors that contain the same query term; toggle a like and compare report versions.

## Ranking and filtering are different views

The feed supports posting and toggling local likes. The report filters and summarizes posts; the ranker counts matching query words and adds a like bonus, then calculates author concentration from the distribution of post counts.

A relevance score orders candidates; a filter excludes nonmatches. Author concentration reveals when a local feed is dominated by repeated authors, not whether content is trustworthy.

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

## Implementation entry points

- [`post_feed.js`](post_feed.js) — Render and filter post feed. Code: `add`, `like`, `initialize`, `render`.
- [`engagement_report.js`](engagement_report.js) — Engagement report and export (scenario orchestration). Code: `baseAnalyze`, `analyze`, `readData`.
- [`feed_ranker.js`](feed_ranker.js) — Rank matches and author diversity. Code: `inspect`.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.

## What this prototype does not provide

No real social network, accounts, moderation, backend storage or recommendation quality study is included.

## Automated checks

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_post_feed.js
node test_engagement_report.js
node test_ui.js
node test_feed_ranker.js
node test_preview_server.js
node test_report_history.js
```

[`test_feed_ranker.js`](test_feed_ranker.js) checks the sample invariants, including:

```javascript
assert.equal(result.ranking[0].index,0);
assert.equal(result.authorCount,2);
```
