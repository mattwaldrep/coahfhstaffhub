# Tasks
- [x] Add one-tap Mark Contacted on collapsed care rows, preserving messaging; three contact tests and synthetic browser success/failure/mobile checks passed. No real pastoral records read or written.
- [x] Add Order Of Service button (Staff Meeting Sunday section) that downloads a branded, two-page-max congregation PDF from the upcoming PCO plan; four tests passed, signed-in preview download verified and both pages inspected.
- [x] Default the Meeting tab to today/next Wednesday; nine date tests passed, signed-in December 2 heading and previous/upcoming/next navigation verified with private content and writes blocked; build OK.
- [x] Add manual Spotify version search and selection to the Sunday playlist review; three tests passed, signed-in real Spotify search/select/skip verified in the review control without replacing the playlist.
- [x] Restore Google Tasks completion sync: corrected scheduled destination and missing vault credential, verified published sync returns 200 without account errors; shared hidden/completed pagination reconciler and meeting open/minute/focus refresh added. 21 tests passed. Signed-in refresh succeeds, but full meeting section verification was blocked by its loading state.
- [x] Correct past/future meeting event and Sunday review windows; 21 tests passed, build OK, signed-in navigation verified date subtitles and actual calendar request windows with private meeting content shielded. Existing live notes were not read or changed.
- [x] Fix staff meeting event note saving; reproduced 42P10, added a non-partial conflict index, verified signed-in save/reload and visible failure message, restored original note; 24 tests passed and build OK.
- [x] Add PCO-style Feeds filter to the beta calendar (collapsible, grouped by feed type with sub-arrows); signed-in preview verified Community Groups filtering shows only CG events. Seven server tests passed; build OK.
- [x] Make the beta calendar tag filter section collapsible; signed-in preview verified collapsed by default, expand/collapse, selected-tag summary, and clear.
- [x] Add No room needed and Needs childcare to beta event details; 20 tests passed, signed-in save/reopen verified, original settings restored, build OK.
- [x] Pull Planning Center rooms into the beta event room dropdown; 14 tests passed and signed-in selection/save/reload verified, original selection restored; no PCO bookings changed.
- [x] Allow beta event owner reassignment independently of the PCO owner; 11 tests passed and signed-in save/reload verified, then original ownership restored.
- [x] Correct individual PCO Calendar tag loading; verified six standalone tags appear and selection/clearing works while signed in. Seven tests passed; build OK.
- [x] Apply the flagged dependency security update; patched DOMPurify installed and finding cleared.
- [x] Rename Sunday section and remove its core value slot.
- [x] Add optional Announcement 3 to the meeting section and Planning Center push.
- [x] Verify active channels, optional-slot completion counts, and PCO filtering with source checks; app build passed. Live saving and PCO push were not exercised.- [x] PCO Calendar phase 1-2: read-only pull + beta view at /calendar/pco with tag filters, 1/3/6/12 months.
- [x] Verify the new PCO Ministry and Serve Teams tags appear as beta calendar filters.
- [x] PCO Calendar phase 3: occurrence-linked checklists, templates, comments, assignments, due dates, and Google Tasks push; signed-in test confirmed saving, completion, comments, automatic Google push status, and cleanup. Six permission/date tests passed; app validation passed.
- [x] PCO Calendar phase 4: PCO view is now the main calendar at /calendar (/calendar/pco redirects); old calendar is read-only at /calendar/archive; staff meeting picker, meeting event lists, dashboard Next 7 days, exports, and the public calendar all read PCO; planning cycles retired (pages, sidebar, cron hooks removed, tables deprecated). Registrations import queue left in place pending Matt's decision. Signed-in preview verified; typecheck and 24 tests passed.
- [x] PCO beta filters inverted to exclusion-based (all on by default, click to hide) with per-user saved default view; verified signed-in (hide feed/tag, persist after reload, reset).
- [x] Events Slide: save to the PCO service type files, replacing earlier Hub slides (user chose "Replace the last one")

- [x] Retire Finance navigation and page while preserving Cash Giving, Annual Planning budgets, and stored history; signed-in menu and old-bookmark redirect verified; 14 Cash Giving tests passed.
- [x] Discipleship Pathway at /pathway: five-stage board with Macro/Micro lanes, drag and arrow moves, person drawer with dated notes/prayer/milestones and move history, name/stage/track filters; staff + full elders; people from the elder care list. Six rule tests passed; signed-in preview add/move/filter/note/remove verified with redacted names, test person removed. Single-church; no congregation fields or filters.

- [x] Allow stage-only pathway placement and optional track assignment/removal; nine rule tests passed and synthetic signed-in checks verified adding, clearing tracks, moving stages, reload, and Deploy restrictions. No real pastoral records changed.
