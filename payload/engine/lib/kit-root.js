/**
 * Where the Kit lives under a repo root — the one authority (UCS-934).
 *
 * Every repo-root-taking surface asks this module two questions, and there is
 * exactly one answer to each: which directory holds the stores, and which
 * root-relative paths are KIT ZONE (kit-vendored data the reverse audit must
 * never propose concepts for — the map is never told to map itself).
 *
 * This used to be answered twice, with opposite tie-breaks: the loader
 * preferred the nested seeded dir, the reverse audit preferred the repo root.
 * A repo carrying both read as two different Stores depending on which surface
 * asked, which voids the single-health-model guarantee — the audit could
 * propose Concepts against one Store while preflight verdicted another.
 *
 * THERE IS NO TIE-BREAK, because the answer is not knowable. A repo carrying
 * BOTH a seeded kit dir and root-level stores is ambiguous in a way no rule
 * decides correctly:
 *
 *   - a client with a product `ontology/` who seeds a kit wants the NESTED one
 *   - a client who moved their stores to the root, leaving a stale seeded dir
 *     behind, wants the ROOT one
 *
 * Both repos look identical from here. Picking either silently reads one Store
 * and ignores the other — a confident wrong answer, which is the failure class
 * this engine exists to prevent. An explicit .unknown-knowledge.json selection settles this choice across all surfaces.
 * Without that selection, an ambiguous layout REFUSES: every surface
 * fails identically (exit 2) and names both candidates, rather than four
 * surfaces agreeing on one Store while the audit quietly reads the other.
 *
 * Unambiguous layouts resolve without ceremony: a seeded dir alone is the Kit
 * (the D-016 default `init` creates, and where the generated platform wrappers
 * point every agent); otherwise the repo root is, which is how the kit's own
 * repo eats its own cooking and how every engine test fixture is laid out.
 * Stores absent entirely is not an error: the loader reports missing-store
 * warnings and the audit proposes every anchor.
 */
import { readSourceFileSync, assertSourceBudget, SourceBudgetError } from './source-budget.js';
import { guardCapturedDocument, getDocumentBudgetUsage } from './document-budget.js';
import { statSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { EngineRefusal } from './engine-refusal.js';

/** The §9.1/D-016 seeded kit directory name. Renames are a later seam. */
export const KIT_DIR_DEFAULT = 'unknown-knowledge';

/** Versioned selection for repositories containing both supported layouts. */
export const KIT_LAYOUT_FILE = '.unknown-knowledge.json';

/** The human-confirmed survey boundary (§6), written at the kit root. */
export const SCOPE_FILE = 'survey-scope.yaml';

/** Client-zone suppression file (KK-27/D-013) — kit zone, at the kit root. */
export const SUPPRESSIONS_FILE = 'suppressions.yaml';

/** The three governed stores plus the fragment logs (§3, D-010). */
export const STORE_DIRS = Object.freeze(['ontology', 'knowledge', 'decisions', 'logs']);

/**
 * Kit zone when the stores live at the scan root itself. The seeded dir name
 * stays listed as belt-and-braces: a seeded DIRECTORY here would now refuse as
 * ambiguous before the zone is ever consulted, but a stray file by that name
 * is still kit-shaped and never product surface to propose concepts for.
 */
const KIT_ZONE_AT_ROOT = [...STORE_DIRS, '_identity.yaml', 'subjects', SCOPE_FILE, SUPPRESSIONS_FILE, KIT_DIR_DEFAULT];

const isDir = (path) => !!statSync(path, { throwIfNoEntry: false })?.isDirectory();

/**
 * A root identity authority identifies an installation even when it has only
 * shared subject metadata or Decisions. Without that marker, the artifact/world
 * stores remain the layout signal; a historical decisions/ directory alone
 * does not displace an explicitly seeded nested installation.
 */
const looksLikeStoreRoot = (root) => isDir(join(root, 'ontology')) || isDir(join(root, 'knowledge'))
  || !!lstatSync(join(root, '_identity.yaml'), { throwIfNoEntry: false })?.isFile();

/** A repo whose Kit cannot be identified — never resolved by guessing. */
export class AmbiguousKitLayout extends EngineRefusal {
  // Without this, `err.name` reads "Error" and a logged refusal hides which
  // failure it was — the exit-2 message should identify itself.
  name = 'AmbiguousKitLayout';
}

/**
 * Locate the Kit under a repo root.
 *
 * @param {string} root the repo root (`--root`), never the store dir
 * @returns {{ kitRoot: string, kitPrefixes: string[] }} the directory holding
 *   the stores, and the root-relative paths that are kit zone
 * @throws {AmbiguousKitLayout} when a seeded kit dir and root-level stores
 *   both exist, so no surface can know which Store is authoritative
 */
export function locateKit(root, { sourceBudget, documentBudget } = {}) {
  if (sourceBudget !== undefined) assertSourceBudget(sourceBudget);
  if (documentBudget !== undefined) getDocumentBudgetUsage(documentBudget);
  const selection = join(root, KIT_LAYOUT_FILE);
  const selectionStat = lstatSync(selection, { throwIfNoEntry: false });
  if (selectionStat) {
    if (!selectionStat.isFile()) throw new AmbiguousKitLayout(`${KIT_LAYOUT_FILE} must be a regular JSON file`);
    let config;
    try {
      config = JSON.parse(readSourceFileSync(selection, { sourceBudget, encoding: 'utf8' }));
    } catch (error) {
      if (error instanceof SourceBudgetError) throw error;
      throw new AmbiguousKitLayout(`${KIT_LAYOUT_FILE} could not be read as JSON: ${error.message}`, { cause: error });
    }
    if (documentBudget !== undefined) guardCapturedDocument(config, documentBudget, { phase: 'parsed-layout' });
    if (!config || Array.isArray(config) || Object.keys(config).length !== 1
      || !['.', KIT_DIR_DEFAULT].includes(config.kitRoot)) {
      throw new AmbiguousKitLayout(`${KIT_LAYOUT_FILE} must contain only "kitRoot", set to "." or "${KIT_DIR_DEFAULT}"`);
    }
    const kitRoot = join(root, config.kitRoot);
    if (!isDir(kitRoot)) throw new AmbiguousKitLayout(`${KIT_LAYOUT_FILE} selects a missing kit directory`);
    return { kitRoot, kitPrefixes: [...(config.kitRoot === '.' ? KIT_ZONE_AT_ROOT : [KIT_DIR_DEFAULT]), KIT_LAYOUT_FILE] };
  }
  const nested = join(root, KIT_DIR_DEFAULT);
  if (isDir(nested)) {
    if (looksLikeStoreRoot(root)) {
      throw new AmbiguousKitLayout(
        `two candidate kit roots under ${JSON.stringify(root)}: the seeded ${KIT_DIR_DEFAULT}/ and stores at the root itself. `
        + 'Which one is authoritative is not knowable from here, and guessing would let the reverse audit read a different '
        + 'store than the validators (PRD §4, single health model). Select the authoritative layout with .unknown-knowledge.json (kitRoot: "." or "unknown-knowledge"), or remove the stale one. Keep --root at the repository root.',
      );
    }
    return { kitRoot: nested, kitPrefixes: [KIT_DIR_DEFAULT] };
  }
  return { kitRoot: root, kitPrefixes: KIT_ZONE_AT_ROOT };
}

/** The store root alone, for surfaces that never scan for product anchors. */
export const locateKitRoot = (root, options) => locateKit(root, options).kitRoot;
