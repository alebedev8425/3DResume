# Journey boundary

The résumé page calls `useScrollJourney` with its main element. It reads the section positions and publishes a target from 0 to 1 along with the active section. The scene reads both values from a ref.

When a disclosure or resize moves the sections, the mapping adds a waypoint at the current progress and anchors later scrolling around it. Editing text and résumé entries keeps working through the same section IDs. Add a new ID to the hook's section list when adding a top-level section.
