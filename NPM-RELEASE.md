# NPM release

Publish exactly one unscoped package: `bubblgum`. Internal workspace names remain unchanged and are bundled, not published separately.

Run Node 22+, npm ci, npm run build, npm test, npm run typecheck -w ui/web, then node scripts/prepare-npm.mjs. The release check workflow stages a single tarball in .npm-release. The default version follows ui/web; override with BUBBLGUM_VERSION.

Consumers install `bubblgum` and import components from its root and styles from `bubblgum/css`. Motion, shapes, tokens and fonts have subpath exports. All agent skills are included under node_modules/bubblgum/skills without browser runtime imports.

## Release gates

- Confirm the unscoped name and version are available and authenticate with npm.
- Preserve Apache 2.0, existing third-party notices and the font OFL.
- Inspect the single tarball for declarations, CSS, font assets, skills and absence of internal workspace dependencies.
- Test installation in clean React 18 and 19 apps, including subpath imports, type resolution, numeric glyph assets and production bundling.
- Publish the verified tarball only after all checks pass.

Staging locally does not publish anything. The trusted-publishing workflow runs when the Web package manifest or publish workflow changes on main, on manual dispatch, or when a GitHub release is published. It checks the public npm version list and skips versions that already exist; only an unpublished version proceeds through the complete release preparation and publish steps.
