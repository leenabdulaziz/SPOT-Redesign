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
- `future-planner.js` / `future-planner.css` — course planner, opened from **My courses**: choose optional modules for future years on the left; "My plan" on the right shows each planned module with the chain of prerequisites it needs, which were added automatically and which the student already takes. Most prerequisite links are illustrative examples (see the `PREREQS` table) and must be replaced with official requirements.

## Integration considerations
The demo dataset is deliberately separate from rendering logic so an authorised university developer could replace it with a vetted adapter to the existing PHP/backend data. **This is not plug-and-play integration:** the actual SPOT templates, API contracts, accessibility requirements, institutional design guidelines and authentication model would need to be reviewed with university maintainers.

## Safety and status
- No real student records, credentials, cookies, or authenticated page HTML are included.
- All course codes, grades, names, deadlines and assessment details are fictional.
- This is **not** an official University of Manchester product and is not endorsed by the university.
- Current version: initial frontend design prototype. Further review and testing needed.
