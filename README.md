# SPOT — Student Portal UI Redesign

An **independent, unofficial interface concept** for the University of Manchester's SPOT student portal.

## Goal
Improve SPOT's visual hierarchy, spacing, navigation and discoverability **without proposing changes to the university's backend or academic policies**. The interface combines a calm, minimalist layout with subtle purple-and-gold visual references to Manchester's branding.

## Preview
Open `index.html` in a browser. This is a static frontend prototype; no login, university services, or student data are required.

## Structure
- `index.html` — page shell and navigation
- `styles.css` — responsive interface styling
- `app.js` — frontend rendering and interactions
- `data.js` — **fictional** example student/course/assessment data
- `overview-top.css` / `overview-top.js` — Overview top section: profile, year switch, semester tabs and module chips in one card; deadlines with date blocks and readable assessment names (full code on hover).
- `results-styles.css` — switchable Course results designs; choose with `data-results` on `<html>` in `index.html` (`cards`, `expand` or `table`; currently `expand`). `results-styles.js` adds the initials, expand button and grade-band tile used by `expand`, and the column headers and credits cells used by `table`.
- `bold-layout.css` — Manchester layout on desktop (top navigation, purple header band, colourful module tiles) and the midnight-navy dark mode. Loaded after `modern-skin.css`; remove its `<link>` to switch it off.
- `modern-skin.css` — modern visual theme (UoM purple/gold, Plus Jakarta Sans, light sidebar, soft cards). Loaded last; remove its `<link>` in `index.html` to switch it off. Changes appearance only.
- `future-planner.js` / `future-planner.css` — course planner, opened from **My courses**: browse optional modules by year and press Plan; the module goes into "My plan" under its year and its prerequisites are added to their own year, labelled "Prerequisite for ...". Most prerequisite links are illustrative examples (see the `PREREQS` table) and must be replaced with official requirements.

## Integration considerations
The demo dataset is deliberately separate from rendering logic so an authorised university developer could replace it with a vetted adapter to the existing PHP/backend data. **This is not plug-and-play integration:** the actual SPOT templates, API contracts, accessibility requirements, institutional design guidelines and authentication model would need to be reviewed with university maintainers.

## Safety and status
- No real student records, credentials, cookies, or authenticated page HTML are included.
- All course codes, grades, names, deadlines and assessment details are fictional.
- This is **not** an official University of Manchester product and is not endorsed by the university.
- Current version: initial frontend design prototype. Further review and testing needed.
