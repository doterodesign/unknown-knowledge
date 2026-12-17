---
name: folder-readme
description: Keep each folder's README.md index current. Use after adding, renaming, moving or deleting a file or folder in this repository, or when tests/folder-index.test.js or the CI "Folder indexes are current" step fails.
---

# Keep folder indexes current

Every folder has a `README.md` whose **Folder index** block lists the folder's
files and subfolders with one line each. `scripts/folder-index.js` writes the
block. Each line is read from the entry itself, so the index never holds a
fact of its own: you describe a file once, in the file.

## After adding, renaming, moving or deleting a file

1. Give a new file its one-line description where the script reads it:
   - Markdown: the first `# ` heading.
   - `.js`, `.mjs`, `.cjs`, `.yaml`, `.yml`: the first sentence of the leading
     comment. Say what the file is for, not which ticket added it.
   - Anything else (JSON, files with no comment syntax, governed store files
     you should not annotate): add `"path": "description"` under
     `descriptions` in `scripts/folder-index.json`.
2. Run `node scripts/folder-index.js`. It rewrites only the marked blocks and
   leaves the rest of each README alone.
3. Run `node scripts/folder-index.js --check`. Exit 0 means every index is
   current. Exit 1 lists each stale README and each entry without a
   description; fix those and repeat from step 2.
4. Commit the changed READMEs with the change that caused them.

## After adding a folder

Add `"path": "Title"` under `titles` in `scripts/folder-index.json`, then run
the script; it creates the folder's `README.md` with that title. Add prose
above the block if the folder needs explaining.

Some folders must not contain a README: fixture trees that tests read as
stores, `payload/` (it is seeded into client repositories byte for byte and
indexed by `cli/kit.manifest.yaml`), hashed evaluation data, `decisions/entries` (its index is
`decisions/_catalog.yaml`) and `.github` (GitHub would show a README there as
the repository front page). List such a folder under `unindexed` with one line
saying what it holds; that line appears in its parent's index. A key ending in
`/*` covers every child of a folder.

## Rules

- Never edit between the `folder-index:start` and `folder-index:end` markers.
  Change the file's heading or comment, or `scripts/folder-index.json`, and
  rerun the script.
- Do not remove a folder from `unindexed` to make a check pass; a README inside
  a fixture or the payload changes what tests and clients receive.
- A deleted file needs no cleanup beyond rerunning the script. Remove its
  `descriptions` entry if it had one.
