# Portfolio · Srivathsan Venkateswaran

My site, at [vathsan.vercel.app](https://vathsan.vercel.app). One static page in plain HTML, CSS and
JavaScript, with no build step and no dependencies.

The layout follows an idea from [Gokul AP's site](https://github.com/gokulapap/gokulapap.github.io),
where each section looks like a tool from his trade. His is DevOps. Mine is AI engineering:

| Section | Drawn as | Where the data comes from |
|---|---|---|
| Name | A tokenizer view | `o200k_base`, checked with tiktoken |
| Search this page | A retrieval result list | BM25 in `site.js` over every `data-doc` passage |
| About | An `AGENTS.md` file | How I work |
| Ask AI | A trace and an eval run | My work at SILQ |
| Front | A latency budget and a test matrix | Front's design spec and its `callsim` scenario cards |
| MCP servers | An MCP inspector | Each server's real tool list |
| Projects | A commit calendar | `scripts/activity.sh`, from local git history |
| Experience | A model registry | My resume |
| Contact | A tool call waiting for approval | Opens your own email app |

Nothing on the page is placeholder data. If a number can't be traced to a repo or a record, it
doesn't go on.

## Files

```
index.html       all the copy
styles.css       tokens at the top, then one block per section
site.js          search, tabs, calendar, map, email draft, reading rail
activity.js      commits per day, written by scripts/activity.sh
india.js         map geometry and trips, written by scripts/bake-map.py
assets/          portrait, product screenshots, icon sprite (Simple Icons, CC0), share image
```

To make a new passage searchable, put `data-doc="Title"` on its element. The index is built from the
page when it loads.

The page reads fine without JavaScript. Only the search box, calendar, map and email draft need it, and
they're hidden when it's off.

## Run and check

```sh
python3 -m http.server 3000
node scripts/check-links.mjs             # links, ids, stated counts, public repos
node scripts/check-links.mjs --offline   # the same without the network
./scripts/activity.sh                    # recount the commit calendar
python3 scripts/bake-map.py              # regenerate india.js from TravelPort
```

## Deploy

Push to `main`. Vercel serves the repo root with no framework preset and no build command.
