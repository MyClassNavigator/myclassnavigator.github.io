# Approved public-files manifest

This is the reviewed allowlist for the separate public demonstration workspace. [prepare-public-release.ps1](../scripts/prepare-public-release.ps1) writes to the clean sibling `MyClassNavigator-Release-Staging` directory by default; it is not a blanket copy of the development workspace.

## Public demonstration files

- `index.html`, `app.js`, `styles.css`, and `favicon.svg` — the dependency-free application and existing compass/Paper & Ink identity.
- `.nojekyll` — static GitHub Pages marker.
- `README.md` — the public product README with founder, route, copyright, and data disclosures.
- `docs/DATA-TRANSPARENCY.md` and this manifest — public release boundary documentation.
- No product screenshots are approved for this release. Existing audit captures remain private and are excluded from the public allowlist pending founder visual approval.
- `data/courses.json`, `data/offerings.json`, and `data/grade-distributions.json` — empty public demonstration datasets.
- `data/catalog-courses.json` — sanitized official catalog metadata for the isolated ENTR demonstration contexts; it contains no academic outcomes, instructor records, or restricted source data.
- `data/manifest.json` — sanitized metadata explaining that restricted source data is omitted.

## Explicitly excluded

- Original `Instructors.xlsx` or any instructor spreadsheet.
- Derived academic course, offering, professor, GPA, or grade-distribution records whose redistribution rights are unresolved.
- `AGENTS.md`, tests, private maintenance notes, source manifests, interview notes, research materials, credentials, environment files, logs, backups, archives, and personal information.
- The private `scripts/` directory, including the release-copy script and allowlist.
- The empty legacy `Nighthawk_Navigator_Data/` workspace folder.
- Any `.git` directory from either workspace.

## Approval status

The public workspace is a review candidate only. Founder approval is still required for the final screenshot set, contributor attribution, and any future academic-data redistribution. Consultant names remain private until spelling and publication consent are confirmed.
