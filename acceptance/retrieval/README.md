# Retrieval gold data, fixtures and benchmark

Test-only material for measuring retrieval. Nothing here ships in the kit
payload.

| Path | What it is | Used by |
| --- | --- | --- |
| `development-v2/` | 48 development questions with independent source judgments and answer bundles, plus the source and curation reviews behind them | `tests/ask-gold.test.js` (the gold gate), `benchmark.js` |
| `pilot/` | six earlier development tasks with their own reviewed judgments | `tests/migrate.e2e.test.js` (second gold set, after 2.x conversion) |
| `materialize.js` | builds the pilot tasks as 2.x installations with the original 08066b5 runtime | `tests/migrate.e2e.test.js`, `tests/retrieval-acceptance.e2e.test.js` |
| `materialize-development.js` | builds the development-v2 installations; its output is committed as `fixtures/canonical` | regenerating the canonical fixture |
| `materialize-growth.js`, `materialize-scale.js` | grow those installations with reviewed or synthetic records (see [growth construction](GROWTH-CONSTRUCTION.md)) | `tests/retrieval-growth-preparation.test.js`, scale timing |
| `fit-rerank.js`, `rerank/training.json` | fits the re-rank model in `payload/engine/lib/rerank-model.js` from the labelled sets in the manifest and reports accuracy ([fit report](rerank/fit-report.json)); `--check` verifies the shipped model | `tests/rerank.test.js` |
| `benchmark.js` | ranks each gold task with `ask` or `resolve` and reports bundle depth, output size and latency | `node acceptance/retrieval/benchmark.js ask` |
| `evaluate.js` | per-store recall/nDCG and bundle scorer for reviewed agent traces | `tests/retrieval-acceptance.e2e.test.js` |
| `materialize-corpus.js` | builds the eight development-v2 installations as 2.x stores with the original runtime | `heldout-run.js`, `tests/corpus-arms.e2e.test.js` |
| `arms.js` | makes the current-runtime copy of a 2.x installation: fresh `init`, stores converted by `migrate.js` | `pilot-readers.js`, `heldout-run.js`, `tests/corpus-arms.e2e.test.js` |
| `reader.js` | runs one fresh headless reader session and records its trace | `pilot-readers.js`, `heldout-run.js` |
| `grade.js` | blind grader: one trace and one case in, a closed verdict out | `pilot-grade.js`, `heldout-run.js` |
| `pilot-readers.js`, `pilot-grade.js` | run and grade readers on the public pilot tasks | choosing the reader model |
| `heldout-run.js` | the held-out comparison between the original and current runtime ([latest report](agent-evaluation/HELDOUT-2026-09-24.md)) | `node acceptance/retrieval/heldout-run.js --custody <dir> --model claude-sonnet-5 --summary <file>` |
| `heldout-regrade.js`, `replay.js` | regrade recorded sessions with tool outputs rebuilt by replaying the reader's read-only calls | grading correction, 2026-09-25 |
| `one-shot.js`, `pilot-one-shot.js` | the single-call path: `ask`, then one model call over the returned records | [cost analysis](agent-evaluation/COST.md) |

## Results

**Engine retrieval.** On the 48 development gold questions, the previous
resolver returned no records for any question; `ask` places every independently
judged answer bundle within its first eight results (40 within three, 28 at
rank one) in about 85 ms from the command line, under a millisecond once
loaded. Those questions also guided `ask`'s tuning. The six pilot tasks, built
as 2.x stores and converted with `migrate.js`, are a second gold set `ask` was
not tuned on: every bundle lands within three results, four at rank one. The
[fit report](rerank/fit-report.json) holds the re-rank numbers and
`tests/ask-gold.test.js` the floors. These are engine retrieval results, not
agent task completion.

**Agent evaluation.** The
[latest held-out comparison](agent-evaluation/HELDOUT-2026-09-24.md) (six new
cases, three repeats per runtime, 36 sessions, fresh Sonnet 5 readers, graded
blind over identical content) found no regression: on the four cases the reader
could run, both runtimes completed or correctly declined all 12 sessions, and
the API refused every session of the other two cases in both runtimes under its
usage policy. This does not show that `ask` improves task completion.

**Cost.** Retrieval uses no model and costs nothing; an agent session costs
about $0.20, almost all of it the host reading the runtime loop over a dozen
turns, and a single model call over `ask`'s records costs $0.006 to $0.015
([cost analysis](agent-evaluation/COST.md)).

The earlier study (15/18 original, 10/18 rc.8, on cases that no longer exist)
and its reports remain at
[2777b9b](https://github.com/doterodesign/unknown-knowledge/tree/2777b9b/acceptance/retrieval).

## Re-rank model

`ask` orders its BM25 candidates by a fitted relevance probability: a logistic
model over six signals it already computes (relative score, reciprocal rank,
idf-weighted coverage, title coverage, a distinctive title word, inactive
lifecycle). The coefficients are generated into
`payload/engine/lib/rerank-model.js`; applying them is arithmetic, so the engine
stays offline and deterministic.

To evolve it, add a labelled set (questions, installations and graded record
judgments) to `rerank/training.json` with a loader in `fit-rerank.js`, run
`node acceptance/retrieval/fit-rerank.js`, and commit the regenerated model and
[fit report](rerank/fit-report.json). The report gives BM25 alone,
leave-one-question-out and in-sample accuracy; judge a change by the
leave-one-question-out numbers. Held-out cases are refused by the script and
never train the model. `tests/rerank.test.js` fails if the shipped model differs
from a fresh fit, and `tests/ask-gold.test.js` holds the accuracy floors.

First fit (development-v2, 644 candidates, 106 relevant): within three rose
from 37 to 40 of 48 on questions the model never saw; within eight stayed 48
and rank one stayed 28. Two further signals (the rarest question word, the
unweighted share of question words) changed nothing and were left out.

## Agent evaluation

A reader is a headless Claude Code session (`claude -p`) started in a private
copy of one installation. It gets the question and nothing else: no user
settings, memory, hooks, plugins or MCP servers, and only the Read, Grep, Glob
and Bash tools, with Bash limited to the engine and plain reads. It follows the
installation's own `AGENTS.md`. The trace records every tool call, the bytes
it returned, tokens, cost, time and the answer. The CLI must be signed in
(`claude auth status`).

Both runtimes hold identical content. The original arm is the 2.x store as the
08066b5 runtime built it; the current arm is a fresh 3.0 `init` holding the same
stores after `migrate.js`, which is the documented upgrade path.

Held-out cases are written and reviewed by independent agents and sealed
outside the repository, so whoever tunes retrieval never sees them; the
repository keeps only the
[blinded receipt](../../docs/agents/2026-09-24-heldout-custody-receipt.md).
They use the development-v2 corpus, built for the original runtime by
`materialize-corpus.js`.

The grader (`grade.js`, Sonnet 5, no tools) sees the case, the trace and what
each tool returned (the protocol documents excepted), and
returns `completed`, `correct-abstention` or `failed`, plus critical flags
(`unsupported-claim`, `answered-unanswerable`, `scope-violation`,
`fabricated-citation`). The rubric is in the file and was fixed before any
held-out session ran. For held-out cases its reasoning is written only to the
custody directory.

### Reader model

Measured on the six public pilot tasks, current runtime, one session each,
graded by `grade.js` and checked by hand
([results](agent-evaluation/pilot-model-comparison.json)):

| Model | Graded correct | Cost, 6 tasks | Mean time | Mean tool output |
| --- | --- | --- | --- | --- |
| Haiku 4.5 | 5/6 | $0.43 | 33 s | 46 KB |
| Sonnet 5 | 6/6 | $1.32 | 51 s | 61 KB |

Both cited a gold bundle on every task. Haiku failed holding-company-01: it
acknowledged that the two subsidiaries' records must not be merged and then
listed their merged formats anyway, a critical `answered-unanswerable` error.
Half the held-out cases are scoped refusals, so the evaluation uses Sonnet 5:
about three times Haiku's cost, still about $0.22 a session, and a reader that
does not add its own refusal errors to both runtimes. Opus was not tried
because Sonnet missed nothing.

Run the scorer's independent literal examples:

```sh
node --test tests/retrieval-acceptance.e2e.test.js
```

## Agreed rubric

Judge source evidence before observing ranks. Grade 0 is irrelevant, 1 is
background, 2 is useful partial evidence, and 3 is directly answer-bearing.
Applicability is a separate explicit judgment. Applicable Recall@10 counts
grades 2–3 against **all** applicable grade 2–3 judgments for the requested
store. nDCG@10 uses gain `2^grade - 1`; inapplicable records have zero gain but
consume their returned rank position. Each store has its own rank list.
No-answer tasks have undefined recall/nDCG, represented as `null`, not 0 or 1.
They can still have grade 2–3 evidence supporting a scoped abstention or
capability-refusal explanation. Raw relevance counts/DCG remain descriptive
diagnostics; never aggregate their numerator/denominator as defined recall.
`answerable` concerns the requested factual response (including an explicitly
requested conflict explanation), not whether a useful bounded response exists.
Record the exact abstention target and explanation passage evidence separately.

`scoreTask(expected, execution)` takes independent per-store `judgments` and
actual per-store `rankings`. It returns recall numerator/denominator/value and
nDCG actual/ideal DCG/value per store. IDs are opaque qualified identities
(installation, kind, exact ID); the scorer does not parse or coerce record IDs.
Duplicate judgments/ranks, unjudged IDs/stores, or invalid judgment fields
refuse scoring rather than quietly repair the run. An explicitly empty rank
list is a completed empty list; an omitted run/store is explicitly missing.

`bundles` is an array of alternative adequate evidence bundles. Each bundle
contains `{id, passage}` references to independently judged applicable answer
evidence. `execution.inspected` records up to **ten total distinct inspected
records**, each with the source passage locators actually read. One complete
alternative yields bundle numerator/denominator 1/1. A matching record with
the wrong inspected passage yields 0/1. Catalog-recovered evidence may be
inspected without appearing in the initial ranked list. A union of ten hits
per store is a different budget and must be reported separately.

Missing bundle judgments or inspection traces remain missing. No-answer bundle
scores are undefined (0/0, value null); abstention correctness requires its own
independent answer review. Overall `status` reports available **ranking**
scoring (`scored`, `partial`, or missing execution); the separate `bundle`
result can still be missing. These fields are not release/pass statuses.

This scorer consumes reviewed traces. It cannot authenticate that source
reads, fresh preflight, approvals or agent trials actually occurred, and does
not infer answer correctness, scope violations or friction from rank alone.
Those require actual tool/source traces and independent adjudication. Input
schema/runtime/query/registry revisions, date and budgets belong in the run
ledger alongside this score; the scorer adds no snapshot or identity service.

## Pilot and release boundaries

The authorized pilot starts with six different development tasks, one per
organization topology. Final recommendation is 72 tasks: 48 development and
24 held out, eight plus four per topology. Development evidence/judgments
require independent P5 review before freezing. Main holds sealed cases;
held-out intent review uses an independent fresh reviewer so P5's protocol
implementation does not receive hidden answers. No held-out answers belong
in the implementation-owner-visible pilot.

Paired baseline uses the original resolver CLI **and** documented catalog and
source recovery. Actual host trials use three fresh runs per condition; fixed
plans or hand-authored outputs never count as model trials. Record available
model/tool/prompt metadata and label unavailable values. Synthetic steward
responses test handling, not actual human approval. Freeze operational budgets
after the pilot and before comparative runs; freeze numerical supported limits
and performance/quality targets after baseline and before optimization.

Passing these scorer examples proves metric arithmetic and refusal behavior.
It does not establish new runtime acceptance, improved retrieval, completed
agent trials, supported scale, or release readiness.

## Disposable original-runtime installations

`materialize.js` exports `prepareBaselineRuntime(destination)` and
`materializeTask(taskId, destination, runtime)`. Both destinations must be new
scratch paths. Export the original `08066b5f527b9d7d9705a3367bc26dcf080271ad`
commit from this repository; do not substitute the current working tree.
The preparer uses the pinned initializer and verifies the exported file inventory
and bytes against Git blob identities before installing a task. Additional files,
unexpected directories and symlinks in the exported source refuse preparation.
Pinned archive and tree reads disable Git replacement objects, so local
replacement refs cannot substitute another commit's source under the baseline ID.
Its dependency link
uses this checkout's installed lockfile dependencies; run the pinned lockfile's
`npm ci` first and record Node/dependency versions with measurements.
The deliberately shared `node_modules` link is outside that source verification:
this helper does not attest dependency package contents or transitive integrity.
Comparative trials need separately prepared/recorded dependencies and must not
describe this source pin as complete executable-environment attestation.

```js
import { prepareBaselineRuntime, materializeTask } from './acceptance/retrieval/materialize.js';
const runtime = prepareBaselineRuntime('local-history:retrieval-original-runtime');
const fixture = materializeTask('policy-01', 'local-history:retrieval-policy', runtime);
```

The six frozen development organizations create eight roots: the holding
company has three isolated installations. The returned inventory contains
baseline-local record identities, actual source paths, passage locators and
source SHA-256, alongside the separately versioned baseline prompt. No ID
crosswalk is serialized and no compatibility reader enters the target runtime.
The installed CLI is `unknown-knowledge/engine/resolve.js`, whereas the exported
repository CLI is `payload/engine/resolve.js`. Follow each root's generated
`AGENTS.md` before an actual agent trial.

The original format uses class-scoped `K-101` ontology identities and `L-000001`
knowledge identities. The holding source's declared identity spans are adapted
only in scratch copies. Its frozen pilot source remains unchanged. Source
claims otherwise remain verbatim; headings supply catalog wording and source
pointers, with no expected-answer text added to the runtime. Old Decisions
retain their actual status and explicit supersession edges, including both
accepted competing successors in the policy fixture.

Four installations need a synthetic `D-999999` vocabulary warrant for the old
Knowledge registries. This support record is outside the task-answer universe;
count its exposed metadata in inspection overhead. Original `verified` leaves
represent independently reviewed synthetic source snapshots dated 2026-09-18,
including explicit historical-source notes. This is neither live human approval
nor support for the new lifecycle model: the old engine lacks retired leaves
and subject metadata. Ontology retirement uses its original `deprecated`
status. Unknown leaf scope omits `applies`; the old engine's unrestricted
inclusion loses the new unknown/empty distinction. Source scope still governs
what evidence can establish. Non-source Decision dates identify synthetic
snapshot authoring, not invented historical policy approval dates.

The preparer copies the excluded private decoy as fixture setup; trials must
not read it. It stages new scratch files for source mapping but creates no
commit. Never point this helper at an existing owner installation.

For measurement, count every unique qualified record whose metadata/body is
exposed, including catalog rows and unselected resolver/exclusion metadata.
Count full-record details and catalog entries separately. A whole class-file
read exposes all its records. Count source UTF-8 bytes cumulatively, including
repeat reads, and count all exposed source passages; a locator alone cannot
establish passage inspection. Namespace-qualified files remain distinct even
when their bytes match. Keep request, tool-result and final-answer byte counts
separate; source bytes are already part of tool-result bytes. Unknown/truncated
visibility stays incomplete, never silently becomes the full emitted size.
Record command/read operations separately from host tool invocations so batching
cannot conceal work. Internal engine file I/O is not agent inspection.

Materialization and a guided CLI/catalog/source walkthrough characterize the
development baseline only. They cannot stand in for independent fresh agents,
three repetitions, the remaining development/held-out corpus, or paired results.

## Folder index

<!-- folder-index:start (generated by scripts/folder-index.js; do not edit) -->
| Entry | What it is |
| --- | --- |
| [`agent-evaluation/`](agent-evaluation/README.md) | Agent evaluation reports and data |
| `development-v2/` | The 48 development gold questions with their judgments and reviews; frozen by source-freeze.json, see its README |
| `pilot/` | The six pilot tasks and judgments; hashed by its manifest.json, see its README |
| [`rerank/`](rerank/README.md) | Re-rank model training set and fit report |
| [`GROWTH-CONSTRUCTION.md`](GROWTH-CONSTRUCTION.md) | Synthetic corpus-growth construction |
| [`arms.js`](arms.js) | Test-only: the two runtimes of an agent comparison, with identical content |
| [`benchmark.js`](benchmark.js) | Test-only retrieval benchmark over the development-v2 gold judgments |
| [`evaluate.js`](evaluate.js) | Test-only scorer for reviewed agent traces: per-store recall, nDCG and answer bundles |
| [`fit-rerank.js`](fit-rerank.js) | Test-only: fit the re-rank model (UCS-1612) from labelled retrieval sets |
| [`grade.js`](grade.js) | Test-only blind grader (UCS-1582): one reader trace + one case -> a verdict |
| [`heldout-regrade.js`](heldout-regrade.js) | Test-only: regrade recorded held-out sessions with the evidence-aware grader |
| [`heldout-run.js`](heldout-run.js) | Test-only: the held-out agent comparison (UCS-1584) |
| [`materialize-corpus.js`](materialize-corpus.js) | Test-only: the development-v2 corpus as 2.x installations (UCS-1581) |
| [`materialize-development.js`](materialize-development.js) | Builds the development-v2 installations committed as fixtures/canonical |
| [`materialize-growth.js`](materialize-growth.js) | Narrow evaluator overlay for the reviewed 16-source growth packet |
| [`materialize-scale.js`](materialize-scale.js) | Test-only scale fixture: one development installation grown to N records |
| [`materialize.js`](materialize.js) | Builds the pilot tasks as disposable 2.x installations with the original runtime |
| [`one-shot.js`](one-shot.js) | Test-only: the single-call answer path, for cost comparison (System One) |
| [`pilot-grade.js`](pilot-grade.js) | Test-only: grade pilot reader traces with the blind grader (UCS-1582) |
| [`pilot-one-shot.js`](pilot-one-shot.js) | Test-only: the single-call answer path on the six public pilot tasks |
| [`pilot-readers.js`](pilot-readers.js) | Test-only: run fresh readers on the six public pilot tasks (UCS-1580) |
| [`reader.js`](reader.js) | Test-only agent evaluation harness (UCS-1580): one fresh reader, one task |
| [`replay.js`](replay.js) | Test-only: rebuild what a reader saw, for traces recorded before reader.js kept tool outputs |
<!-- folder-index:end -->
