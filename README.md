# unknown-knowledge

A free, open-source CLI that stands up a self-improving knowledge base in any
codebase, and a deterministic engine that keeps it honest.

**The map is never the fact.** The stores hold claims and pointers; your source
files hold the facts. The engine's only job is to diff the two and say exactly
where they disagree — so an agent reading the knowledge base is reading
something that was checked, not something somebody remembered.

Nothing here is a service. There is no runtime, no daemon, no network call, and
no update channel. Everything is YAML and JavaScript files in your repo,
branched and merged by your normal PRs.

## 3.0 release candidates — unreleased

`main` holds unreleased 3.0 release candidates: `package.json` carries the
current version and [CHANGELOG.md](CHANGELOG.md) its notes. Merging into `main`
does not publish an npm package or update existing installations; what is on
npm is recorded under [current pilot release](docs/publishing.md#current-pilot-release).

What 3.0 changes:

- **`ask` finds the records a question needs.** One question in, at most eight
  ranked records from all three stores out, with IDs, titles, files, the words
  that matched and a relevance probability per record, never record bodies.
  Records can carry `aliases`, other names a question may use for them. It
  also counts records exactly by a
  metadata field (`--count-by`, `--where`, `--under`) for questions about many
  records, and `--fields` lists what can be counted.
- **Every answer carries a retrieval tier**: `covered`, `partial`, `none` or
  `unavailable`, defined in the
  [interface guide](payload/protocol/engine-interface.md). The tier is an
  estimate from word matches of whether the right records were found, not proof
  that they were and not a claim that they answer the question. The agent
  reads at most eight of them and decides: answered, partially answered, or not
  in the knowledge base.
- **Permanent record IDs.** `K-NNNNNN`, `O-NNNNNN` and `D-NNNNNN` within each
  installation, allocated in `_identity.yaml`, plus optional Subjects: a
  governed registry of labels a record can be assigned, each with at most one
  parent.
- **A smaller engine.** The in-engine publication pipeline, Subject lifecycle
  operations, intent plans and Subject query surfaces, typed promotion gates and
  the bundled 2.x engine copy are gone. Store changes are ordinary commits,
  checked by the pre-commit gate and reviewed in PRs.

Existing 2.x stores convert once with `migrate.js`, which allocates permanent
IDs, rewrites every citation and leaves the result as an ordinary diff to
review and commit. See the [migration guide](docs/migration-3.md). Old IDs do
not keep working as aliases.

On the development gold questions `ask` places every judged answer bundle
within its first eight results, and the held-out agent comparison between the
2.x and current runtimes found no regression. Neither shows that `ask` improves
task completion. The numbers, method, cost analysis and reports are in
[acceptance/retrieval](acceptance/retrieval/README.md#results).

## Quickstart

`npx unknown-knowledge@latest init` installs the stable `latest` release; a 3.0 pilot
needs its exact version, listed under
[current pilot release](docs/publishing.md#current-pilot-release). Existing installations should follow the
[migration guide](https://github.com/doterodesign/unknown-knowledge/blob/main/docs/migration-3.md);
init refuses existing roots and does not overwrite client-owned records.

```bash
cd your-repo
npx unknown-knowledge@latest init   # seeds unknown-knowledge/ and an agent wrapper
npm install --save-dev js-yaml      # the engine's one runtime dependency
```

Then run `/knowledge-bootstrap` in your coding agent. Phase 2 surveys the repo,
proposes Anchor candidates, and you approve each Concept. Nothing is captured
automatically — a fact nobody approved is a fact nobody checked.

## What you get

Three governed YAML stores, split by **truth anchor** — who is allowed to say a
thing is true:

| Store | Holds | Anchored to |
| --- | --- | --- |
| `ontology/` | what the system *is* | your source files |
| `knowledge/` | what the team *knows* | cited evidence |
| `decisions/` | what was *chosen*, and why | the team |

An **Ontology Concept** names a closed set of values and points at the file that
owns them. An **Extractor kind** re-derives that set by reading the file
lexically, and the value validator diffs the two. When someone adds a case to an
enum and forgets the store, the diff says so.

Thirteen extractor kinds ship — across TypeScript, Swift, JSON, YAML,
`.strings`, and newline-delimited lists. Twelve of them the survey map can
propose for you by signature; the thirteenth is reachable only when a human
names it, because "a file of lines" describes every text file ever written.

They **refuse rather than guess**: a kind that meets a spread, a
computed key, or a re-export barrel raises a hard error, because a confident
wrong parse is a false all-clear. What it could not read is recorded in
`logs/misses/` for a human to decide about.

## The engine

Sixteen seeded command-line surfaces. JavaScript with JSDoc types, zero build
step; the seeded engine uses `js-yaml` (D-000022). The npm MCP adapter separately
uses the official MCP SDK and Zod.

| Command | Answers |
| --- | --- |
| `validate.js` | is the store structurally sound? |
| `validate-values.js` | do the Concepts still match the code they point at? |
| `commit-check.js` | do both whole-store validators pass the commit gate? |
| `reverse-staged.js` | what governed each staged path before and after this commit? |
| `preflight.js` | which Concepts may this agent trust, right now? |
| `ask.js` | which records is this question about, how sure is that, and what do exact metadata counts say? |
| `resolve.js` | what does the store know about these terms or paths? |
| `survey-map.js` | what is in this repo, and what could not be surveyed? |
| `audit.js` | what looks like knowledge but was never written down? |
| `log-entry.js` | append a finding, miss or gap — never by hand-editing YAML |
| `ingest.js` | normalize a document (md, txt, html, pdf) to one intermediate representation |
| `phoenix.js` | apply a phoenix event: re-file a drifted subtree in bulk, in full or not at all |
| `derive.js` | regenerate the derived layer: plural browse trees, call numbers, resolution index |
| `migrate.js` | convert 2.x stores to 3.0 once: permanent IDs, rewritten citations, `--dry-run` prints the mapping |
| `subject.js` | look up every matching declared subject label or alias, with identity and status |
| `invoke.js` | call the shared versioned API from a bounded JSON request file |

The [shared API, terminal and MCP guide](payload/protocol/engine-interface.md)
documents four read-only operations: discovery, Subject lookup, ranked record
retrieval (`record.ask`) and Ontology/Knowledge preflight.
`unknown-knowledge-engine` calls the request-file CLI;
`unknown-knowledge-mcp` serves the same API over local stdio for an external
agent host. Both require explicit transport capacities. The API's `completed`
envelope means a native report returned, so consumers must still inspect its
native status and source-review obligations. The MCP server keeps one retrieval
index per root in memory. MCP clients can also read the shipped runtime loop
(`AGENTS.md`) and interface guide through fixed documentation resources,
without IDE access to repository files.

`node payload/engine/subject.js lookup <label...> [--locale value] [--context value] [--root repo] [--json]`
reads the selected installation's optional `subjects/registry.yaml`. It returns
all homonyms, including proposed, suppressed and retired metadata, without
granting query or assignment approval. Locale and context filters are exact;
unscoped aliases remain eligible. A valid search with no matches exits 0;
missing authority, invalid installation data and usage errors exit 2 with no
result on stdout. This read-only command never exits 1.

JSON reports `scope: declared-metadata` and `consistency: captured-model`, with
the namespace, identity/schema/normalizer versions and registry revisions.
`registryDigest` hashes the complete captured registry document, including
history. It is a registry-only digest: it does not certify Decision evidence,
the full installation or an atomic filesystem snapshot. An absent `subjects`
field means unknown; `subjects: []` means explicitly none.

### Exit codes are a contract

Validation surfaces use three codes, and agents ride them:

| Code | Means |
| --- | --- |
| `0` | the check ran and found nothing |
| `1` | the check ran and **found something** |
| `2` | the check **did not run** — an engine failure |

The distinction between `1` and `2` is the load-bearing one. An agent that reads
`1` quarantines the affected Concepts and continues. If a crashed command could
exit `1`, that agent would walk straight past a check that never happened. So a
crash always exits `2`, and a test enumerates every surface, forces a bug into
each, and proves it.

The resolver also accepts repeatable `--path` values for lossless filename
transport, for example `--path 'src/a,b.ts' --path 'src/my file.ts'`. Legacy
comma-separated `--paths` remains supported; mixing the forms fails with
exit 2. See the [complete-filename and safe programmatic invocation guide](payload/docs/README.md#reverse-lookup-for-complete-filenames).

The reverse audit is advisory: its findings are proposals for human review, and
never a gate. A human may opt in with `--fail-on-findings`, and that is never a
shipped CI default.

## Guarantees

- **The engine never executes your code** (D-000014). No `eval`, no importing your
  modules, no spawning your build. Parsing is lexical; the only subprocess is
  Git, for tracked-file navigation and raw snapshots of the index. Validation
  never advances a ref or changes the user's index or worktree.
- **No network, ever.** Nothing is uploaded, and nothing is fetched.
- **Deterministic.** Same tree in, byte-identical output out. Dates are
  injected, never read from the wall clock, so a report is reproducible from
  its inputs.
- **Nothing ships by omission** (D-000007). An explicit manifest lists every file
  `init` seeds; a file it does not name is never copied.

## Hooks — the protocol, enforced mechanically

Two POSIX-sh hooks seed under `hooks/`: `pre-commit` runs both whole-store
validators through `engine/commit-check.js` before a commit exists, and `reverse-lookup` invokes `engine/reverse-staged.js`
over your staged diff, so the knowledge governing the files you touched
surfaces without anyone remembering to ask. Each is a thin wrapper — it invokes
one engine command and exits with its code, unchanged — and neither reads a
bypass variable, because a hook with an off switch enforces nothing.

They **seed but do not install**: `init` never writes `.git/`, so wiring them is
your act, not the kit's. The seeded guide's
[commit gate section](payload/docs/README.md#commit-gate-opt-in) has the wiring
commands and the full contract: exit codes, the isolated index snapshot the
gate validates, rename and copy detection, what attribution prints and what is
refused.

## Seeded once, then owned

After `init`, the seeded directory has no relationship to this kit (D-000001).
There is no update channel and there never will be one. You own the engine, you
can read it, and you can change it — it is JavaScript, not a binary.

The seed stamps the kit version into `unknown-knowledge/kit.manifest.yaml`. That
stamp is a **birth certificate, not a dependency pin**: it records the schema
revision, extractor-kind set and fixture vintage the seed was born with. It
never implies an update channel — upgrading an existing seed is deferred by
design.

## Versioning

Semver, with the kit-specific meaning of MAJOR, MINOR and PATCH (D-000021)
stated at the top of [CHANGELOG.md](CHANGELOG.md).

## Reading further

- [CONTEXT.md](CONTEXT.md) — the domain glossary. Start here.
- [decisions/](decisions/) — the kit records its own decisions, in the same
  format it asks you to use. It eats its own cooking.
- [Migration guide](docs/migration-3.md) — converting 2.x stores to 3.0.
- [Retrieval gold data and benchmark](acceptance/retrieval/README.md) — the
  development-v2 and pilot judgments, the fixture builders and
  `benchmark.js`.
- [Contributing](CONTRIBUTING.md) — PR expectations and the three test tiers.
- [docs/publishing.md](docs/publishing.md) — release and supply-chain process
  (npm provenance, 2FA).

## License and contributing

Licensed under [Apache-2.0](LICENSE) (D-000020); redistribution carries the
[NOTICE](NOTICE) file. Contributions are welcome — especially new extractor
kinds, and field reports of anchors the extractors could not read. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the gate (parser + fixture + demo run,
D-000005) and PR expectations.

## Folder index

<!-- folder-index:start (generated by scripts/folder-index.js; do not edit) -->
| Entry | What it is |
| --- | --- |
| `.claude/` | Agent skills for working on this repository; a skill folder holds only its SKILL.md |
| `.github/` | CI and publish workflows and issue templates; GitHub would show a README here as the repository front page |
| [`acceptance/`](acceptance/README.md) | acceptance/ — the PRD §10 acceptance harness (KK-16) |
| [`cli/`](cli/README.md) | The npm package's command-line entry points |
| [`decisions/`](decisions/README.md) | The kit's own Decisions store |
| [`docs/`](docs/README.md) | Contributor documentation |
| [`fixtures/`](fixtures/README.md) | Acceptance fixtures and the shared canonical test fixture |
| `logs/` | The kit's own findings, misses and gaps logs, written by log-entry.js |
| `payload/` | Everything init seeds into a client repository, byte for byte; its index is cli/kit.manifest.yaml |
| [`scripts/`](scripts/README.md) | Repository maintenance scripts |
| [`tests/`](tests/README.md) | Engine and CLI tests |
| [`.gitignore`](.gitignore) | Ignores node_modules |
| [`AGENTS.md`](AGENTS.md) | Working on unknown-knowledge |
| [`CHANGELOG.md`](CHANGELOG.md) | Changelog |
| [`CONTEXT.md`](CONTEXT.md) | Context — unknown-knowledge |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Contributing to unknown-knowledge |
| [`LICENSE`](LICENSE) | Apache License 2.0 |
| [`NOTICE`](NOTICE) | Attribution notice that redistribution carries |
| [`_identity.yaml`](_identity.yaml) | The kit's own identity ledger: every allocated Decision ID |
| [`package-lock.json`](package-lock.json) | Locked dependency versions |
| [`package.json`](package.json) | Package manifest: version, bin entries, scripts and dependencies |
<!-- folder-index:end -->
