---
name: bump-patch
description: Release a Corgi Lesson Tracker patch on request by incrementing the latest published GitHub release's patch number and tagging origin/main.
---

# Bump patch

Run from the Corgi Lesson Tracker repository root only when the user requests a patch release. Creating or editing this skill does not request a release. Stop on any failure.

1. Use a clean worktree on `main` or detached at `origin/main`. Confirm `git status --porcelain` is empty, run `git fetch origin main --tags`, then save `release_commit=$(git rev-parse origin/main)`. Stop if `git rev-parse HEAD` differs from that commit. Never stash or commit unrelated work.
2. Read the latest published GitHub release. If the lookup fails or there is no release, stop and report it. The first release is a separate step described in the README. Never infer the previous release from `package.json` or local tags.

   ```sh
   release_tag=$(gh release view --json tagName --jq '.tagName')
   ```

3. Require a stable `vMAJOR.MINOR.PATCH` tag and increment only the patch number.

   ```sh
   next_tag=$(node -e '
     const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(process.argv[1]);
     if (!match) throw new Error("Expected release tag vMAJOR.MINOR.PATCH");
     console.log(`v${match[1]}.${match[2]}.${BigInt(match[3]) + 1n}`);
   ' "$release_tag")
   ```

4. Confirm both `git tag --list "$next_tag"` and `git ls-remote --refs origin "refs/tags/$next_tag"` succeed with empty output. If the tag exists, stop and report the conflict. Never replace a tag or skip a version.
5. Tag the verified commit and push only that tag. The Release workflow sets the app version from the tag, signs and notarizes the disk image, and publishes the GitHub release. Leave the package files and branches unchanged. Do not run `npm publish` or create a separate release.

   ```sh
   git tag "$next_tag" "$release_commit" &&
   git push --no-follow-tags origin "refs/tags/$next_tag"
   ```

6. Verify that `git ls-remote --refs origin "refs/tags/$next_tag"` returns the same object ID as `git rev-parse "refs/tags/$next_tag"`. Report the previous version, new version and push result. A successful push starts the build and does not confirm publication.

If the push or verification fails, preserve the local tag and report the failure and known remote state. Check origin before retrying the same tag. Never force-push, delete the tag or bump again to recover.
