---
name: release
description: Release a new version to GitHub Packages from this machine - move changelog entries under a version, bump and tag, publish, push and create the GitHub release. Publishing only happens on explicit go-ahead.
argument-hint: '<patch|minor|major>'
disable-model-invocation: true
---

# Release

Bump: $ARGUMENTS (if empty, suggest one from the changelog and ask).

There is no release workflow: you publish from this machine. An npm version can't be reused once
published, so stop and ask before step 5.

## 1. Check the state

- `git status` is clean and the branch is `main` and up to date with its remote.
- `npm whoami --registry=https://npm.pkg.github.com` works. If not, ask the owner to run
  `npm login --scope=@theyockaman --auth-type=legacy --registry=https://npm.pkg.github.com`
  themselves; never handle their password or token.
- `CHANGELOG.md` has entries under **Unreleased**. If it's empty, list the commits since the last
  tag (`git log $(git describe --tags --abbrev=0)..HEAD --oneline`, or all commits if there is no
  tag) and draft entries for the user to confirm.
- Pick the bump with semver: breaking change → major (minor while below 1.0), new feature →
  minor, fix only → patch.

## 2. Verify

Run `npm run check`. Stop if it fails.

## 3. Update the changelog

Move the **Unreleased** entries under `## [x.y.z] - YYYY-MM-DD` (today's date), and leave an empty
`## [Unreleased]` above it. Commit: `git commit -am "Prepare vX.Y.Z"`.

## 4. Bump and tag

`npm version <patch|minor|major>`. This updates `package.json` and `package-lock.json`, commits
and creates the `vX.Y.Z` tag. Don't edit the version by hand.

## 5. Ask, then publish

Show the version, the changelog section and the commits being released. Only after an explicit
yes:

```bash
npm publish                 # to GitHub Packages; prepublishOnly runs npm run check again
git push --follow-tags
gh release create vX.Y.Z --title vX.Y.Z --notes "<the changelog section>"
```

Then show the package page: `https://github.com/theYockaman/webscraping-kit/pkgs/npm/webscraping-kit`.
