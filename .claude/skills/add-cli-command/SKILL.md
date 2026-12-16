---
name: add-cli-command
description: Add a command or option to the package's CLI (src/cli/run.ts) with help text and tests. Use when changing what the command-line tool does.
argument-hint: '<command and what it does>'
---

# Add a CLI command

Task: $ARGUMENTS

The CLI is a thin layer over the library. Put the real logic in the library (use the `add-api`
skill if it doesn't exist yet), then call it from the CLI.

## Steps

1. **Logic in `src/cli/run.ts` only.** Add a `case '<command>':` branch to the `switch`. It
   returns `{ code, out }`; it must not touch `process`, `console` or call `process.exit`.
   `src/cli/index.ts` stays as is.
2. **Options**: add them to the `parseArgs` `options` object (`type: 'boolean' | 'string'`, a
   `short` alias if useful). Remember `parseArgs` is strict: unknown flags throw, and
   `src/cli/index.ts` prints the message and exits 1.
3. **Bad input**: return `{ code: 1, out: '<what was wrong>.\n\n' + HELP }`.
4. **Help text**: add the command and any options to `HELP`, keeping the columns aligned.
5. **Async work**: `run` is synchronous. If the command needs `await`, make `run` async, update
   `src/cli/index.ts` to `await` it, and update existing tests to `await run(...)`.
6. **Tests** in `tests/cli.test.ts`: success output, exit code, and each error path.
7. **Docs**: add an example to the CLI section of `README.md`, and a line under **Unreleased** in
   `CHANGELOG.md`.

## Verify

Run `npm run check` (it also runs the built binary with `--version`). Then try the real binary:

```bash
node dist/cli/index.js <command> <args>
node dist/cli/index.js --help
```

Show both outputs.
