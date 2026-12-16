# MyClassNavigator

## A reimagined course registration experience, built around how students actually make decisions.

**Built by Students. Made for Students.**

Your academic navigator.

[Live Demo](https://myclassnavigator.github.io/) · [Interactive Pitch](https://myclassnavigator.github.io/about) · [Sample Profile](https://myclassnavigator.github.io/demo/sample) · [Founder's LinkedIn](https://www.linkedin.com/in/vytdo/)

> The public prototype uses clean History API routes with a GitHub Pages `404.html` fallback. It contains sanitized historical assignment records and a clearly isolated fictional DEMO.

## About

MyClassNavigator is an independent, student-built academic navigation platform bringing student experiences and historical academic outcomes together.

The project is independent and is not officially affiliated with or endorsed by the University of North Georgia.

## Product identity and value proposition

MyClassNavigator simplifies the research behind course registration. The goal is to make the information students need clear, direct, easy to understand, and free to explore. Students choose the direction that fits their own priorities.

- **Simplicity is our competitive edge.** Reduce information overload instead of adding features for their own sake.
- **Navigator Pins are our signature differentiator.** Pin professors while researching courses and compare their available information in one place without losing course context. Keep this temporary comparison experience simple and distinct from saved My Navigator bookmarks.
- **Built from the student perspective.** Course registration is a problem we experience ourselves. Student feedback and real registration decisions guide what we build, what we simplify, and what we leave out.

## Two perspectives. One informed decision.

Student Experience gives context around workload, teaching style, difficulty, and whether students would take a class again. Average GPA and Grade Distribution show historical academic outcomes when compatible verified records are available. They remain separate perspectives so students can decide what matters to them.

## Current features

- Historical course and instructor search across the reviewed Spring, Summer, and Fall 2026 assignment records.
- Clean course, professor, About, Journal, results, and fictional DEMO routes with legacy hash links redirected to their clean equivalents.
- DEMO search with Search by Course and Search by Professor modes, suggested searches, autocomplete, keyboard navigation, and isolated fictional professor profiles.
- Course and professor profiles with scope-aware tabs and unavailable-data states.
- Separate Student Experience and Average GPA perspectives.
- Device-local My Navigator saves and bounded in-memory Navigator Pins.
- Responsive layouts, keyboard interactions, browser history, and reduced-motion handling.

## Data transparency

- The public release contains a sanitized export of historical course and instructor assignment relationships from UNG institutional data request `INEF0002687`.
- The export contains course codes, source-listed titles, teaching departments, terms, and instructor names. It excludes the original workbook, CRNs, source-row identifiers, student information, private correspondence, and grade distributions.
- These records describe historical recorded teaching assignments, not current availability, enrollment, confirmed sections, or future teaching commitments.
- About and `/demo/sample` values are fictional interface demonstrations and are never attached to real professors.
- Real GPA, Grade Distribution, Student Experience, and review data remain unavailable unless separately verified and authorized.
- Unavailable information is labeled as unavailable rather than invented.

See [DATA-TRANSPARENCY.md](./docs/DATA-TRANSPARENCY.md) and [PUBLIC-FILES.md](./docs/PUBLIC-FILES.md) for the release boundary.

## Founder

**Vy Do**<br>
Founder & Product Developer<br>
[LinkedIn](https://www.linkedin.com/in/vytdo/)

## Technology

HTML, CSS, and JavaScript. The application is dependency-free and does not require a build step.

## Copyright and usage

Copyright (c) 2026 Vy Do.

All rights reserved with respect to original MyClassNavigator materials owned by the author.

Third-party materials remain subject to their respective ownership and licensing terms.

This is not an open-source software release.

---

Built by Students.<br>
Made for Students.
