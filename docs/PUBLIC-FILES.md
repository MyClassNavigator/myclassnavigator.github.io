# Approved public-files manifest

This is the reviewed allowlist for the separate public release workspace. [prepare-public-release.ps1](../scripts/prepare-public-release.ps1) writes to the clean sibling `MyClassNavigator-Release-Staging` directory by default; it is not a blanket copy of the development workspace.

## Public release files

- `index.html`, `app.js`, `styles.css`, and `favicon.svg` - the dependency-free application and existing compass/Paper & Ink identity.
- `.nojekyll` - static GitHub Pages marker.
- `404.html` - GitHub Pages fallback that preserves clean paths by redirecting the requested route through the root application before the History API canonicalizes it.
- `README.md` - the public product README with founder, route, copyright, and data disclosures.
- `docs/DATA-TRANSPARENCY.md` and this manifest - public release boundary documentation.
- No product screenshots are approved for this release. Existing audit captures remain private and are excluded from the public allowlist.
- `data/courses.json` and `data/offerings.json` - sanitized historical course and instructor assignment records from the reviewed INEF0002687 source.
- `data/grade-distributions.json` - empty because no verified grade distributions are authorized for this release.
- `data/catalog-courses.json` - the existing limited catalog metadata subset, retained only as previously approved. The completed 2,646-course catalog, catalog-only index, descriptions, and requirement text remain private pending field-level redistribution approval.
- `data/manifest.json` - the public parser manifest, including the included and excluded field lists and historical-assignment disclosure.

## Explicitly excluded

- Original `Instructors.xlsx` or any instructor spreadsheet.
- Derived academic records outside the reviewed, field-limited course/instructor assignment export.
- CRNs, source-row identifiers, private workbook metadata, student information, grade distributions, and private correspondence.
- `AGENTS.md`, tests, private maintenance notes, source manifests, interview notes, research materials, credentials, environment files, logs, backups, archives, and personal information.
- The private `scripts/` directory, including the release-copy script and allowlist.
- The empty legacy `Nighthawk_Navigator_Data/` workspace folder.
- Any `.git` directory from either workspace.

## Approval status

The sanitized assignment export is conditionally eligible based on the reviewed source and correspondence, subject to final technical checks. The correspondence is not a formal redistribution license or university endorsement. Founder approval remains required for any future datasets, screenshots, or academic outcomes. Consultant names remain private until spelling and publication consent are confirmed.
