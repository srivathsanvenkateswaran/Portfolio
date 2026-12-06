# AI engineer redesign

Date: 2026-12-06

## Brief

Rework the portfolio along the lines of github.com/gokulapap/gokulapap.github.io, themed for an AI
engineer, with current work, and without looking generated.

## Decisions

- **Kept from the reference:** graph-paper ground, section headings on a dimension line, a progress
  rail, a framed portrait, and each section drawn as a tool from the trade.
- **Changed:** the tools are an AI engineer's (tokenizer, retrieval, eval matrix, MCP inspector, model
  registry, tool-call approval). The palette is the five tokenizer tints plus the blue behind the
  portrait, instead of cream and rust.
- **No decorative data.** The reference fills its heatmap and hashes with invented values. Every
  figure here comes from one of my own repos.
- **Copy lives in `index.html`.** The old site drew projects from `data.js`. Static markup works
  without JavaScript, and the search index is built from it at load.
- **Employer work stays at headline level.** Role, product and outcome only. No architecture, pipelines,
  internal metrics, incidents or unreleased products.
- **Light theme only**, as before.

## Corrected from the previous site

- SILQ was described as tooling for factories and supply chains. It is B2B commerce and embedded
  finance.
- Burrito and the restaurant template linked to paused Vercel deployments. Burrito now links to its
  repo. The template is off the site.
- Burrito has 104 charts, not 98, and runs locally.
- Jelfort is now called Front.
