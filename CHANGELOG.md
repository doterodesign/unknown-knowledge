# Changelog

All notable changes to the `unknown-knowledge` kit are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project adheres to [Semantic Versioning](https://semver.org/) with the
kit-specific semantics recorded in decision D-000021 (`decisions/entries/`):
MAJOR = store schema-version bump or breaking engine CLI contract change;
MINOR = new extractor kinds, new engine surfaces, or a new fixture vintage;
PATCH = fixes and documentation. Every PR advances the package version and
records notes under its version heading marked Unreleased. Publication adds
the actual release date; unpublished versions never receive invented dates.

## [Unreleased]

## [3.0.0-rc.22] - Unreleased

- Each current fact has one home and other documents link to it. README no longer repeats the working version, published versions, semver rule, retrieval and evaluation numbers, tier thresholds or the commit-gate contract; they live in `package.json`, `docs/publishing.md`, this file's header, `acceptance/retrieval/README.md`, `payload/protocol/engine-interface.md` and `payload/docs/README.md`.
- Corrected statements the code no longer supports: CI comments deferring A1, the `private: true` publish guard, query output version 2 in the shipped `AGENTS.md`, D-000002 cited where D-000022 applies, and point-in-time test counts in `CONTRIBUTING.md`. The A5 index lists all 14 walkthroughs.
- Removed two unreferenced exports (`suppressedValues`, `IDENTITY_OPERATION_CODES`), the acceptance report's unreachable `deferred` branch and the unread `defaults` manifest key. `copy-payload` and `migrate` import the kit directory name and store directories from `kit-root.js`; the MCP server imports the interface version.
- Deleted eight unread `subject-editorial-capture.json` copies from `fixtures/canonical` (368 KB; the originals stay in `acceptance/retrieval/development-v2/curation-review/`), six `.gitkeep` files in directories that have content, and 31 design notes under `docs/agents` that nothing referenced. These removals change no engine behavior; the converter change is listed separately below.
- Every folder's `README.md` carries a generated index of its files and subfolders. `node scripts/folder-index.js` writes it from each file's own heading or leading comment; `--check`, `tests/folder-index.test.js` and a CI step fail when an index is stale. Fixture trees, `payload/` (indexed by `cli/kit.manifest.yaml`), hashed evaluation data, `decisions/entries` and `.github` get no README and are described from their parent (`scripts/folder-index.json`); the seeded payload is unchanged.
- Add the `folder-readme` skill (`.claude/skills/folder-readme/SKILL.md`); root `AGENTS.md` and `CONTRIBUTING.md` point to it. 37 scripts and tests gain a one-line header.
- Removed tests that duplicate another test, a CI step or acceptance criterion A1, that cannot fail, or that pin a finished one-time conversion: three files (`citation-migration`, `identity-conversion-pilot`, `identity-conversion-reordered`) and 29 single tests. Main suite 1,354 to 1,320 tests, end-to-end 132 to 125, before the five tests (three main, two end-to-end) the review fixes below add; shipped-code line coverage by tests plus the acceptance harness is unchanged.
- Review fixes: the index generator reports a README whose markers are not one start followed by one end and leaves it unchanged, and percent-encodes link destinations for files and folders (`#`, spaces, parentheses). README describes the tier as an estimate from word matches and the quickstart names `@latest`. The interface guide states that record IDs in a question are looked up exactly, that thresholds apply to the searched records only, and how an ID-only question is tiered.
- `migrate.js` now does what its guide says: it refuses (exit 1, nothing written) a store with a duplicate record ID even when nothing cites it, and when a write fails part-way it puts back every file it had already written, so the 2.x stores are as they were; if a file cannot be put back either, it stops with an error naming each such file. Files are written in place and keep their mode, owner and access rules. The migration guide notes that a dry run's proposal keys are a preview only and that the published rc.1 pilot does not contain the converter.
- Decisions: [single source per fact](decisions/entries/single-source-lean-pass.yaml), [generated folder indexes](decisions/entries/generated-folder-indexes.yaml), [redundant tests](decisions/entries/prune-redundant-tests.yaml).

## [3.0.0-rc.21] - Unreleased

- `ask` orders results by a fitted relevance probability: a small logistic model over signals it already computes (relative score, rank, coverage, title coverage, a distinctive title word, inactive lifecycle). Each searched record reports `relevance`. Coefficients are generated into `payload/engine/lib/rerank-model.js` by `acceptance/retrieval/fit-rerank.js` from the labelled sets in `acceptance/retrieval/rerank/training.json`; the fit is deterministic and never uses held-out cases. On the development gold set, judged on questions left out of the fit, within three rises from 37 to 40 of 48; within eight stays 48 and rank one 28. The gold gate's within-three floor is now 40.
- Knowledge and Decision records accept optional `aliases` (Ontology already did), searched at title weight; `ask` reports `via-alias` when a question word matched only an alias. The reflect skill routes an observed wording miss on a Decision to one alias.
- Decision: [fitted re-rank and aliases](decisions/entries/fitted-rerank-and-aliases.yaml). Tracking: UCS-1612.

## [3.0.0-rc.20] - Unreleased

- Grading correction: a blind diagnosis found the one held-out failure (policy-01, current runtime, repeat 3) was a grader error. The grader saw only file paths, and a converted record keeps its 2.x file name while carrying a new ID. The grader now sees each tool's output (`reader.js` keeps it; `replay.js` rebuilds it for earlier sessions), and all 24 held-out sessions that ran were regraded: both runtimes 12 of 12, no regression, first verdicts kept as `verdictV1`. Diagnosis: `docs/agents/2026-09-25-policy-01-miss-diagnosis.md`.
- Cost analysis (`acceptance/retrieval/agent-evaluation/COST.md`): `ask` uses no model and costs nothing (46–177 ms). An agent session costs about $0.20, about 90% of it the host reading the 37 KB runtime loop across a dozen turns. The single-call path (`one-shot.js`: `ask`, then one model call over the returned records) answered all six pilot tasks correctly for $0.006 with Haiku 4.5 and $0.015 with Sonnet 5.
- The two held-out cases the API refuses could not be replaced: the replacement custodian's own session was stopped by a safety check before it could probe drafts. The four-case set stands.
- Decision: [grader sees evidence](decisions/entries/grader-sees-evidence.yaml). Tracking: UCS-1584.

## [3.0.0-rc.19] - Unreleased

- First agent evaluation with `ask`: six sealed held-out cases, three fresh Sonnet 5 readers per case under the original 2.x runtime and three under the current runtime (36 sessions), identical content, graded blind. On the four cases the reader could run, the original runtime completed or correctly declined 12 of 12 sessions and the current runtime 11 of 12; the one miss was a critical error (fabricated citation) in one policy-01 repeat. For the other two cases the API refused every session in both runtimes under its usage policy; they count as failures and were not retried. Report: `acceptance/retrieval/agent-evaluation/HELDOUT-2026-09-24.md`; per-session rows in `heldout-2026-09-24.json`.
- `acceptance/retrieval/heldout-run.js` runs the comparison (`--first-repeat` numbers later passes after earlier ones). It reads sealed cases from the custody directory and writes traces and grader reasoning only there; it reports verdict codes, critical flags, cost, time and output size.
- README replaces the held-out regression paragraph with this result and keeps the earlier study as a link to commit 2777b9b. Decisions: [agent evaluation readers](decisions/entries/agent-evaluation-readers.yaml), [held-out custody by agents](decisions/entries/heldout-custody-by-agents.yaml). Tracking: UCS-1584, UCS-1585.

## [3.0.0-rc.18] - Unreleased

- Six new held-out cases, one per development-v2 organization (3 answerable, 3 scoped negatives), written by an independent custodian agent and reviewed by a separate agent (3 accepted, 3 revised). They are sealed outside the repository; the [blinded receipt](docs/agents/2026-09-24-heldout-custody-receipt.md) records their hashes. The earlier sealed package was never in the repository and no longer exists.
- `acceptance/retrieval/materialize-corpus.js` builds the eight development-v2 installations as 2.x stores with the original 08066b5 runtime; `materialize.js` now takes one source file per record. `tests/corpus-arms.e2e.test.js` checks both runtimes' copies validate and hold the same records.
- Decision: [held-out custody by agents](decisions/entries/heldout-custody-by-agents.yaml). Tracking: UCS-1581.

## [3.0.0-rc.17] - Unreleased

- Add a test-only agent evaluation harness: `acceptance/retrieval/reader.js` runs one fresh, isolated headless Claude Code reader on one installation and records its tool calls, output bytes, tokens, cost, time and answer; `arms.js` builds the current-runtime copy of a 2.x installation (fresh `init` plus `migrate.js`), so both runtimes hold identical content.
- Add the blind grader `grade.js`: a separate Sonnet 5 session scores a trace as completed, correct-abstention or failed, with four critical flags, against a rubric fixed in the file. `pilot-readers.js` and `pilot-grade.js` run and grade readers on the public pilot tasks.
- Reader model: Sonnet 5, measured on the six pilot tasks (6/6 correct, $1.32) against Haiku 4.5 (5/6, $0.43, one critical error on a scoped refusal). Results in `acceptance/retrieval/agent-evaluation/pilot-model-comparison.json`; method in `acceptance/retrieval/README.md`. Decision: [agent evaluation readers](decisions/entries/agent-evaluation-readers.yaml). Tracking: UCS-1580, UCS-1582.

## [3.0.0-rc.16] - Unreleased

- Remove evidence and design notes for removed features: 17 evaluation reports and the review packet under `acceptance/retrieval`, `docs/pr-delivery`, `docs/change-completeness.md`, 68 `docs/agents` notes for removed code, and the uncalled `acceptance/retrieval/operational-fixtures.js`. Git history keeps them; links a reader still needs point at commit 2777b9b on GitHub. The development-v2 gold data, pilot tasks, materializers, benchmark and trace scorer stay; `acceptance/retrieval/README.md` now indexes them.
- README describes `ask`, the retrieval tier, the answer check and the smaller engine. The held-out regression banner becomes one paragraph: no agent evaluation has run with `ask` yet, and the last one (15/18 to 10/18) and its causes are stated with a link to its report.
- CONTEXT.md: the runtime loop starts with `ask` and the answer check; Subject changes point at the protocol's **Changing Subjects** section.
- The operational-qualification proposal Decision is marked rejected. Decision: [prune removed-feature evidence](decisions/entries/prune-removed-feature-evidence.yaml). Tracking: UCS-1522.

## [3.0.0-rc.15] - Unreleased

- Tests run in three tiers, chosen by file name: `*.unit.test.js` (`npm run test:unit`, 376 tests in about 6 s), `*.test.js` (`npm test` runs these with the unit tier, 1,342 tests in about 12 s) and `*.e2e.test.js` (`npm run test:e2e`, 130 tests in about 3 minutes: real Git hooks, `init` copies and the 2.x converter). CI runs the end-to-end tier as its own job.
- Tests that need Git copy a cached repository: the canonical fixture's, or `scratchRepository` from `tests/helpers/canonical.js` for planted trees. Outside the end-to-end tier, `git init` runs once per process, plus once in the survey-map file and once in the sha256 detection test.
- Tree snapshot tests use Git's default sha1 format, plus one sha256 detection test.
- Remove twelve test helpers with no callers and `lib/captured-source.js`, which only they reached. Only `commit-snapshot.js` and `survey-map.js` spawn Git now; the D-014 guard and the README subprocess test pin exactly those two.
- The staged-attribution fixture disables automatic `gc`, which could pack the object one test deletes. Decision: [test tiers](decisions/entries/test-tiers.yaml). Tracking: UCS-1521.

## [3.0.0-rc.14] - Unreleased

- Add `engine/migrate.js`, a one-shot 2.x to 3.0 converter. It allocates permanent IDs in a new `_identity.yaml`, gives draft and proposed records proposal keys, rewrites every citation, and writes the stores in place as an ordinary diff to review and commit. `--dry-run` prints the old-to-new mapping and writes nothing. Source defects such as a duplicate ID or a citation naming no record refuse the conversion (exit 1) with nothing written.
- Remove `migrate-identity.js`, which only inventoried a commit, and the bundled 08066b5 engine copy it was built around (about 22k lines), with `lib/identity-migration-source.js` and the `engine/policies/` files no code read. The D-014 guard and the swift-store scan lose their exceptions for them.
- `tests/migrate.test.js` converts the six pilot tasks, built as 2.x stores by the original runtime, checks zero validator errors and no surviving old-ID citation, and scores `ask` on them as a second gold set: every bundle within three results, four at rank one.
- `docs/migration-3.md` describes the new conversion path.
- The proposal Decision for finite migration preservation against a historical runtime is marked rejected. Decision: [one-shot converter](decisions/entries/one-shot-2x-converter.yaml). Tracking: UCS-1520.

## [3.0.0-rc.13] - Unreleased

- Remove the in-engine publication pipeline, Subject lifecycle operations and typed assignment/promotion gates: 136 modules no shipped command, API operation or CLI reached. Store changes are ordinary commits checked by the pre-commit gate and reviewed in PRs.
- The loader no longer reads assignment history; an existing `subjects/_assignments/` directory is ignored and can be deleted. The seven `assignment-*` schemas and record kinds are removed.
- The engine spawns only Git now. The D-014 guard in `acceptance/run.js` and the README subprocess test pin exactly the remaining Git launch points.
- The test suite drops from 324 to 110 files and runs in about four minutes instead of over an hour.
- 26 proposal Decisions for the removed machinery are marked rejected. Decision: [removal](decisions/entries/remove-publication-pipeline.yaml). Tracking: UCS-1519.

## [3.0.0-rc.12] - Unreleased

- The Subject registry is an ordinary governed file. The loader no longer replays a recorded event history; `history` and per-Subject `changes` are optional and inert. Subject IDs must still hold matching allocations in `_identity.yaml`, and every structural check stays.
- New loader checks: a record assigned to a retired or suppressed Subject is refused (`retired-subject-assigned`), and a live record on a retired or cancelled ID is refused (`invalid-identity`). Retiring a Subject now reassigns its records in the same change.
- `AGENTS.md` gains **Changing Subjects** (create, rename, move, retire, merge, split as reviewed edits with a Decisions entry); `kb-build` and `knowledge-reflect` follow it.
- Test fixtures keep Git maintenance synchronous, which removes a cleanup race in the reflection fixture.
- Two proposal Decisions about registry event history are marked rejected. Decision: [plain registry edits](decisions/entries/subject-registry-plain-edits.yaml). Tracking: UCS-1518.

## [3.0.0-rc.11] - Unreleased

- Remove intent plans and the governed Subject query surfaces in favor of `ask`: `intent-plan.js`, `query-subjects.js` and `subject-view.js`; the API/MCP operations `subject.tree`, `subject.query`, `subject.route`, `subject.contexts` and `intent.*`; `protocol/intent-retrieval.md`; and the evaluation hosts that drove them. The shared interface now has four read operations.
- The MCP server serves `AGENTS.md` (the runtime loop) as its second documentation resource. `AGENTS.md` keeps the rule to preserve every part of a request and routes Subject constraints through `subject.js lookup` and `ask --where subject=`.
- `resolve` keeps its query mode for vocabulary residue, `--paths` and `--doc`.
- A `subjects/derived/` directory from an earlier version is disposable and no longer generated; delete it.
- Nine proposal Decisions for the removed surfaces are marked rejected. Decision: [removal](decisions/entries/remove-intent-query-path.yaml). Tracking: UCS-1517.

## [3.0.0-rc.10] - Unreleased

- Add the shared test fixture `fixtures/canonical`: the eight development-v2 installations as plain committed files, with a record-to-passage map for the gold judgments. `tests/helpers/canonical.js` gives tests an in-place, copied or once-committed Git view of it.
- Add `tests/invariants.test.js`, pinning the guarantees the engine keeps (ID allocation and uniqueness, ledger rows, proposal keys, Subject registry structure, exit codes, byte-identical output, staged-snapshot commit checks) in about 18 s. Two unenforced guarantees are todo tests for UCS-1518.
- The retrieval gold gate reads the shared fixture and no longer needs pinned Git history.
- Decision: [shared fixture](decisions/entries/shared-canonical-fixture.yaml). Tracking: UCS-1516.

## [3.0.0-rc.9] - Unreleased

- Add `ask.js` and the `record.ask` API/MCP operation: BM25F ranking over record names, Subject labels, descriptions and bodies across Knowledge, Ontology and Decisions, with a retrieval tier (`covered`, `partial`, `none`, `unavailable`). Exact metadata counts (`--count-by`, `--where`, `--under`) and a field card (`--fields`) answer questions about many records without reading them.
- Start the protocol's RESOLVE step with `ask` and add the agent's answer check. `resolve` keeps vocabulary joins, `--paths` and `--doc`.
- The MCP server keeps one retrieval index per root in memory and drops it on any change under the kit root.
- Add the development gold retrieval gate (`tests/ask-gold.test.js`), the retrieval benchmark and a scale fixture generator. On the 48 gold questions every answer bundle falls within eight results, against none for `resolve`.
- Decision: [ranked retrieval](decisions/entries/ranked-retrieval-ask.yaml). Tracking: UCS-1515.

## [3.0.0-rc.8] - Unreleased

- Fetch full history for engine CI so pinned historical retrieval fixtures run with their existing baseline and integrity checks.

- Clarify the planned unreleased rc.8 package, identity/interface changes, reviewed migration requirements and bounded held-out completion regression near the top of the README.

- Retain the completed bounded evaluation, adverse public and held-out outcomes, sanitized approved reports and exact cross-stack ownership ledger.
- Review scope, Decisions and validation: [PR 7](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-07.md).

## [3.0.0-rc.7] - Unreleased

- Expose eleven shared read operations through the local API, request-file CLI and stdio MCP with installed capability and dependency checks.
- Review scope, Decisions and validation: [PR 6](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-06.md).

## [3.0.0-rc.6] - Unreleased

- Preserve prior finding outcomes when reopening and document governed reflection, durable review and source/evidence conduct.
- Review scope, Decisions and validation: [PR 5](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-05.md).

## [3.0.0-rc.5] - Unreleased

- Make historical-runtime test directories portable and keep split-publication fault fixtures in loose Git storage; verify that source deletion takes effect before refusal checks.

- Isolated migration and complete-runtime cutover, fixed retained validation workers, fresh review and bounded candidate-reference publication.
- Review scope, Decisions and validation: [PR 4](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-04.md).

## [3.0.0-rc.4] - Unreleased

- CI harness correction: retain exact admission counters while accounting explicitly for the host checkout path length.

- Exact assignment and lifecycle domain checks, typed promotion planning, merge, split, retirement, creation, metadata and reconsideration proofs.
- Review scope, Decisions and validation: [PR 3](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-03.md).

## [3.0.0-rc.3] - Unreleased

- CI harness correction: Send the large output-budget probe through stdin to preserve its full payload across Linux argument-size limits.

- Captured Subject queries, strong Kleene unknowns, bounded intent execution, lookup, generated trees and context/route views.
- Review scope, Decisions and validation: [PR 2](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-02.md).

## [3.0.0-rc.2] - Unreleased

- CI harness correction: Bound temporary Git fixture cleanup retries and keep automatic maintenance synchronous within each disposable repository; persistent teardown errors and all snapshot assertions remain visible.

- Permanent typed identities, allocation ledger, optional Subject authority and assignment history; canonical schemas, seed templates and fixture conversion. Existing-store migration is unavailable at this intermediate stage.
- Review scope, Decisions and validation: [PR 1](https://github.com/doterodesign/unknown-knowledge/blob/2777b9b/docs/pr-delivery/pr-01.md).

### Original integrated implementation notes (historical pending rc.2)



### Changed

- Consolidate implementation and evaluation evidence, including observed critical-
  category coverage, adverse completion/friction results and explicitly unavailable
  metrics; preserve frozen failures and the limits of operational qualification.
- Clarify canonical Subject strings in query predicates versus qualified intent
  binding objects, explain provenance for explicitly authored defaults, and
  keep correction proposals separate from tasks stopped by validation errors.
- Record completed public evaluation, adverse agent answer-quality results and
  explicit internal-handoff authorization; keep final acceptance pending.
- Bind final held-out preparation to a fixed runtime and unchanged scope; record
  causal triage and incomplete critical-event judgments without inferring a pass.
- Clarify candidate critical-error qualification while retaining baseline and
  historical violations and requiring independent adjudication of uncertain cases.
- Complete critical-event adjudication of the retained public campaign, preserving
  noncritical errors and adverse quality results alongside the bounded zero-critical result.
- Release the independently prepared held-out comparison and accept the narrow
  corrected-condition repair target while retaining historical failed outcomes.
- Reconcile delivered strict-versus-possible results and update acceptance coverage,
  preserving unknown witness status for host-withheld native outputs.
- Record the reviewed evaluation-operator handoff and six bounded native-output
  recovery calls, preserving reader privacy boundaries and historical outcomes.
- Complete byte-exact recovery and independent witness review of the six withheld
  outputs, establishing all 123 public strict-result witnesses without regrading trials.
- Record all 36 held-out observed results, including lower current task completion,
  and release five bounded output reconstructions while preserving original outcomes.
- Complete the five reconstructions and independent missing-witness review,
  establishing 59/59 held-out strict-result witnesses without changing reader scores.
- Record final-runtime timing and memory results, including the near-byte public
  query refusal and partial-context limits, without discarding instrumentation failures.
- Release the reviewed prospective agent-evaluation continuation with separate
  instruction versions and unchanged tasks, sources, limits and scoring.
- Correct historical repair-result interpretation using the complete resolver
  response, retaining actual failures and distinguishing machine probes from
  prospective source-separation questions. Adjudicate retained negative evidence
  without adding an unnecessary historical reader matrix.
- Bind existing corrected-protocol reader evidence to its narrow navigation
  requirement and retain historical failures. Complete another bounded manual
  source-accounting review and distinguish host refusals from engine stop rules.
- Correct a test-host budget instruction gap for the remaining unrun readers
  with a reviewed policy-file instruction; retain earlier attempts and version
  strata without changing host limits or product behavior.
- Bind existing reflection pending-handoff and same-day conduct evidence to the
  acceptance mapping, keeping the unverified positive archival boundary explicit.
- Record the independently reviewed archival boundary test and its sequential
  execution gates, preserving synthetic-input and pending-work limitations.
- Accept the executed archival threshold and history-preservation check, with
  independent evidence review and no runtime changes; narrow stale pending-work
  summaries to the remaining governed repair and retrieval evaluation gates.
- Record independently verified observed-exposure counts for a truncated public
  trial, preserving omitted-content uncertainty and the original trial verdicts.
- Record the completed 60-case matched corpus-growth evaluation and preserve
  its separate source review, original failures and limits on quality claims.
- Map the final deterministic requirements to named assertions and distinguish
  remaining behavioral evaluation from implemented lifecycle and interface work.
- Verify that Subject eligibility reaches a record beyond the registered
  lexical top-ten evaluation window without relying on lexical candidate ranking.
- Preserve the failed initial agent-evaluation checkpoint and distinguish host
  usage, delivery accounting and factual adequacy before any revised continuation.
- Align regression expectations with the implemented optional typed replay,
  eighteen engine surfaces, exact installation inventory and MCP dependencies.
- Permit a reviewed equivalent Subject merge to extend a preserved redirect
  from A→B to A→B→C, retaining original meanings, history, ledger and assignment
  evidence. Native governance verifies both chains before publication.
- Separate synthetic corpus-growth construction from lifecycle publication in
  retrieval evaluation. Preserve original fixture bytes and container rows,
  allocate additions natively, and judge source relevance before search runs.
- Support reviewed Subject proposal suppression through a fixed registry-only
  publication profile. Preserve refused meanings and reasons, canonical subjects,
  assignments and query memberships; retain distinct policy binding and fresh
  source/authorizer checks through shared metadata publication mechanics.
- Support reviewed fresh Subject activation and unrefused proposal promotion
  through a fixed internal publication profile. Broader meanings receive fresh
  IDs while original subjects, records and assignments remain unchanged; shared
  source, capture and publication checks preserve reconsideration behavior.
- Support reviewed Subject rename, clarification, reparenting and related-link
  publication through one internal profile, preserving IDs and assignments and
  retaining native query effects, ambiguity and unavailable evidence.
- Reconcile Subject lifecycle scope with r3: proposal refusal/reversal and fresh
  union creation are required; active-canonical suppression/restoration was
  an unsupported team expansion, now explicitly superseded in the Decision.
- Support equivalent Subject merge with proven zero direct source uses through
  existing review/publication, preserving registry-only changes and genuine
  query impacts without fabricating an assignment event.
- Extend finite migration with an exact seeded-installation profile for reviewed
  runtime, rules, suppressions, wrappers and consumers. Observe supported local
  activation separately from candidate publication; preserve custom/unknown
  consumer refusals and original seed provenance.
- Extend reviewed existing-record subject assignments to mixed K/O/D selections,
  with original-input policy binding, retained material and fixed all-store
  replay checks before fresh review and candidate publication.
- Share full Subject assignment outcomes once per query in explicit output
  version 2, preserving record evidence and validation under unchanged limits.
  Advertise output versions per API operation and update strict consumers.
- Expose the existing read-only Subject tree preview through the shared API,
  request CLI and MCP, retaining native incomplete results and output limits.
- Carry retained Subject material through K/O/D promotion, final review and
  candidate publication. Preserve native unknown/empty assignments without a
  registry, refuse unsupported nonempty evidence, and account for actual reads.
- Clarify canonical-cutover recovery: discard unpublished candidates, preserve
  allocated IDs during post-publication repair, and isolate prior-format readers.
- Extend finite migration publication to healthy optional-store and Decisions-only
  sources. Bind actual presence and authored counts through fresh review and
  publication, preserve absence, and compare empty views without creating stores.
- Update the exact fixed-worker acceptance allowlists for the implemented
  reconsideration workers, preserving restrictions on executable selection.
- Correct current resolver comments to use Knowledge `K-NNNNNN` and Ontology
  `O-NNNNNN` examples; preserve historical migration fixtures.
- Clear assignment-gate success when snapshot cleanup fails after completed
  checks, retaining the source diagnostic and completed check evidence in both
  staged and prepared modes.
- Clarify that contract-first onboarding also precedes recursive discovery
  through installed kit, engine and dependency directories. Preserve top-level
  instruction/configuration discovery and existing source-navigation rules.
- Require a version increment, matching lockfile, decision traceability and
  affected documentation/agent-instruction updates for every PR, including
  docs-only work. Add a PR version CI check and review checklist.

### Added

- Record the 60-call varied retrieval baseline: 39 passing checks and 21 retained
  unavailable-store refusals caused by incorrect successful-query expectations.
  A separate store-selection correction passes 21/21; original results remain
  unchanged and the other 39 passing receipts are reused with provenance.
- Document the missing unused held-out pool and agreed six-case source-first
  curation and independent acceptance after focused corrections, preserving
  independent custody and historical exposure disclosures.
- Record four native-v2 retrieval checks delivering complete requested K/O/D
  pages and source-verified explanations under unchanged limits; preserve
  page truncation, historical failures and unqualified broader acceptance.
- Record prospective retrieval-quality targets, paired denominators and hard
  correctness gates before final trials, preserving historical failures and limits.

- Record the results-mode qualification: five independently verified Decision
  witnesses per query, with explicit Knowledge/Ontology withholding under the
  original explanation allowance. Preserve incomplete cross-store coverage.

- Carry reconsideration material through equivalent merge and split, including
  fixed wire workers, original-input/report binding and fresh review/publication.
  Preserve native split allocation and zero/positive/all-empty mappings; charge
  extra continued merge captures and refuse null impact reports normally.

- Record four complete private-file count queries at the original corpus and
  operation limits, including exact expected counts, API/CLI parity, custody
  receipts and retained missing-rules warnings. Preserve the frozen evaluator's
  false result and all prior refusals; make no broader capacity or timing claim.

- Carry retained reconsideration material through retirement admission, actual
  source/model checks, use inventory, assignment withdrawals and prepared/final
  review/publication. Share the existing governance allowance and bind the
  continued report version to the original input; keep standalone material
  inventory and later lifecycle continuation explicitly separate.

- Add a versioned read-only API with subject lookup/query and intent-plan
  validation, inspection and execution; expose the same operations through a
  bounded request-file CLI and the official SDK's local MCP stdio transport.
  Preserve native partial reports, evidence obligations and existing CLI output.
  Seed the interface guide; keep MCP dependencies outside the seeded engine.
  Lifecycle/publication bindings and full operational qualification remain open.
- Bind existing intersection-route and context-count operations to that shared
  API/CLI/MCP interface, preserving native coverage and counts. Expose the two
  shipped usage guides as fixed, bounded MCP documentation resources.
- Expose the existing Ontology/Knowledge preflight through the same API/CLI/MCP
  interface. Preserve native findings, unknown/refused distinctions, injected
  dates and next actions; keep logging disabled and specialized CLI exits intact.

- Implement the reconsideration publication contract: one bounded wire
  admission, actual prepared/final workers, two eventless authority artifacts,
  four independent review captures and fresh proof before unchanged ref CAS.
  Preserve diagnostic-only failed owners and reject cleanup/source/receipt drift.
  This adds internal publication support, not a public mutation operation.
- Carry ordinary assignment assessment/material evidence through staged and
  prepared gates, fixed wire workers, retained report validation and fresh
  review/publication. Use one governance allowance and one owned capture decode;
  preserve omitted-input behavior and the Knowledge-only retained profile.
  Refresh usage on all owner exits and preserve unexpected own metadata fields
  for rejection. Verify actual sources again before the existing candidate-ref
  transaction; report shape and plausible counters alone do not prove execution.
- Add the fixed prepared reconsideration gate with fresh operation-bound contexts,
  mandatory reach/tree/replay evidence, unchanged original query availability and
  explicit fresh-before refusal. Preserve attempted-query and partial-result
  evidence on resource failure, count additional native qualification separately,
  and require successful cleanup. This internal gate adds no retained publication
  profile or public CLI/MCP operation.
- Share fixed owned-capture admission between reconsideration and the ordinary
  assignment continuation prerequisite, preserving existing raw-input behavior
  and counters. Add a single-decode canonical wire path with a linear text check
  that handles large admitted captures without native regular-expression stack
  exhaustion. The complete ordinary continuation is recorded above.
- Record the agreed ordinary assignment evidence-continuation contract and
  reconsideration impact/replay composition choices, including explicit resource
  accounting and retained-publication boundaries. Their scoped implementation
  evidence is recorded in the agent guides; no new public operation is advertised.
- Add the fixed actual-Git reconsideration owner: verify exact original evidence,
  supplied-capture provenance, source-less current correspondence and complete
  preservation of stored record assignments. Reserve owned capture copies under
  one allowance, preserve warning-only outcomes and unresolved undeclared occupied
  IDs, and refuse missing declared payloads. Require exact registry/identity-only
  changes and successful cleanup. Impact/replay composition, retained workers and
  publication remain separate; this adds no public CLI or MCP operation.
- Carry retained reconsideration material through query context/file APIs and
  query/intent/view CLIs with `--material-captures`. Route/context views also
  accept original assessment captures. Add strict material-only transport and
  raw-input admission while preserving one-attempt context lifetime, per-record
  eligibility and shared capture accounting. Update installed agent protocols;
  tree mode remains evidence-independent. Assignment/lifecycle publication
  integration and supported MCP delivery remain separate work.
- Add a fixed suppressed-proposal reconsideration history/model validator with
  separate version-1 assessments and captured record/source material. Preserve
  the exact prior refusal, require a distinct effective Decision and verify one
  native fresh allocation. Check parent eligibility at activation time, reject
  unrelated material and share the cumulative operation allowance. Ordinary
  promotion remains separate. Normal-consumer evidence integration and actual-Git
  review/publication remain pending; file integrity does not prove relevance.
- Add a fixed single-Subject allocation comparator using the native planner and
  exact whole-ledger equality. Admit both ledger populations before planning and
  share private comparison mechanics with the existing split entrypoint while
  preserving its two-successor minimum and accounting. Record the separate
  suppressed-proposal reconsideration design; this primitive does not complete
  reconsideration, governance or publication.
- Add fixed internal split review and candidate-ref publication: independently
  capture actual before/candidate registry and identity, verify native allocation
  once under one fresh review allowance, and retain the complete Decision tuple
  on positive and eventless branches. Require fresh owner equality at review and
  publication, preserving source-less Decision evidence and the existing atomic
  ref transaction. This does not add a public CLI or MCP operation.
- Add fixed prepared and fresh-final split workers, explicit runtime registration
  and bounded owned artifact retention. Keep failed-owner diagnostics separate
  from successful captures; require exact fresh report/capture agreement and
  independent runtime capability. Split cleanup failure refuses acknowledgement.
  Review recording and candidate-ref publication use the separate fixed profile.
- Add fixed split report/wire transport and bounded raw candidate registry,
  identity and event capture. Preserve original evidence and legacy decoder/read
  boundaries; candidate identity capacity is independent of original wire size.
  Capture the separate actual-Git review and fresh-publication obligations in a
  proposed Decision. Workers and publication use separate fixed profiles.
- Compose the internal prepared Subject split gate: exact positive K/O/D
  assignment preservation, eventless registry/identity proof and mandatory
  reach, tree and fixed replay checks. Preserve actual refusal results and
  cumulative assignment governance usage. Retained split publication uses its
  separate fixed profile.
- Add block-YAML split fixtures that retain original commit/capture bindings and
  exercise exact Knowledge and grouped Ontology/Decision preservation spans.
- Add Subject split foundations: validate historical activation/split pairs and
  their assessment dependency, and check exact fresh Subject-only allocation
  under bounded admission. Compose actual before/candidate models with an unchanged
  authorizing Decision, original assessment evidence and one shared allowance.
  Refuse malformed input and native capture-depth failures through the fixed split
  path. Admit closed, digest-bound split requests with explicit ordered per-record
  choices and successor parents, plus a separate nonempty assignment-event schema.
  Add fixed split-row eligibility on the same authentic operation allowance,
  including an ownership check for empty withdrawals without copying history.
  Verify actual Git mapping/retention scope, source-bearing historical evidence,
  original assessment provenance and separately charged file correspondence reads.
  Preserve ordinary transition refusal; retained split publication uses its
  separate fixed profile.
- Validate prepared plain Subject retirement through actual K/O/D use discovery,
  exact nonempty withdrawal history or a registry-only zero-use proof. Preserve
  historical owners and parent/inherited relationships, require bounded reach,
  tree and historical/refusal replay assessments, and retain unknown coverage.
  Add a closed retirement event schema and a separate retained publication
  profile. Bind event-independent Decision authority, preserve explicit zero-use
  evidence, recapture the exact owner/runtime and source files, and reuse the
  reviewed candidate-ref transaction. Test actual SHA1/SHA256 Git fixtures.
  No public CLI/MCP or installed agent workflow is added.
- Add classified Decision promotion through the existing Decision planner and
  typed governance/history/impact path. Explicit v3 policies admit homogeneous
  K/O/D; owner report v2 marks selected Decision preflight inapplicable while
  requiring all other checks. Preserve exact reasoning and unchanged authorizers,
  existing history and raw unknown coverage; retain the original Decision profile.
- Extend typed promotion to homogeneous Knowledge batches under explicit v2
  domain/publication policies. Verify actual leaf stage and selected citation/date
  evidence, preserve original evidence bytes and prior assignment history, and
  support Knowledge installations without Ontology. Retain Ontology behavior and
  the separate Decisions-only profile. The subsequent v3 policy above adds typed D.
- Validate Ontology proposal promotion through a distinct read-only typed gate:
  exact committed changes, fresh canonical assignment history, trusted selected
  preflight, unchanged registry and retained retrieval/tree evidence. Preserve
  the original Decisions-only gate; subsequent v3 support is described above.
- Retain and publish reviewed Ontology promotion candidates through a distinct
  typed operation and explicit O-only policy. Bind the original owner input,
  report, raw creation event and capture limit; rerun subject impacts and exact
  runtime checks before the shared atomic candidate-ref transaction. The subsequent
  v2 and v3 policies above add Knowledge and classified Decisions explicitly.
- Reuse verified current-query Subject eligibility within the same immutable
  governance capture and authentic operation allowance. Preserve fresh record,
  assignment and model binding checks; charge actual lookup and miss work and
  keep other policies, unavailable evidence and failed operations uncached.
- Compose bounded file-based Subject queries in one private load-through-query
  operation, omitting only duplicate corpus admission while retaining all other
  validation and limits. Keep full re-admission for exposed in-memory contexts;
  existing CLI flags and result contracts remain unchanged.
- Plan exact Knowledge and Ontology proposal promotion through fixed store
  lifecycle policies and the shared permanent-ID allocator. Preserve source
  evidence and unrelated bytes; typed validation and publication remain separate
  gates, and the existing Decisions-only publication profile is unchanged.
- Require actual historical/current validation of retained Phoenix and finding,
  gap and miss documents before migration publication. Preserve operational
  references and edition accounting through the version-3 publication policy;
  keep the finite source-profile and activated-consumer limits explicit.
- Admit initial Subject corpus metadata within the synchronous loader's private
  lifetime, avoiding a second traversal of already validated record/body data.
  Retain actual body/count limits, unfamiliar-wrapper fallback, and full public
  re-admission after return; document the changed work accounting.
- Publish reviewed Decisions-only promotion candidates through the unchanged
  domain gate, retained raw creation-event evidence, fresh validation and one
  atomic candidate-ref transaction. This profile excludes K/O promotion and
  classified records; broader authoring remains separate work.
- Publish reviewed equivalent-merge candidates only after fresh owner checks,
  exact registry/event recapture and runtime-capability verification, followed
  by one atomic candidate-ref transaction. Preserve qualified unknown coverage.
- Guard complete identity-resolution results in one traversal with strict
  authored descendants, retaining detached copies and per-event evidence checks.
  Document changed logical accounting and first-failure order.
- Validate equivalent Subject merges for effective canonical Ontology and
  Decision records through the shared typed assignment pipeline, including
  grouped-file preservation and actual before/after retrieval comparisons.
- Prove finite historical/current retrieval and generated-view preservation
  before reviewed migration candidate publication by atomic ref comparison.
  This first profile supports pre-Subject installations; unsupported formats
  and incomplete evidence refuse publication.
- Validate Decisions-only proposal promotion against exact committed changes
  and canonical creation history, separately from final publication.
- Capture implementation decisions and ownership/evidence boundaries for
  identity, assignment, query, runtime validation, governance, evaluation and
  interface-planning behavior; reconcile glossary and migration guidance with
  permanent K/O/D identity and no required legacy lookup compatibility.
- Reuse private authorizer resolution within each governance call while
  retaining per-event evidence checks and mutable model binding checks.
- Share an optional captured-operation allowance across intent-plan validation
  and execution, including input reads, capture admission and bounded output,
  while preserving existing plan reservations and domain results.
- Opt into one shared input, validation and output allowance for Subject route
  and context-count commands, with bounded host-failure receipts and preserved
  domain limits. Structural tree generation retains its independent limits.
- Inspect intent bindings through an explicit installed CLI mode, preserving
  homonyms, stale lookup contexts and unavailable evidence without granting
  query eligibility or source approval.
- Guide intent-based discovery through declared plans, existing record gates
  and source review for each requirement, with separate ambiguity, recovery
  and evidence limits.
- Execute declared intent-plan queries with separate whole-plan validation and
  execution reservations, preserving alternative/recovery results and captured
  input checks. Incomplete execution stops later branches; source review remains
  a separate requirement.
- Run fixed trusted checks on prepared commits with captured runtime bytes,
  actual command results, and immutable detached evidence bundles. Operation
  coverage remains explicit; the runner does not publish refs or approve changes.
- Reopen retained validation bundles with bounded integrity and durability checks,
  preserving actual failed, incomplete, and null evidence without implying approval.
- Validate transient intent plans with `intent-plan.js`; inspect captured
  subject and record bindings with explicit ambiguity and stale-context results.
  These checks do not establish complete intent, approval, or executable queries.
- Inventory a pinned pre-cutover Git commit with `migrate-identity.js`, preserving
  exact typed source locations and reporting unresolved references without
  changing the checkout, index, or store records.
- Add shared canonical identity, subject lookup, Boolean matching, assignment
  history, and structural tree modules for the coordinated identity cutover.
  Canonical records and unpublished proposals have separate typed interfaces.
- Add independently reviewed development retrieval cases and disposable fixtures
  using the pinned original runtime, with explicit evaluation budget accounting.
- Check captured subject governance against the exact identity ledger and retained
  Decision evidence, with separate inspection, query and new-assignment policies.
  Subject lifecycle publication remains a separate governed operation.
- Prepare migration candidates with reviewed original-byte ID/reference edits;
  candidates still require target-runtime and whole-installation validation.
- Execute captured subject queries and intersection routes through one governed
  evaluator, with explicit incomplete results and shared result/count semantics.
  Inspect before/after direct and inherited subject impacts for lifecycle review.
- Read the optional `subjects/registry.yaml` authority using its schema and shared
  identity/history checks. Structural metadata does not establish approval.
- Count suggested subject contexts through the same governed query evaluator,
  with separate candidate-enumeration and per-query limits and explicit partial
  coverage. Counts describe recorded classification, not factual support.
- Validate exact query provenance in intent plans and optionally reserve aggregate
  branch allowances before query validation. Unobserved work remains explicit;
  these checks do not execute the plan or establish faithful intent interpretation.
- Retain independently reviewed development source and metadata artifacts, and
  bound delivery through the pinned-runtime trial host. Executable fixture
  approval and completed retrieval trials remain separate acceptance gates.
- Look up declared subjects with `subject.js`, execute governed queries with
  `query-subjects.js`, and inspect disposable trees, intersection routes and
  context counts with `subject-view.js`. Intent query validation requires an
  explicit whole-plan admission policy and does not execute the plan.
- Compare supplied routes and regenerated tree artifacts across actual bound
  captures, retaining incomplete coverage and unavailable deltas explicitly.
- Read retained assignment history and corroborate loaded records against its
  terminal state. Event metadata binds before inputs and candidate record bytes;
  scope, captured evidence, review and publication require separate checks.

### Changed

- **Breaking record format:** canonical Knowledge, Ontology and Decision records
  use permanent six-digit K/O/D IDs with an installation allocation ledger.
  Unpublished proposals use qualified UUID keys. The active reader, writers,
  repository records and fixtures use the new format together; normal lookup
  has no legacy-ID aliases or compatibility mode. Offline migration preparation
  remains separate from a complete validated publication.
- Classification-only Knowledge proposals retain identity, lifecycle, source
  dates and body while appending reviewed revision notes and assignment history.
  New content and source changes retain their ordinary review and promotion gates.
- Reflect persists reviewed proposals, gate evidence and resumable work accounting.
  Audit reads the canonical heartbeat and distinguishes completed reviews from
  pending repairs; incomplete history cannot establish authoritative aging totals.

### Fixed

- Reconcile older reconsideration model/core/consumer guides with the delivered
  impact gate and ordinary assignment continuation. Preserve historical receipts
  and distinguish remaining lifecycle and reconsideration publication work.
- Reopening a finding, extractor miss, or skill gap preserves its previous
  rejection reason or verification date in optional `prior-outcomes` history
  (UCS-1242). Current resolution fields are still cleared. Use the updated
  helper and schemas together; older strict validators reject the new field.


## [3.0.0-rc.1] - 2026-09-12

### Release preparation

- Publish numbered candidates to npm `next` and stable versions to `latest`,
  only after the tag and package version agree. Publishing uses GitHub OIDC
  without the bootstrap token.
- Document migration of seeded kits and older custom stores without overwriting
  authored records or promoting unreviewed evidence.
- Support an explicit `.unknown-knowledge.json` layout selection when application
  data occupies a root-level store name; retain repository-relative source paths
  and staged selection during commit checks.

### Changed

- Runtime source gathering explicitly follows cited URLs with host tools and
  attributes answers/actions to organizational records, external evidence,
  general explanation or inference, while preserving inaccessible evidence and
  undocumented facts as gaps (UCS-1221). Existing trust gates remain unchanged.

- **Breaking CLI contract (MAJOR, D-021):** preflight `next-action` values
  are stable machine codes in JSON and human output; client-editable protocol
  rows own conduct wording (UCS-954). Shared time reasons retain facts without
  instructions. Numeric exits and verdict computation are unchanged; exit 2
  still stops the task, including unknown results. See
  [migration guidance](docs/agents/ucs-954-action-code-migration.md).

- Preflight is a thin CLI adapter over library orchestration (UCS-953), with
  direct tests for Verdict rules and CLI regression tests for runtime crashes
  and partial finding-append failures. Output and exit codes are unchanged.

### Added

- `engine/reverse-staged.js` provides snapshot-aware staged attribution for the
  opt-in reverse hook, with explicit candidate/before origins (UCS-1230).

- Resolver leaf results expose direct incoming `superseded-by` navigation,
  derived from authored `relates.supersedes`, with target scope and lifecycle
  metadata across query, path and document output (UCS-1226).

- Repeatable resolver `--path` input preserves complete filenames, including
  commas and whitespace, with safe argv-array invocation guidance (UCS-1229).
  Legacy comma-separated `--paths` remains compatible; mixing the two forms
  fails with exit 2. This is an additive MINOR CLI surface change under D-021.
- Importable Verdict computation in `engine/lib/verdicts.js` (UCS-947),
  including store-wide degradation and leaf/time verdicts. Preflight uses
  the library with unchanged output, exit codes, and logging behavior.
- `engine/commit-check.js` runs both whole-store validators with named
  diagnostics and failure-dominant exit codes (UCS-1227).

### Fixed

- Preflight keeps legacy leaves with missing review stage loadable but reports
  them as unknown (`review-stage`, exit 2). Client conduct distinguishes missing
  stage, pre-promotion, freshness prerequisites and store failure, preserves
  structural precedence, and never permits source gathering through exit 2
  (UCS-1220). Static age exemption establishes neither promotion nor source
  freshness. See [compatibility and verification](docs/agents/ucs-1220-conduct.md).

- Installed reverse lookup now attributes deletions and both paths of detected
  renames/copies from isolated candidate and before snapshots. Pointer repairs
  preserve historical governance, complete filenames survive Git-to-resolver
  transport, and failed reads refuse attribution (UCS-1230).

- Reflect diagnoses recurring terminology, relationship and source-pointer gaps
  before proposing a minimal governed repair, routes all leaf revisions through
  kb-build, and verifies derived discovery plus before/after retrieval (UCS-1224).

- Leaf supersession cycles now produce `ref-cycle` findings for each cycle
  member, so target preflight quarantines circular replacement claims.
- Commit validation reads one isolated Git index snapshot, preserving local
  staging and working files. Unstaged repairs and untracked evidence cannot
  conceal candidate defects; preparation and cleanup failures block (UCS-1228).

- Installed pre-commit hooks now refuse source-value drift as well as
  structural findings. Real Git integration tests cover paired updates,
  findings and check failures (UCS-1227).
- Generated agent wrappers now point to the canonical navigation contract as
  the first action before recursive product-source discovery (UCS-1222).
  Client-authored instructions keep the existing append/non-clobber behavior;
  existing seeds remain client-owned and are not automatically updated.
- Runtime preflight now explicitly selects every relied-upon concept and
  knowledge leaf with the current date, including leaf-only requests and
  targets discovered during gathering. Store health, review eligibility,
  freshness, and source verification remain distinct (UCS-1219).
- Catalog recovery guidance (UCS-1223): document per-store navigation and
  seeded-client versus kit-repository roots; preflight zero-hit queries,
  recover catalog wording before survey-scoped fallback, and distinguish
  retrieval struggles, in-scope misses and excluded topics.
- Clarify the cited, human-reviewed path from an organizational evidence gap
  through capture and kb-build to fresh-session retrieval (UCS-1225).

## [2.1.0] - 2026-09-09

### Added

- npm release preparation (UCS-955): remove the private publish guard and
  use an OIDC-capable npm CLI in the provenance-enabled publish workflow.

### Security

- Raise the `js-yaml` dependency floor to 5.4.1 and refresh the lockfile,
  excluding versions affected by GHSA-pm4m-ph32-ghv5 (exponential parsing
  time in nested flow collections).

### Changed

- Acceptance fixture world: design-studio domain, new fixture vintage. The
  acceptance and test fixtures (both app fixtures, the plant stores, the
  resolver/derived/phoenix/validator scenario stores, the payload extractor
  and adapter samples, and the A5 walkthroughs) now model a product-design
  studio — a design-tool web app and its iOS companion, over domains like
  `design-system/components`, `design-system/tokens`, `brand/identity`,
  `engineering/frontend`. Every fixture keeps its semantic role: the planted
  detection cases keep their exact codes and paths, the phoenix split keeps
  its leaf-granular one-goes-the-other-way story, and call numbers are
  regenerated from the new domain segments rather than hand-edited. Per D-021
  this is a new fixture vintage; engine behavior and the init payload contract
  are unchanged.

### Removed

- Root-level prototype and planning artifacts (`PRD.html`,
  `ORCHESTRATION.md`, and the reference-prototype HTML pages). None were
  part of the init payload (D-007) or wired to the engine; runtime behavior
  and the init payload are unchanged. Doc, test, and comment references to
  the removed files were updated in place;
  historical records (`decisions/`, `docs/agents/`, `logs/`) keep their
  original citations.

## [2.0.0] - 2026-08-16

The faceted knowledge store (GitHub #49), landed as one atomic release: the
`faceted-store-v2` integration branch collected every ticket in the arc, and
`main` moved from 1.0.0 to 2.0.0 in a single commit-graph event. The arc, in
one paragraph: **identity inverts** — the accession id (`L-NNNNNN`) is the
leaf's only identity and the only legal citation target, with notation demoted
to an optional legacy display field; **frontmatter v2** classifies every leaf
by governed facets whose vocabularies live in **warrant-governed registries**
(a value must be minted before it can be written, and minted only on literary
warrant); **one deterministic resolution pipeline** answers queries, repo
paths, and whole documents alike — decomposition with scored leaves, scope
exclusion, near-misses and residue; format adapters to one IR; the document
coverage map; typed edges with one-hop expansion and reverse lookup; the time
facet's trusted/stale verdicts; **governance becomes mechanism** — phoenix
events apply edition bumps by leaf-granular mapping, trust graduation narrows
moderation by category table, residue clusters feed reflect's corroborated
minting conduct, and seeded hooks make validation blocking; and the
**derived layer** (browse trees, synthesized call numbers, resolution index)
is regenerable and disposable by construction. This is a MAJOR release per
D-021 because the arc is a store schema-version-class break: the v2 leaf
contract retires `description`, requires the governed facet block, and
accepts accession ids as the only citation spelling — already-seeded repos
keep v1 (seeded-once-then-owned, D-001); the migration story is this kit repo
and future seeds.

### Added

- Seeded git hooks that enforce the protocol mechanically (UCS-1157):
  `hooks/pre-commit` runs blocking validation before a commit exists, and
  `hooks/reverse-lookup` runs the `--paths` reverse lookup over the staged
  diff — the AGENTS.md ACT step, performed without being remembered. Both are
  thin wrappers: each invokes exactly one engine command and exits with its
  code **unchanged**, with no bypass variable to read, because a hook with an
  off switch enforces nothing. They are explicitly **not a test seam** — the
  tested surface is the wrapped command, and the wiring is reviewed the way
  the per-IDE wrappers are (`tests/hooks.test.js` pins thinness, exit-code
  propagation, the absence of a bypass, and that no command whose output a
  hook depends on has its exit status swallowed by a pipeline; it
  deliberately tests no hook behavior, because there is none to test). The
  one code a hook authors itself is `exit 2`, for the one thing the engine
  cannot report: its own input never being read — a failed `git diff` is not
  an empty diff, and must never read as one. They **seed but do not install**:
  `init` never writes `.git/`, so the kit ships the gate and the client hangs
  it — the same boundary CI wiring keeps (D-006). Wire them with
  **event-named** symlinks (`pre-commit`, and `prepare-commit-msg` for the
  reverse lookup): git runs a hook only if its filename names an event git
  fires, which bites hardest under `core.hooksPath` pointed at the seeded
  directory, where a non-event-named file looks wired and never runs.

### Changed

- `/kb-build` rewritten as **thin orchestration** over engine commands
  (UCS-1157). Every mechanical step now names the command that performs it —
  `resolve.js` for coverage, `log-entry.js` for gap parking, the registries
  for facet fill, `validate.js` for the gate — and the agent's discretion is
  confined to three declared **judgment fills**: prose bodies, candidate
  confirmation, and mint proposals carrying literary warrant. Protocol
  compliance becomes a property of the mechanism rather than of agent
  obedience.
  The step list changes from CLASSIFY → CITE → DRAFT → INDEX → VALIDATE to
  **CLASSIFY → CITE → FACET → DRAFT → VALIDATE**: facet fill from the
  registries is promoted to its own step (it is where the `unregistered-value`
  gate bites), and the catalog row folds into DRAFT (the validator's `orphan`
  and `index-drift` checks verify it, so it was never a step an agent
  performed by eye). Entries enter at `draft` stage explicitly.
  All remaining notation-lifecycle prose is **gone** — mint-the-next-free-
  notation, move-is-a-new-leaf-plus-redirect, per-revision edition bumps, and
  the `notation` field walkthrough. `tests/kb-build.test.js` asserts their
  ABSENCE, because a dead instruction that survives a migration is worse than
  one never written: agents obey it.
- `acceptance/A5-kb-build-walkthrough.md` mirrors the rewritten skill
  step-for-step, with a new section watching both hooks propagate their engine
  exit codes. Every documented output was re-captured by running the commands.
- `CONTEXT.md` records the lineage framing — *a faceted classification with
  warrant-governed vocabularies, in the DDC editorial tradition* — and gains
  glossary terms for **Accession ID**, **Facet**, **Registry**, **Phoenix
  event**, **Coverage map**, and **Hooks**.

- Acceptance fixture v2 — the five planted cases with an expected-finding table
  (UCS-1159): the frontmatter-v2 counterpart to the ontology-side drift the
  fixtures already carried. `fixtures/ts-app` gains a second v2 leaf
  (`L-000200`, Time facet plus a resolving typed edge) and hosts three
  value-level plants: a stale volatile leaf (preflight `stale` at exit 1, always
  under an injected `--today`), a jurisdiction mismatch, and an unregistered
  facet value. The last two both emit `unregistered-value` and are told apart
  **only by `path`**, so the goldens pin the path. Two plants — a duplicate
  accession ID and an unresolvable `relates` ref — are loader-fatal: they set
  `model.ok = false`, after which every engine surface reports that diagnostic
  and abandons the run, so anything sharing their store is swallowed (verified:
  adding a `duplicate-id` to the main store makes both `unregistered-value`
  findings vanish, and no flag scopes past loader health). They therefore live
  in their own minimal roots — `fixtures/plant-duplicate-accession/` and
  `fixtures/plant-unresolved-relates/` — one defect apiece, asserted in
  isolation at exit 2. This honors "drift in values, never in shape" rather than
  bending it: both are WELL-FORMED records whose *meaning* is defective (two
  valid leaves claiming one accession; a valid edge citing an accession nothing
  mints), so nothing hides behind a malformed descriptor and the loader
  diagnostic IS the expected finding. The main store keeps only value-level
  plants, so it still loads clean and the fixture-store pin test stays green
  unchanged. Inventory and the five-row expected-finding table (case, target,
  anchor `file:line`, expected finding, root) live in `fixtures/ts-app/FIXTURE.md`,
  with the harness invariants stated alongside; `acceptance/run.js` §A3 asserts
  one golden per plant plus a `--today` control and an explicit
  "no plant masks another" check.

- Residue and document candidates as fragment-based findings (UCS-1160): the
  loop that turns misses into tomorrow's deterministic edges. Both flow through
  the EXISTING `log-entry.js` surface — one file per finding, so the concurrent
  sessions that produced them never merge-conflict — and each carries the
  context it fell out of. `finding.schema.json` gains three additive fields:
  `residue` (the unresolved terms), `resolved-context` (what DID resolve in the
  same ask), and `section` (a document candidate's locator: document, heading
  address, line or page). A locator addresses EXACTLY ONE coordinate system —
  neither is underspecified, both is contradictory — enforced as the
  `locator-shape` validator convention rather than a schema keyword, because
  the engine's JSON Schema subset has no conditionals and an unenforced keyword
  is silent contract drift. A bare unresolved token is a finding nobody can act
  on; `stencil` unresolved in an ask that resolved `add-token` localizes the
  gap precisely enough that the minting decision writes itself.
- The reflect skill's minting conduct: four mintable vocabularies (terms,
  aliases, operations, domain classes), each minted only on **literary warrant
  with its corroborating fragments attached**, each minting its own Decisions
  entry. A new `mint-proposal` change category, and
  `templates/decisions/reflect-mint-proposal.yaml` — whose `id` and `date` are
  deliberately invalid, so a proposal pasted unedited fails validation rather
  than reaching the Decisions store with a rationale nobody wrote (the
  registry-minting placeholder idiom, extended to the new vocabularies).
- The moderator's interface is the **reflect queue**, not store browsing: mint
  proposals, corroborated findings, drafts awaiting promotion, and sampled
  spot-checks of what did NOT clear the threshold — because a threshold nobody
  audits is a threshold nobody can tune. Corroboration stays human judgment:
  the engine never counts it and no CLI reports a corroboration score.
- The derived layer (UCS-1158): everything discovery-shaped becomes engine
  output, regenerated from the flat store and disposable by construction. A
  tenth engine surface, `engine/derive.js`, writes `knowledge/derived/` — plural
  browse trees, synthesized call numbers, and a resolution index. Two verbs,
  read-only by default (`--check`), writing only when asked (`--write`), the
  shape phoenix established.
- Plural browse trees over one flat store: `tree.domain-form.md` orders by
  subject for stewards, `tree.form-domain.md` by kind of knowledge for agents.
  Plural is the point — the store's first life filed each leaf at one position
  that was also its identity, so a leaf in the wrong place stayed there. Once
  identity stopped being positional the cost of a second ordering fell to zero,
  and a third axis is now one row in the `AXES` table rather than a code change.
- Synthesized call numbers (`SPO/ODD/REF·L-000117`) as display strings in those
  trees, and NEVER as identity. The same leaf reads differently on each axis
  because a call number describes a position, not a record. No id grammar
  accepts one — the middle-dot separator is in no id space, and a test checks
  every synthesized call number against every entry in `ID_GRAMMARS`, so a new
  id space that accepted them fails the day it is added. A call number in a
  citation-shaped field is both a `pattern-mismatch` and an `unresolved-ref`,
  which the accession-only `leaf-ref` grammar (UCS-1147) already gave us; a
  planted fixture now proves it rather than leaving it as an inference.
- Stale and draft leaves are visibly DEMOTED in generated trees — annotated with
  their reason and sorted last within their node, never hidden. Hiding them
  would make a tree lie by omission: an empty shelf reads as "we know nothing
  about this" when the truth is "what we know has rotted", and those are
  opposite calls to action. Both demotions read the predicates that already own
  them (`timeVerdict`, `isPrePromotionStatus`), so a leaf cannot read stale in a
  tree and trusted in the resolver. Staleness needs `--today` injected as
  everywhere else; without it the time verdicts are `skipped` and every artifact
  says so in its header, never a silent pass (D-012).
- Deleting the derived layer loses nothing, and it is enforced rather than
  promised: the loader skips `derived/` by name (browse trees are markdown under
  `knowledge/`, exactly like leaves, so nothing but the name distinguishes
  output from a record), `--check` reports a missing, hand-edited, or
  engine-unknown file as findings, and a round-trip test deletes the directory,
  regenerates, and asserts the bytes are identical. A determinism twin fixture
  with reversed catalog rows and renamed leaf files pins that a tree's shape
  comes from the store's facts, never from the loader's enumeration order.
- The gated position of embedding recall, documented in
  `protocol/derived-layer.md` and structurally present as `RECALL_SLOT` plus
  `gateProposal()` — with the implementation deliberately ABSENT. Recall may
  live only in the derived layer, is consulted only after the deterministic
  layer is exhausted, and produces proposals that are neither citable nor
  persistable; the gate refuses every proposal by construction, so the only
  route into the store stays the ordinary one. Model selection and semantic
  search are out of scope; what ships is the position, so it cannot later be
  occupied somewhere worse — an embedding cached in frontmatter would be a guess
  sitting in the same file as cited facts, indistinguishable to every reader
  after. Docs-assertion tests hold the prose to the code, and a source assertion
  bans a recall implementation from shipping in these files.
- Trust graduation (UCS-1155): the mechanism that lets moderation narrow from
  100% inspection to sampling. Autonomy is per change CATEGORY and never per
  leaf — "this leaf was right ten times" is not evidence about the eleventh,
  which is a different claim by a different author, whereas "alias additions ran
  ten cycles approved unmodified" is evidence about a class of edit.
- A governed category table at `decisions/_registries/graduation-categories.yaml`
  (new `graduation-categories` record kind) declares each change category as
  either graduation-eligible with a threshold N, or PERMANENTLY GATED — new
  domain classes, contradicts/supersedes edges, authority assignments and
  anything citation-bearing. A gated category never graduates however long the
  streak: a judgment call does not become mechanical by having been made
  correctly N times. Filed under `decisions/` because graduation governs the
  change process, whose truth anchor is the team (D-003). A malformed table is a
  hard error (exit 2), never a finding — graduation checks judged against a
  table the engine could not read are checks that never ran.
- Graduations and revocations are ordinary Decisions entries of category `trust`
  carrying a typed `graduation:` block, extended conservatively onto the
  existing schema rather than forked into a new record kind: a graduation IS an
  ADR. Six new structural checks hold them against the table —
  `gated-category-graduation`, `undeclared-category`, `missing-graduation-table`,
  `graduation-not-trust-category` (an entry that moves the trust boundary while
  filed under another decision category is invisible to anyone auditing that
  boundary by category), `disconnected-revocation` (a revocation whose link to
  the graduation it withdraws is missing or wrong — naming none while one
  stands, or naming an entry that is not a graduation or graduates a different
  category; resolution alone cannot tell a grant from an unrelated ADR), and
  `graduation-field-shape` (the block's fields disagreeing with its own action:
  a grant with no recorded `observed-cycles`, the only written record of what
  was counted since v1 computes nothing, or carrying withdrawal fields; a
  revocation naming no `defect`, its automatic trigger) — plus four loader
  diagnostics for the table's own defects (`graduation-table-name-mismatch`,
  `graduation-table-store-mismatch`, `duplicate-graduation-category`,
  `graduation-threshold-shape`). Revoking is always allowed, including for a
  gated category: revocation only ever narrows autonomy, and refusing to record
  one would be refusing the safe direction.
- Decision entries carry optional `provenance` (`author`, `skill-version`),
  surfaced in validator JSON and human output, so a defect is traceable to both
  — a bad skill revision becomes findable like any other defect rather than
  something someone has to remember.
- Documented conduct in the steward guide: revocation is AUTOMATIC on any
  defect (not a severity judgment), citation spot-checks stay in the sampling
  plan at EVERY trust level, and v1's analytics are explicitly MANUAL — the
  engine never computes approved-unmodified counts, so a green validator is not
  agreement that a graduation was earned. Templates
  (`templates/decisions/trust-graduation.yaml`, `trust-revocation.yaml`) and the
  empty seeded table ship via the payload allowlist.
- Phoenix events (UCS-1154): `phoenix.js`, the ninth engine surface and the
  FIRST that mutates a store. A phoenix event re-files a drifted subtree in bulk
  from a leaf-granular mapping, bumps the `edition` of every leaf it moves — the
  only thing that ever bumps it in v2 — and lands as an ordinary PR: a
  reviewable two-line-per-leaf diff, not a migration project.
- The mapping is leaf-granular because a class-level rule cannot express a
  SPLIT: when one class's material divides across two successors, only a
  per-accession table can say which leaf went where, and each row's `why` is
  what a reviewer reads. Mappings live at `knowledge/_phoenix/<event>.yaml`
  (new `phoenix-event` record kind) and are RETAINED in the store after the
  event, so the governance is checkable from the working tree with no git
  history.
- Citations are untouched BY CONSTRUCTION. Identity is the accession id and an
  event never changes one, so nothing that cites a leaf chases its
  reclassification. The rewriter replaces individual frontmatter lines and
  copies every other byte through — field order, comments, quoting, citations
  and body survive because they are never touched. A committed golden
  before/after pair (`tests/fixtures/phoenix/split{,-after}/`) shows the diff is
  exactly two lines per leaf.
- All-or-nothing by design: the whole mapping is planned against the whole store
  BEFORE a byte is written, and any finding refuses the entire event. A mapping
  that misses a leaf in its declared scope, names an unknown accession, or moves
  a leaf to an unminted value is exit 1 (findings — the input has defects its
  author fixes), never a partial apply. `--check` is the default verb; writing
  takes an explicit `--apply`.
- The rewriter matches on INDENTATION as well as name, at every level: a
  top-level field is matched only at column 0 and a nested one only at its own
  parent's indent. Without that, a `citations:` block containing an `edition:`
  key shadowed the leaf's own edition — the rewriter edited the citation and
  left the real field alone, which is precisely the corruption the by-
  construction claim rules out.
- Facet values are written through a YAML round-trip check, so a value like
  `010` or `2024` is quoted rather than reloading as a number and ceasing to
  equal the minted string it was validated against.
- A row whose `to` is where the leaf already sits is refused (`noop-row`), and a
  move with no `why` is refused (`unexplained-move`). The first makes "`to`
  present ⇔ the leaf moved" true by construction, which is what lets the
  applier and the validator agree without either consulting the other; the
  second is the rationale a split's whole review rests on.
- A write that fails part-way through `--apply` exits 2 and names every file it
  may have changed, in order, flagging the one the write threw on —
  `writeFileSync` can truncate a file and then fail, so the file whose write did
  not complete is the likeliest of all of them to need reverting. Exit 2 rather
  than 1, because the event did not finish and exit 1 would claim a clean
  refusal with nothing written.
- A steward's trailing `# comment` on a rewritten line is carried across,
  alignment included, rather than deleted with the value it annotates. A line
  whose value could hide a `#` inside quotes is refused at the gate instead of
  guessed at.
- `validate.js` gains `unaccounted-edition`: a leaf's edition must EQUAL
  `1 + the retained phoenix events that moved it`. An equality rather than a
  floor, so a hand-typed number, an edition that lags its event, and a mapping
  landed without being applied are all findings.
- `payload/templates/decisions/phoenix-event.yaml`, manifest-listed: the
  Decisions-entry template a steward copies to record the event that sanctions a
  bulk re-taxonomy.
- Document coverage map (UCS-1156): `resolve --doc <document>` makes a
  document-sized request processable. `resolve` is now the ONE ENTRY POINT for
  three input shapes — a query, `--paths`, and a document — and the pipeline is
  size- and format-invariant because a query is processed as a ONE-BLOCK
  DOCUMENT through the same join core. A query and its equivalent one-block
  document produce identical joins by construction, not by two implementations
  agreeing; a golden equivalence pair pins it.
- The coverage map itself: per-section joins each carrying a LOCATOR usable for
  a just-in-time section read, a gather rollup that de-duplicates leaves across
  sections and carries time verdicts and scope-mismatch flags, and ranked
  candidates each addressed to the sections they came from. An agent's context
  cost is the map plus the sections it chooses to open, never the document.
- Salience extraction on PINNED signatures: emphasis spans, multi-word
  Title-Case phrases, and repetition above a threshold that is a pinned STEP
  FUNCTION of document size (spelled as a table, and published in the map so a
  candidate list is re-derivable). Known vocabulary, stopwords, code blocks,
  and suppressions are subtracted. Repetition must also be CONCENTRATED —
  boilerplate repeated once per section in a long document is spread, not
  stressed, and never becomes a candidate.
- Document candidates are suppressible through the SAME entry grammar the
  reverse audit uses (`{ term, sourcePath, reason, date }`, exact match, fails
  open), where `sourcePath` is the submitted document. A suppressed candidate
  is REPORTED as suppressed, never silently absent.
- Output grows with content richness, not length: sections whose coverage
  exactly repeats an earlier section fold into it (keeping every address
  openable), and address lists are capped with the overflow reported as an
  exact count. A long redundant document therefore yields a smaller map than a
  short rich one, asserted on a fixture pair.
- Resubmission dedupes on the adapter's content hash, carried in the map — the
  same bytes produce a byte-identical map under any filename. No submissions
  log: the output stays a pure function of the input (D-012).
- Query decomposition (UCS-1152): `resolve` now decomposes the query itself
  against the governed vocabularies rather than matching text against concepts
  alone. Three axes, three vocabularies, no guessing — verb joins the
  `knowledge/operations` registry, noun joins concept terms and aliases, place
  joins `knowledge/jurisdictions`. A verb-shaped ask ("add a token") therefore
  reaches the leaves that DECLARED the operation without needing a noun to hang
  them on.
- Leaves are now FIRST-CLASS SCORED RESULTS in a `leaves` section, not only
  attachments to a concept's `knowledge` list. Each carries the `signals` that
  scored it, so `sum(signals[].score)` equals the published `score` and a
  ranking is reproducible from the output rather than asserted. The scoring
  table itself ships in the payload under `scoring`, so a consumer reproducing
  a ranking never vendors a copy that goes stale.
- Scope exclusion with reasons: a leaf whose `applies.jurisdictions` excludes
  the query's jurisdiction is published under `exclusions` with the reason —
  excluded, never silently absent. "No knowledge about this" and "the knowledge
  is for another jurisdiction" demand opposite conduct from a reader, and a
  filtered-away leaf makes the two indistinguishable. An empty `applies` is
  universal and never excluded; an unscoped query excludes nothing.
- Near-miss reporting: a vocabulary entry that shares tokens with the query but
  did not clear the match threshold is reported with the overlap that carried
  it — the answer that was nearly right, which is what a reader needs most when
  the right one is missing.
- Residue: the unconsumed non-stopword tokens, emitted with the
  `resolved-context` that DID resolve, so a retrieval-miss finding localizes the
  gap precisely. The stopword list is pinned and shipped in the engine
  (`lib/decomposition.js`), never configurable per run — residue is a
  governance signal, and a per-store list would make "unresolved" mean something
  different in every repo.
- Zero resolution carries its fallback `conduct` IN THE PAYLOAD, not only on the
  human surface: exit 0 with an explicit empty result is machine-distinguishable
  from a failure, and an agent reading JSON is told what to do next rather than
  left to infer it from empty arrays.
- Every array the resolver publishes off a leaf is sorted rather than passed
  through in the order it was authored: the per-leaf `signals` (within each
  weight class), `operations`, and `applies`. Byte-stable output must be a
  function of what a store DECLARES, never of the sequence somebody typed a
  list in — two stores with identical content and different authoring order now
  provably resolve to identical bytes, pinned by a reordered twin fixture
  (`tests/fixtures/resolver-v2-reordered/`).
- Scoring extracted into `payload/engine/lib/scoring.js` as an explicit
  signal→score table, done BEFORE the new signals were added. Concept rungs
  (100/80/60/50/40, −30 draft downrank) keep their numbers and never add up;
  leaf structured joins (operation 3, concept 2, term 1) DO add up, because a
  leaf reached by two independent joins is more strongly the answer than one
  reached by either alone.
- Typed edges (UCS-1151): leaves gain three edge families, giving structural
  neighborhood without term luck. `concepts` (leaf → ontology concept),
  `paths` (leaf → repo tree), and `relates` (`depends-on` / `see-also` /
  `contradicts` / `supersedes`, leaf → leaf).
- `concepts` and the four `relates` kinds are rows in the ref-field table, so
  an unresolvable target is the existing `unresolved-ref` with no bespoke
  check. `paths` names the working tree rather than an id space, so it takes
  the path-existence treatment instead: a leaf path that is not in the working
  tree is a `missing-path` finding — the same code a concept's dead
  source-of-truth pointer earns, because it is the same defect.

### Fixed

- Declared pointers into the working tree are now checked for CONTAINMENT
  before existence, in both families (concept `source-of-truth` and the new
  leaf `paths`). A pointer resolving outside the repo root — `../elsewhere`,
  or an absolute path — used to be judged against whatever sat there, so a
  store passed or failed on what existed OUTSIDE it: clean on the author's
  machine, broken on a machine without that file. It is now a `missing-path`
  finding on its shape. Containment is judged on the CANONICAL paths, not
  lexically: a symlink sitting inside the repo whose target is outside it
  passes every string test there is, and would otherwise carry the whole
  escape back in through a path that looks contained. Both sides are
  canonicalized, since the root itself may be reached through a link. A
  dangling symlink reports as missing rather than escaping — which is what it
  is, and it sends the author to the edit they can actually make. A pointer naming the repo root is refused for the
  matching reason: it attributes to everything, which attributes nothing, and
  `resolve --paths` already refused the same shape as an input. A deprecated
  concept still demotes an ABSENT pointer to a warning (§3.5's source-deletion
  hatch) but never an escaping or root one — that hatch is for a path that used
  to exist, not for a claim the store was never entitled to make.
- The leaf↔concept edge is derived BIDIRECTIONALLY at load
  (`model.leavesByConcept`). It is authored once, leaf-side, because deciding
  what a leaf is about is curatorial work under the human write gate — and
  traversable from either end, so resolving a concept surfaces its declaring
  leaves even when no term or alias text matches. Knowledge stops depending on
  two authors choosing the same words.
- `resolve --paths` joins over leaf `paths` alongside concept source-of-truth
  pointers, so a diff-shaped path list surfaces the leaves that govern those
  files before an edit. Each published leaf carries `via`, naming which join
  reached it (`direct` / `concept` in reverse lookup, `declared` / `terms` in
  query mode) — two joins of different strength, so the result says which one
  fired rather than leaving a reader to assume the stronger.
- Every leaf the resolver publishes carries `relates`: its ONE-HOP
  neighborhood, keyed by edge kind, each neighbor a minimal stable reference
  (`id`, `notation`, `heading`, `file`). Outgoing edges only — what the leaf's
  own author asserted. Exactly one hop: a neighbor's neighbors are absent,
  because depth 2 is most of the store arriving unranked.
- Frontmatter v2 core (UCS-1149): the leaf classification layer, built
  entirely from governed vocabularies. `facets.form`, `facets.anchor`, and
  `facets.stage` join `facets.domain` as registry-checked fields — three
  declarations in `FACET_REGISTRIES`, no new membership code path — with
  three new registry templates (`form`, `anchor`, `stage`) seeded into the
  client's knowledge store.
- Optional `provenance` (`author`, `skill-version`) on leaves, recorded but
  never judged: it round-trips untouched through resolver and validator
  output.
- `missing-authority`: a leaf citation with no authority tier is a finding
  in any store that carries an authority-tiers registry. The tier records how
  far the source can be trusted — without it a regulator's text and a hallway
  conversation read identically. The tier is governed as vocabulary only:
  nothing compares two tiers yet, and automatic conflict ranking arrives with
  the resolution pipeline.
- The stage vocabulary is `draft`, `proposed`, `verified` — three values, not
  four. There is deliberately no `deprecated` stage: the concept lifecycle gives
  that word real semantics (§3.5 demotes its findings to warnings) and no leaf
  surface implements the match, so the term would rank a retired leaf above a
  draft one and read as `trusted`. Retiring a leaf lands with its semantics in a
  later ticket.
- `preflight --leaves <ids>`: leaf-facing verdicts, counted and gated
  alongside concept verdicts. A leaf at a pre-promotion stage (`draft` or
  `proposed`) receives an **`unknown`** verdict — which gates the run at exit
  2, since a check that never ran is never a silent pass — and is downranked
  in resolver output, both through the SAME `isPrePromotionStatus` predicate,
  so the two surfaces cannot disagree about which leaves are provisional.
- Resolver knowledge entry points publish `stage`, `excerpt`, `provenance`,
  and `downranked`, each a stable key that may be null.

### Changed (BREAKING — major, per D-021)

- The leaf `description` field is RETIRED. Under `additionalProperties:
  false` a leaf still carrying it fails as an unknown property. Display
  prose is now DERIVED from the body's first sentence, so a leaf's one-liner
  cannot drift from the content it summarizes — bodies must open with a
  topic sentence. This is a store schema-version-class break and the reason
  the next release is a major one.

## [1.0.0] - 2026-07-09

The first released version. The kit is seeded once and then owned (D-001):
what a repo receives here is what it keeps, so this release fixes every
exit-code defect found before it, rather than shipping them into client
repos that have no update channel.

### Added

- Open-source launch artifacts: Apache-2.0 LICENSE and NOTICE, version
  policy (D-021), publishing/provenance workflow, CONTRIBUTING.md, and
  issue templates (KK-28).
- Client-facing docs shipped in the payload (KK-24): the seeded-repo README
  (`payload/docs/README.md`, seeded to the kit-dir root), the CI wiring
  guide with the D-012 PR drift-attribution recipe, the steward guide, and
  the guarantees-and-boundaries note (D-008 honest boundary, D-011 conduct
  policy, D-014 no-code-execution) — all manifest-listed and pinned by
  `tests/client-docs.test.js`.
- One flag grammar and one crash epilogue for all nine command-line
  surfaces (`lib/cli.js`), and an entry shim over each so a module-load
  failure cannot be mistaken for findings.
- `lib/iso-date.js` — one definition of an ISO date, calendar-checked.
- `lib/suppressions.js` — the reverse audit's rejection memory behind its
  own seam; each Finding carries the identity that would silence it.
- `scripts/check-tag-version.js` — the publish workflow refuses a release
  tag that disagrees with the package version, before publishing.

### Changed

**The exit-code contract is now enforceable, and several commands changed
exit codes to honour it.** Exit 1 means FINDINGS; exit 2 means the check
did not run. An agent riding those codes quarantines and continues on 1,
so a crash wearing it walks past a check that never happened (PRD §5,
D-011).

- A module-load failure — a corrupt engine file, or an uninstalled
  `js-yaml` — now exits 2 on every surface. It exited **1**.
- `audit --today 2026-02-30` now exits 2. It exited 0 and measured
  staleness from March 2nd, because `Date.parse` rolls the date forward.
- `log-entry --date 2026-13-01` now exits 2. It exited 0 and wrote
  `logs/findings/2026-13-01-<suffix>.yaml` — month thirteen, in a
  permanent audit trail.
- An empty flag value is refused rather than read as a default:
  `survey-map --root ''` surveyed the current directory and exited 0;
  `audit --stale-days=` meant "everything is stale" and exited 0.
- `survey-map` refuses a root named both positionally and by `--root`,
  rather than letting argument order decide.
- Every command accepts `--flag=value` as well as `--flag value`. `init`
  never did.
- The reverse audit stays advisory: findings alone never gate, and
  `--fail-on-findings` is never a shipped CI default (D-013).

### Fixed

- An empty or comment-only `suppressions.yaml` warned "unparseable YAML".
  It has no entries, which is what it says.
- The engine's language is recorded correctly: D-022 supersedes D-002,
  which claimed TypeScript. The engine has always been JavaScript with
  JSDoc types and no build step.
