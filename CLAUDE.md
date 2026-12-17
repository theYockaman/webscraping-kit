# Claude Code notes

@AGENTS.md

## Skills for this repo

Project skills live in `.claude/skills/`. Use them for these jobs instead of improvising:

- `/add-api`: add a function or class to the public API, or add a new entry point.
- `/add-cli-command`: add a command to the CLI.
- `/release`: prepare a release (changelog, version bump, tag). Only runs when asked.

## Working here

- Read `AGENTS.md` above before changing code. It is the source of truth for conventions; update
  it, not this file, when a convention changes.
- After any change, run `npm run check` and show the result. If it fails, fix the cause; never
  loosen a lint rule, test, or tsconfig flag to get it green.
- Keep `README.md` in step with the code: the usage examples, the scripts table and the project
  layout should describe what is actually there.
- Don't commit, push, tag or publish unless asked.
