---
name: release
description: Prepare a new npm release - move changelog entries under a version, bump the version and create the tag. Pushing and publishing only happen on explicit go-ahead.
argument-hint: '<patch|minor|major>'
disable-model-invocation: true
---

# Prepare a release

Bump: $ARGUMENTS (if empty, suggest one from the changelog and ask).

Pushing the tag and publishing can't be undone, so
stop and ask before step 5.

## 1. Check the state

- `git status` is clean and the branch is `main` and up to date with its remote.
- `CHANGELOG.md` has entries under **Unreleased**. If it's empty, list the commits since the last
  tag (`git log $(git describe --tags --abbrev=0)..HEAD --oneline`) and draft entries for the user
  to confirm.
- Pick the bump with semver: breaking change → major (minor while below 1.0), new feature →
  minor, fix only → patch.

## 2. Verify

Run `npm run check`. Stop if it fails.

## 3. Update the changelog

Move the **Unreleased** entries under `## [x.y.z] - YYYY-MM-DD` (today's date), and leave an empty
`## [Unreleased]` above it. Commit: `git commit -am "Prepare vX.Y.Z"`.

## 4. Bump and tag

`npm version <patch|minor|major>`. This updates `package.json` and `package-lock.json`, commits
and creates the `vX.Y.Z` tag. The release workflow fails if the tag and `package.json` disagree,
so don't edit the version by hand.

## 5. Ask, then push

Show the version, the changelog section and the commits being released. Only after an explicit
yes:

```bash
git push --follow-tags
```

GitHub Actions is off on this repo, so the Release workflow won't run. Publishing is by hand, to
GitHub Packages, and needs its own explicit yes:

1. The owner logs in themselves (never handle their token):
   `npm login --scope=@theyockaman --auth-type=legacy --registry=https://npm.pkg.github.com`.
2. `npm publish` (runs `npm run check` first; `publishConfig.registry` points at GitHub Packages).
3. `gh release create vX.Y.Z --notes "<the changelog section>"`.
