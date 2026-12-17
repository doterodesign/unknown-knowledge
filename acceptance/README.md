# acceptance/ — the PRD §10 acceptance harness (KK-16)

One deterministic run reports per-criterion status for the PRD's six
acceptance criteria against **both** acceptance fixtures
(`fixtures/swift-app`, `fixtures/ts-app`), plus UCS-1159's two isolated plant
stores (`fixtures/plant-duplicate-accession`, `fixtures/plant-unresolved-relates`
— knowledge-only stores that each fail to LOAD by design, one planted defect
apiece, asserted at exit 2 in §A3):

```sh
npm run acceptance        # = node acceptance/run.js
```

Plain Node, no build step (D-000022); every assertion goes through the engine's
public seams — the CLI processes — so a criterion is proven exactly the way a
client repo would observe it. CI runs the harness as the `fixture-acceptance`
job (`.github/workflows/ci.yml`); `ci-ok` depends on it.

Status vocabulary: **PASS/FAIL** (asserted by the run), **MANUAL** (A5 —
skills are prompts; their test is a checklist, not CI). The run exits 0 only
when every *asserted* criterion (A1–A4, A6) passes. A1 is fully asserted:
the KK-17 copy engine, the KK-18 wrapper generation, and the KK-19 npx init
layer (headless cold-run on both fixture apps).

## Criterion table (source of truth: PRD §10, quoted verbatim)

| # | Capability | PRD §10 "proven how" (quoted) | Verified by | Where |
|---|---|---|---|---|
| A1 | Init completes cold | "CI runs `init` against each fixture; asserts the scaffold matches the payload manifest byte-for-byte; asserts acceptance fixtures are absent and selected-stack extractor fixtures (and only those) are present" | harness: `cli/init-copy.js` cold-run per stack selection combination (none/ts/swift/both) into a fresh temp dir — scaffold vs `cli/kit.manifest.yaml` expansion byte-for-byte, fixtures/tests absence (D-000007), selected-stack packs only (D-000009), second run refuses (§6); plus `cli/init.js` (the npx layer, KK-19) cold-run headlessly on scratch copies of both fixture apps — see §A1 below | `acceptance/run.js` §A1; unit depth in `tests/init-copy.e2e.test.js`, `tests/init-wrappers.e2e.test.js`, `tests/init.e2e.test.js` |
| A2 | Extraction works | "every MVP kind vs. fixture anchors → expected value sets; malformed descriptors hard-error; `dir-modules` options exercised" | harness: `validate-values.js` vs both fixtures' FIXTURE.md tables (clean sets, out-of-envelope hard errors, dir-modules plain + pattern/strip) | `acceptance/run.js` §A2; unit depth in `tests/extractor-kinds-{ts,swift,dir}.test.js`, `tests/validate-values.unit.test.js` |
| A3 | Drift is caught | "planted drift in fixtures: registry value with no concept and the reverse; CI asserts the correct finding kind fires in each direction; wrong-pointer (all-values-missing) signature detected" | harness: `validate-values.js` — exact tabulated findings, both directions, both fixtures, wrong-pointer signature in each; plus UCS-1159's five frontmatter-v2 plants (stale volatile leaf, jurisdiction mismatch, unresolvable relates ref, unregistered facet value, duplicate accession) — one golden per plant, the two loader-fatal ones in isolated roots so none masks another | `acceptance/run.js` §A3; same unit suites; plant table in `fixtures/ts-app/FIXTURE.md` |
| A4 | Resolution works | "fixture queries → expected ranked concepts; confusable-with surfaced; CLI exit codes correct" | harness: `resolve.js` queries against both fixtures' stores (exact-term rank, confusable-with, zero-hit exit 0, usage-error exit 2) | `acceptance/run.js` §A4; unit depth in `tests/resolve.test.js` |
| A5 | Protocols are executable | "scripted walkthrough per skill against a fixture: checklist of expected artifacts (taxonomy proposal, emitted concepts with rungs, miss-log entries, findings, recommendation list, a kb-build cited leaf, a knowledge-audit report, preflight-conduct evidence per KK-26). Walkthroughs are wall-clock timed — the 'afternoon, not an engagement' claim gets its first datum here. Documented acceptance runs — the honest seam: skills are prompts, so their test is a checklist, not CI" | **MANUAL** — walkthrough checklists, indexed below; the harness reports where they live and never executes them | `acceptance/A5-*.md` |
| A6 | Engine additions are proven | "kit CI: survey-map candidate list contains every planted anchor and discloses unsurveyed paths (KK-25); preflight exit-code contract incl. store-wide failure → all-unknown (KK-26); suppression filtering, fail-open malformed entries, governance grep (KK-27); no-code-execution grep (D-000014)" | harness: `survey-map.js` planted-anchor sweep + `unsurveyed:` disclosure, `preflight.js` exit-code contract incl. corrupted-store → all-unknown, `audit.js` suppression filtering + fail-open + advisory behavior, governance grep and D-000014 no-code-execution grep over `payload/` | `acceptance/run.js` §A6; unit depth in `tests/survey-map.test.js`, `tests/preflight.test.js`, `tests/audit*.test.js` |

The harness and the unit suites deliberately exercise the *same public
seams* — the harness is the single per-criterion report, not a second test
suite; planted-case inventories live in each fixture's `FIXTURE.md`, and the
unit suites hold the exhaustive kind-level matrices.

## A1 — fully asserted (KK-17 copy engine + KK-18 wrappers + KK-19 npx init)

The KK-17 manifest + copy engine (`cli/kit.manifest.yaml`,
`cli/lib/copy-payload.js`, seam `cli/init-copy.js`) landed the A1 wiring
assertion documented here (moved from KK-16). The A1 section of
`acceptance/run.js` is a real `criterion('A1', …)` that, **per stack
selection combination (none / ts / swift / both), in a fresh temp dir**:

1. runs the copy engine cold through its public seam (`cli/init-copy.js` —
   no interactive state, flags only);
2. asserts the seeded scaffold matches the payload manifest expansion
   **byte-for-byte** — every manifest file copied exactly, nothing else
   present beyond the engine-generated `kit.manifest.yaml` stamp and the
   manifest's `.gitkeep`'d log dirs;
3. asserts nothing under `fixtures/` or `tests/` was vendored
   (acceptance-fixture leakage impossible by construction, D-000007), and that
   the selected stacks' extractor fixtures — and *only* those — are present
   (D-000009, per selection combination);
4. asserts a second run on the seeded target **refuses cleanly**, changing
   nothing (v1 init refuses on any existing or partial seed, PRD §6).

KK-18 adds a fifth check per selection: every platform wrapper generates at
its registry path, and a pre-existing root `AGENTS.md` is **sentinel-appended,
never clobbered** (§6).

KK-19 closes the criterion. The npx layer (`cli/init.js` — the `bin` target)
is cold-run **headlessly (`--yes`) on scratch git copies of both fixture
apps**, asserting the PRD's own A1 language end to end:

1. **completes with no hand-fixing** — exit 0, seed present, nothing to edit;
2. **auto-detection picks the right stack** per fixture (`ts` for `ts-app`,
   `swift` for `swift-app`), and only that stack's extractor pack ships (D-000009);
3. the **D-000009 later-stacks warning** appears in the output *and* in the
   seeded `README.md`;
4. the **`git check-ignore` sweep** stays silent on a clean repo, while a
   variant whose `.gitignore` swallows `logs` **warns and prints the negation
   rule** — a gitignored findings log kills the improvement loop silently;
5. **no CI file is ever written** (D-000006): the seeded tree carries no
   `.github/`.

Init also preflights the seeded engine's one runtime dependency (`js-yaml`,
D-000022), resolving it from the seeded engine file itself. Unresolvable is a
loud WARN rather than a refusal — the seed is correct and the fix is one
`npm install` away — but it is loud on purpose: until the dependency is there,
every engine command refuses to start and the whole kit is inert.

It used to be louder still. An unresolved import exited 1, which the §5
exit-code contract reads as *findings present* rather than *engine failure*, so
an agent riding those codes would quarantine-and-continue past an engine that
never ran. The entry shims closed that (UCS-956): a module-load failure exits 2.

No remaining seam: `npx unknown-knowledge init` resolves from npm only after a
release, which is a release step, not an assertion gap — the same code path is
what the harness cold-runs.

## A5 — walkthrough checklist index (manual by design)

Skills are prompts; presenting a prompt artifact as CI-covered would be fake
coverage. A5 is proven by *documented acceptance runs*: a human runs each
scripted walkthrough with a fresh agent against a fixture, checks the
expected-artifact boxes, and records the wall-clock time.

| Checklist | Skill / protocol under test | Fixture | Status |
|---|---|---|---|
| [`A5-agents-md-walkthrough.md`](A5-agents-md-walkthrough.md) | `payload/protocol/AGENTS.md` runtime loop as of July 2026 (resolve → preflight → act → log; predates `ask`) | ts-app | historical (KK-20), not current expected output |
| [`A5-wrapper-navigation-walkthrough.md`](A5-wrapper-navigation-walkthrough.md) | Real init → generated wrapper → fresh-agent navigation and tool order | isolated ts-app covered concept | manual (UCS-1222) |
| [`A5-catalog-recovery-walkthrough.md`](A5-catalog-recovery-walkthrough.md) | Catalog recovery, actual layouts and survey-scoped fallback | initialized ts-app copies + real kit decisions | manual (UCS-1223) |
| [`A5-canonical-bootstrap-walkthrough.md`](A5-canonical-bootstrap-walkthrough.md) | Current phase-2 bootstrap: proposals, reviewed publication, then actual active-record checks | fresh Swift installation | manual; publication required for completion |
| [`A5-knowledge-bootstrap-walkthrough.md`](A5-knowledge-bootstrap-walkthrough.md) | Preserved July 2026 bootstrap command trace | swift-app | historical (KK-21), not current expected output |
| [`A5-knowledge-reflect-walkthrough.md`](A5-knowledge-reflect-walkthrough.md) | `payload/protocol/skills/knowledge-reflect.md` consolidation (seeded findings → clustering → recommendation list → simulated approval → apply → green re-validation → last-reflect stamp) | swift-app | landed (KK-22) |
| [`A5-reflection-retrieval-walkthrough.md`](A5-reflection-retrieval-walkthrough.md) | Governed alias/relationship repair, rejection/reopening and fresh-agent before/after retrieval | generated synthetic store | UCS-1224; actual traces required |
| [`A5-kb-build-walkthrough.md`](A5-kb-build-walkthrough.md) | `payload/protocol/skills/kb-build.md` sole knowledge write path (classify → cite → draft → index → validate) | ts-app | landed (KK-23) |
| [`A5-knowledge-gap-walkthrough.md`](A5-knowledge-gap-walkthrough.md) | capture → reflect → kb-build → fresh retrieval, including rejected/unapproved drafts and controlled citation review | disposable clean v2 component fixture | UCS-1225; run with fresh agents |
| [`A5-knowledge-audit-walkthrough.md`](A5-knowledge-audit-walkthrough.md) | `payload/protocol/skills/knowledge-audit.md` health check + loop heartbeat (validators → reverse audit → sweeps → heartbeat → report) | ts-app | landed (KK-23) |
| [`A5-canonical-audit-reflect-replay.md`](A5-canonical-audit-reflect-replay.md) | Deterministic audit and reflect command replay with current identities | canonical fixtures | replay only; not a fresh-agent cycle |
| [`A5-runtime-preflight-walkthrough.md`](A5-runtime-preflight-walkthrough.md) | Complete runtime evidence preflight on selected leaves | generated client repo | manual (UCS-1219) |
| [`A5-source-evidence-walkthrough.md`](A5-source-evidence-walkthrough.md) | Followed sources and attributed answers through the runtime protocol | generated client repo | manual (UCS-1221) |
| [`A5-incoming-supersession-walkthrough.md`](A5-incoming-supersession-walkthrough.md) | Old-only policy retrieval across a supersession | synthetic policy evidence | manual (UCS-1226) |

Each new skill issue ships its `A5-<skill>-walkthrough.md` here; the harness
picks up any `acceptance/A5-*.md` automatically in its A5 report line.

## Folder index

<!-- folder-index:start (generated by scripts/folder-index.js; do not edit) -->
| Entry | What it is |
| --- | --- |
| `fixtures/` | Input files for the manual A5 walkthroughs |
| [`lib/`](lib/README.md) | Acceptance harness helpers |
| [`retrieval/`](retrieval/README.md) | Retrieval gold data, fixtures and benchmark |
| [`A5-agents-md-walkthrough.md`](A5-agents-md-walkthrough.md) | A5 walkthrough — AGENTS.md executes the runtime loop on fixtures/ts-app |
| [`A5-canonical-audit-reflect-replay.md`](A5-canonical-audit-reflect-replay.md) | A5 — canonical audit and reflect CLI replay |
| [`A5-canonical-bootstrap-walkthrough.md`](A5-canonical-bootstrap-walkthrough.md) | A5 — canonical bootstrap and publication boundary |
| [`A5-catalog-recovery-walkthrough.md`](A5-catalog-recovery-walkthrough.md) | A5 — catalog recovery and scoped fallback (UCS-1223) |
| [`A5-incoming-supersession-walkthrough.md`](A5-incoming-supersession-walkthrough.md) | A5 — old-only policy retrieval (UCS-1226) |
| [`A5-kb-build-walkthrough.md`](A5-kb-build-walkthrough.md) | A5 walkthrough — /kb-build promotes one cited leaf on fixtures/ts-app |
| [`A5-knowledge-audit-walkthrough.md`](A5-knowledge-audit-walkthrough.md) | A5 walkthrough — /knowledge-audit reports health on fixtures/ts-app |
| [`A5-knowledge-bootstrap-walkthrough.md`](A5-knowledge-bootstrap-walkthrough.md) | A5 walkthrough — /knowledge-bootstrap populates the stores on fixtures/swift-app |
| [`A5-knowledge-gap-walkthrough.md`](A5-knowledge-gap-walkthrough.md) | A5 — close an organizational evidence gap through cited review (UCS-1225) |
| [`A5-knowledge-reflect-walkthrough.md`](A5-knowledge-reflect-walkthrough.md) | A5 walkthrough — /knowledge-reflect consolidates seeded findings on fixtures/swift-app |
| [`A5-reflection-retrieval-walkthrough.md`](A5-reflection-retrieval-walkthrough.md) | A5 — repair observed retrieval friction (UCS-1224) |
| [`A5-runtime-preflight-walkthrough.md`](A5-runtime-preflight-walkthrough.md) | A5 — complete runtime evidence preflight (UCS-1219) |
| [`A5-source-evidence-walkthrough.md`](A5-source-evidence-walkthrough.md) | A5 — followed sources and attributed answers (UCS-1221) |
| [`A5-wrapper-navigation-walkthrough.md`](A5-wrapper-navigation-walkthrough.md) | A5 — generated wrapper navigation (UCS-1222) |
| [`run.js`](run.js) | KK-16: acceptance harness (PRD §10) — ONE deterministic run that maps each acceptance criterion to explicit assertions against BOTH acceptance fixtures… |
| [`runtime-preflight-fixture.js`](runtime-preflight-fixture.js) | Synthetic A5 overlay on the existing time-facet fixture |
| [`setup-knowledge-gap.js`](setup-knowledge-gap.js) | Builds the disposable client repository for the A5 knowledge-gap walkthrough |
| [`source-evidence-fixture.js`](source-evidence-fixture.js) | Synthetic A5 overlay; source URLs belong to the host agent, never the engine |
<!-- folder-index:end -->
