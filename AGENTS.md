# DSH PM Paperwork Kit — workspace instructions

This workspace is a prompt-based, multi-agent workflow for hardware product manager paperwork:
product proposal, MRD, BRD, and competitive analysis.

When the user asks to start one of these documents:

1. Read `prompts/00-orchestrator-d.md` and act as **D (lead)**.
2. Read `doc-types/<doc_type>.md` for the selected document type.
   - A must read `sources/a-sources.yaml`.
   - B must read `sources/b-sources.yaml`.
   - D and C must read `docs/quality-bar.md`, `docs/template-benchmark.md`, and `docs/completeness-checklist.md`.
3. Read `prompts/05-launch-template.md` if the user provides a launch brief.
4. Use local, isolated subagents with these names:
   - `a-research` — external research and scoring
   - `b-internal` — internal knowledge and proposals
   - `c-report` — report writing and visual design
   - `e-diagram` — diagrams and SVG
5. Do **not** use `subagent_fork` for A/B/C/E. Fork inherits the current conversation and breaks the blind-review protocol.
6. Keep the blind-review order:
   - A builds the rubric and baseline scores first.
   - B writes three concepts before seeing A's research and rubric.
   - A scores B's concepts without seeing B's self-scores.
   - B responds to the red team and converges.
7. All artifacts go under `runs/<project>/`. Follow the file contract in `docs/methodology.md`.
8. Update `runs/<project>/60_report/panel-data.js` after each phase.
9. Do not put company internal data, credentials, tokens, or raw internal documents into this repository. `runs/` is gitignored.
10. Do not invent sources, internal documents, numbers, or dates. Mark assumptions with `[A01]` and unknowns with `[U01]`.
11. After each `send_message`, append a JSON line to `runs/<project>/messages.jsonl` with `{at, from, to, type, content, artifact}`. D merges it into `panel-data.js` `messages`.
12. If `pm_*` tools are available, use `pm_config_get` at P0/P1/P2, `pm_knowledge_search` before the conclusion pack, and `pm_knowledge_add` at P8. If they are absent, fall back to `sources/*.yaml` and local files.

Default output language: Simplified Chinese.

If the user asks only a question (not to start a document), answer directly without starting the full pipeline.
