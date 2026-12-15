# MyClassNavigator data transparency

## Public release boundary

The public release contains a sanitized, field-limited export of historical course and instructor assignment relationships reviewed under UNG institutional data request `INEF0002687`. The source workbook, its `notes` worksheet, and private correspondence remain outside the public workspace and Git history.

The October 12, 2026 correspondence states that the responding institutional research contact was not aware of restrictions on public display. That statement is not a formal redistribution license, copyright assignment, or university endorsement.

## Available and unavailable information

- Historical course codes, source-listed titles, source-listed teaching departments, Spring/Summer/Fall 2026 terms, and source-listed instructor names are available for search.
- The private v0.3.0 candidate relates the independent 2026-2027 undergraduate catalog to those historical records by normalized course code. The full 2,646-code catalog remains private and is not claimed as public coverage.
- Catalog descriptions, credit-hour strings, and catalog requirement classifications are imported privately for validation. Their redistribution remains conditional; the code-only public candidate does not add the full catalog or new catalog wording.
- These are recorded historical teaching assignments, not current availability, enrollment, confirmed distinct sections, or future teaching commitments.
- CRNs, source-row identifiers, private workbook metadata, student information, and the original correspondence are excluded.
- GPA, Grade Distribution, Student Experience, and review data are unavailable for real records because no verified outcomes are included in this release.
- The About experience and `/demo/sample` use fictional values for interface demonstration only and remain isolated from real profiles.
- Unavailable data remains labeled unavailable; no fictional grades or reviews are assigned to real professors.
- The completed workbook was validated privately against its contents: 27 catalog pages, 2,649 listings, 2,646 unique master course codes, three alternate listings, CIS 3130, and CHEM 3541. The separately named audited workbook is byte-identical and also reconciles to 2,646 codes; no distinct 2,546-course workbook was found. This source-identity discrepancy remains private and blocks public catalog coverage claims until clarified.

## Processing and routing

The public parser reads only the allowlisted sanitized JSON files. Clean pathname routes are handled by the History API, while `404.html` returns a requested GitHub Pages route to the root application so refreshes can resolve the same route without retaining a hash fragment. Existing hash URLs are redirected to their clean equivalents.

## Public project disclosure

MyClassNavigator is an independent, student-built project and is not officially affiliated with or endorsed by the University of North Georgia.

See [PUBLIC-FILES.md](./PUBLIC-FILES.md) for the approved file boundary.
