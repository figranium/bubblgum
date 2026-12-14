# NPM release preparation

Preserve existing @bubblgum imports. Confirm ownership of the npm scope before publishing; no registry credentials or publishing automation are configured.

Run Node 22+, npm ci, npm run build, npm test, npm run typecheck -w ui/web, then node scripts/prepare-npm.mjs. The manual NPM release check workflow performs these checks and uploads tarballs when successful. Staging keeps local workspace references and the lockfile unchanged; staged manifests replace file dependencies with exact release versions.

Packages: @bubblgum/tokens, @bubblgum/shapes, @bubblgum/motion, @bubblgum/ui-web, @bubblgum/sans, @bubblgum/skills.

## Release gates

- Confirm Shapes and Skills licensing with the owner; Shapes has no declared license and staging deliberately stops there. Skills stays private until approved. Preserve MIT notices and the font OFL.
- Confirm Sans version and all package versions are unused on npm.
- Inspect npm pack contents, including declarations, CSS, font assets and license notices.
- Test all tarballs together in a clean external React 18 and React 19 application, including explicit import '@bubblgum/ui-web/css'. Verify font loading, numeric glyph assets, motion, type resolution and production bundling. The library build extracts CSS; consumers must import it.
- Confirm package scope ownership and configure npm trusted publishing before any actual release.
- Publish dependencies before dependents only after approval and successful verification.

The staging script and workflow are initial preparation, not proof of a successful build or registry readiness. Nothing is published by either.
