# Course planning and submission locations

The planner appears above enrolled modules in **My courses**. It is a personal shortlist, stored in this browser under `spot-course-plan-v1`; it does not change enrolled modules, historical results, or university records.

`catalogue.js` contains all 52 units on the university's published BSc Computer Science course page when checked on 27 October 2026. The public page currently serves the **2027-entry example curriculum**, not a verified 2026/27 programme specification. Availability may change. The catalogue includes the non-COMP options listed for this degree.

Each module's `prerequisites` is deliberately `null` until verified. This means **unknown**, not no prerequisites. Use an empty array only for a verified absence of requirements. For verified all-of dependencies, supply module codes, for example `prerequisites: ["COMPxxxxx", "COMPyyyyy"]`, and retain the official source and applicable academic year in the data. Do not flatten alternative (A OR B), co-requisite, grade-threshold, programme, or consent requirements into this simple all-of list; those require an extended requirement schema before enabling eligibility checks.

The **Try prerequisite example** button provides four explicitly fictional units. Saving the Year 3 example highlights both Year 2 prerequisites and their shared Year 1 prerequisite. Removing a choice recalculates the dependency graph and preserves dependencies still needed by other choices. Automatic prerequisite highlights are derived from the saved choices, so saving/restoring a choice restores its dependency chain. Example choices are temporary and separate from the university shortlist.

Assessment rows accept `submissionLocations: ["Canvas", "GitLab"]` or `["Canvas", "Gradescope"]`. These are rendered as `Canvas + GitLab` and `Canvas + Gradescope`. No platform assignments were inferred for existing assessments. Missing data displays **Not specified**. Both the Overview inline assessment table and the My courses detail table use the same renderer.

Before using this as official academic guidance, the university must supply the current prerequisite rules and assessment submission locations. No eligibility or enrolment claims are made by this prototype.
