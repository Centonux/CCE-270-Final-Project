# Zachariah — prompt log

Copied from the archived combined log at [00_Planning/prompts.md](../00_Planning/prompts.md). Original entry numbers, wording, timestamps and outcomes are preserved. Timestamps use Mountain Time with the recorded UTC offset.

Original author labels `zbaird17` and `zbaid17` are retained and treated as the same contributor (confirm with Zachariah). Entries 5–15 were already grouped in the source; verbatim prompts and individual receipt times are unavailable in that record.

## Entry 4

- **Date/time:** 2026-12-01 12:01:33 -07:00
- **Entered by:** zbaird17
- **Prompt:** Read `spec.md`. Don't write any code. Help us finish the spec so it's ready to build. Provide the full text to paste and include the prompt log as well.
- **Changed:** Prepared replacement text for `spec.md` and this prompt-log entry. The spec captures the confirmed hotseat turn structure, wood/brick/steel materials, last-tower-standing objective, and no-trajectory-preview rule. Proposed balance and timing values are marked for review.
- **Worked:** Pending. The repository files were not directly editable in this session; the replacement text was provided for manual paste and review.

## Entries 5–15

- **Date/time:** 2026-12-01 12:04:43 -07:00
- **Entered by:** zbaird17
- **Prompts summary:** Help troubleshoot why VS Code cannot commit my current changes from the GitHub repository workspace. Do not assume I cloned the repository; preserve my existing edits. VS Code was not saving the prompts, so this entry was copied and added manually
- **Changed:** Diagnosed that the repository is open as `Centonux/CCE-270-Final-Project [GitHub]` in a virtual workspace. Logs showed the local Git scan found zero repositories, the GitHub Repositories provider reported a GitHub Enterprise host-resolution error, and the commit failed with `No working content for created or changed commit operation` even though staged changes appeared. The user is signed in and had already saved and retried several times. Continuing locally failed, and no Codespaces option was available. No repository files were changed.
- **Worked:** No. The commit remains unresolved. Committing through GitHub’s web editor was suggested but not attempted.

## Entry 16

- **Date/time:** 2026-12-01 12:15:54.715 -07:00
- **Entered by:** zbaird17
- **Prompt:** Read `spec.md`. Don't write any code. Add a Validation plan section with at least three test cases (exact inputs and expected outputs), property checks, and edge cases.
- **Changed:** Reviewed `00_Planning/spec.md` and prepared a Validation plan with five exact test cases, property invariants, and edge cases. No repository code was changed.
- **Worked:** Yes. The plan was approved for implementation in the specification.

## Entry 17

- **Date/time:** 2026-12-01 12:17:06.008 -07:00
- **Entered by:** zbaird17
- **Prompt:** Edit `spec.md` to show that draft.
- **Changed:** Added the Validation plan section to `00_Planning/spec.md`, including five test cases, property checks, and edge cases.
- **Worked:** Yes. The specification now contains the validation plan and its diff passed whitespace and placeholder checks.

## Entry 18

- **Date/time:** 2026-12-01 12:23:04.970 -07:00
- **Entered by:** zbaird17
- **Prompt:** Edit `prompts.md` to reflect those changes and commit.
- **Changed:** Added Entries 16 and 17 to `00_Planning/prompts.md`, validated the planning changes, and committed the specification and prompt log.
- **Worked:** Yes. The planning files pass validation and are ready to commit.

## Entry 19

- **Date/time:** 2026-12-03 11:37:23.754 -07:00
- **Entered by:** zbaid17
- **Prompt:** Pull any new changes and updates.
- **Changed:** Fetched `origin` and fast-forwarded `main` to `6fd4dd4`, updating `00_Planning/spec.md` while preserving local edits.
- **Worked:** Yes. The local branch is up to date with `origin/main`.

## Entry 20

- **Date/time:** 2026-12-03 11:39:09.220 -07:00
- **Entered by:** zbaid17
- **Prompt:** Add a section to the spec called Stages, and plan about 5 or 6 stages to build the app.
- **Changed:** Added a six-stage MVP implementation plan to `00_Planning/spec.md`.
- **Worked:** Yes. The spec contains six sequential stages.

## Entry 21

- **Date/time:** 2026-12-03 11:41:10.184 -07:00
- **Entered by:** zbaid17
- **Prompt:** Separate the budget/points from the tower building.
- **Changed:** Split tower building and budget/points into separate stages while keeping the plan at six stages.
- **Worked:** Yes. The spec distinguishes placement from affordability and budget charging.

## Entry 22

- **Date/time:** 2026-12-03 11:47:35.022 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now build stage 1.
- **Changed:** Created the offline browser app foundation, screen layouts, match state and turn flow, starter towers, and start/restart/rematch/menu transitions.
- **Worked:** Yes. Browser checks verified the match flow, responsive layout, and local/offline loading.

## Entry 23

- **Date/time:** 2026-12-03 13:05:13.802 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make it look less high-tech and more like a fun game. And get rid of that logo in the top-left corner.
- **Changed:** Reworked the UI with a warm palette, rounded cards, and a playful arena; removed the FIELDWORKS logo from all screens.
- **Worked:** Yes. Browser checks confirmed the logo was absent and the screens remained responsive.

## Entry 24

- **Date/time:** 2026-12-03 13:15:12.714 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make it slightly more medieval-looking.
- **Changed:** Added parchment tones, serif headings, copper-and-gold accents, and castle silhouettes while retaining the playful style.
- **Worked:** Yes. The menu and match screens rendered successfully in the browser.

## Entry 25

- **Date/time:** 2026-12-03 13:27:19.043 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the structural members not just be blocks, but beams and columns that will use a more advanced physics engine.
- **Changed:** Replaced starter blocks with a wooden frame of two beams and two columns, added rectangular rigid-body geometry and fixed-joint data, and updated the spec for Stage 4 physics-engine integration.
- **Worked:** Yes. Browser checks verified matching frames, member/joint counts, and the turn flow.

## Entry 26

- **Date/time:** 2026-12-03 13:42:02.868 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make sure you are always updating the prompts.md log with everything I ask you to do. Update AGENTS.md to tell youself to always do that.
- **Changed:** Added entries for the requests since Entry 18 and strengthened the logging rule in `00_Planning/AGENTS.md`.
- **Worked:** Yes. All requests since Entry 18 are now logged separately, and the instruction requires logging every user prompt.

## Entry 27

- **Date/time:** 2026-12-03 15:06:07.837 -07:00
- **Entered by:** zbaid17
- **Prompt:** Rename the game to “Angry Bards” and add two angry bards facing each other in the title, as a funny “Angry Birds” rip-off. The user selected “Mad Bards” as the original title when offered a non-infringing alternative.
- **Changed:** Renamed the game to `Mad Bards` and added original, distinct human troubadour artwork with lutes and angry expressions framing the title.
- **Worked:** Yes. Browser checks verified the title, two original characters, match header, mobile layout, and absence of browser errors.

## Entry 28

- **Date/time:** 2026-12-03 15:44:25.810 -07:00
- **Entered by:** zbaid17
- **Prompt:** I don't see the bards.
- **Changed:** Added the original troubadour illustration to the match and game-over title headers as well as the main menu.
- **Worked:** Yes. Browser checks confirmed two bards appear in the match and game-over headers, with no mobile horizontal overflow.

## Entry 29

- **Date/time:** 2026-12-03 15:49:53.816 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the bards look a bit better. Make the mandolins bigger, and give them bigger/slightly more elaborate troubador hats.
- **Changed:** Enlarged and detailed the mandolins and expanded the hats with decorative bands, pins, and fuller feathers. Corrected the document title and spec to consistently say `Mad Bards`.
- **Worked:** Yes. Desktop and 375px responsive browser checks confirmed both bards render in the match header, with no horizontal overflow or browser errors.

## Entry 30

- **Date/time:** 2026-12-03 16:04:19.172 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make all the typeface be slightly more medieval-looking, but still easily readable.
- **Changed:** Applied a readable old-style serif stack throughout the interface, including form controls, and documented the typography direction in the spec. The stack uses locally available fonts and adds no network dependency.
- **Worked:** Yes. Browser checks confirmed consistent typography across headings, body text, buttons, and inputs, with no overflow at desktop or mobile sizes.

## Entry 31

- **Date/time:** 2026-12-03 16:07:29.469 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the opening screen even more medieval. Use scrollwork and a fancier font.
- **Changed:** Added a mirrored vector scrollwork divider between the bards and title, and used Harrington for the opening title with readable serif fallbacks. Updated the visual-style spec.
- **Worked:** Yes. Desktop and mobile browser checks confirmed the decoration and title render without overflow or browser errors.

## Entry 32

- **Date/time:** 2026-12-03 16:08:51.148 -07:00
- **Entered by:** zbaid17
- **Prompt:** Get rid of the subtitle. It sounds so AI generated.
- **Changed:** Removed the opening-screen tagline and its unused styling, and documented that the main menu should not show a subtitle.
- **Worked:** Yes. Browser checks confirmed the subtitle is absent, the main menu remains responsive, and the match still opens without browser errors.

## Entry 33

- **Date/time:** 2026-12-03 16:11:09.229 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the menu on the right look like a scroll or piece of parchment.
- **Changed:** Restyled the match setup panel with aged parchment coloring, paper texture, and rolled scroll ends. Updated the visual-style spec.
- **Worked:** Yes. Desktop and mobile browser checks confirmed the parchment panel remains legible and fits without horizontal overflow.

## Entry 34

- **Date/time:** 2026-12-03 16:52:18.065 -07:00
- **Entered by:** zbaid17
- **Prompt:** Looks good. Commit and push these changes
- **Changed:** Committed and pushed the stage-one game and medieval menu.
- **Worked:** Yes. Committed and pushed as `cc3a56b`.

## Entry 35

- **Date/time:** 2026-12-03 17:03:49.906 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now build stage 2, the tower building feature.
- **Changed:** Added a half-unit snapping grid, beam/column and material selection, placement validation, member joints, and placement feedback. Updated the Stage 2 specification and corrected validation coordinates to avoid the starter frame.
- **Worked:** Yes. Browser checks verified valid grounded and connected placements, material rendering, and rejection of overlapping, out-of-bounds, and unsupported placements. The build grid is limited to the active player and hidden during the fire phase.

## Entry 36

- **Date/time:** 2026-12-03 19:06:49.194 -07:00
- **Entered by:** zbaid17
- **Prompt:** [spec.md] Make the building mechanics and physics match this closely, but without the earthquake shake table or moment frames.
- **Changed:** Updated the specification and implemented brace placement/editing, local Matter.js physics, cannon impacts, and settled tower state. Kept the half-unit grid, existing member sizes, materials, and starter towers; omitted floor masses, shake-table behavior, and moment frames. Corrected Matter.js constraint anchors to use the engine's world-axis offsets.
- **Worked:** Yes. Browser checks verified member editing, brace placement, a no-impact settling shot that preserves the starter frame and brace lengths, and a 45-degree/50-percent impact that settles and advances the turn without browser errors.

## Entry 37

- **Date/time:** 2026-12-03 20:21:33.596 -07:00
- **Entered by:** zbaid17
- **Prompt:** Find a way to put this image somewhere in the opening menu. And replace the bards by the title with this and the same with a different color.
- **Changed:** Added the supplied public-domain troubadour painting as a framed opening-menu illustration. Replaced the title bards with two inward-facing copies of the supplied cartoon troubadour in purple and green, using local transparent image assets; updated the visual spec and validation plan.
- **Worked:** Yes. Browser checks confirmed all local images load, the title artwork appears on the menu and match header, and desktop/mobile layouts have no horizontal overflow.

## Entry 38

- **Date/time:** 2026-12-03 20:32:28.394 -07:00
- **Entered by:** zbaid17
- **Prompt:** It's not letting me place the points to set the position and lengths of the members. See if you can fix that.
- **Changed:** Updated the Stage 2 spec and replaced one-click fixed-size placement with two snapped endpoints for beams and columns at any angle. Added a 0.5 ft minimum length, endpoint markers, a live length preview, validation feedback, and Escape cancellation.
- **Worked:** Yes. Browser checks verified diagonal beam and column placement, the live length label, minimum-length rejection without losing the first point, Escape reset, and no browser errors.

## Entry 39

- **Date/time:** 2026-12-03 20:39:24.304 -07:00
- **Entered by:** zbaid17
- **Prompt:** Remove the beam/column/brace selector. All 3 should be the same thing, just placed atdifferent angles by thr user
- **Changed:** Replaced the three type choices with one Member tool, converted every placed and starter piece to the same solid rectangular member, and connected the starter diagonals with pinned joints. Removed brace-specific placement, editing, rendering, and physics behavior; updated the spec.
- **Worked:** Yes. Browser checks verified only Select and Member tools remain, all six starter pieces render as members, arbitrary-angle placement and member move/delete work, and the Matter.js turn flow completes without browser errors.

## Entry 40

- **Date/time:** 2026-12-03 20:49:53.049 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make is so you each take a turn building, then each take a turn firing.
- **Changed:** Updated the match flow so both players build before either fires, then both fire before Player 1 starts the next round. Updated the stage plan, turn-order requirements, validation case, and simulation message.
- **Worked:** Yes. Browser validation confirmed Player 1 build → Player 2 build → Player 1 fire → Player 2 fire → Player 1 build in round 2, with no browser errors.

## Entry 41

- **Date/time:** 2026-12-03 22:41:26.468 -07:00
- **Entered by:** zbaid17
- **Prompt:** Move the tower to be lower and add more space to build. Remove the box that explains the build mechanics
- **Changed:** Expanded each build area to 5 feet of vertical grid space, lowered the towers within the arena, and removed the mechanics explainer card. Updated the specification and prompt log.
- **Worked:** Yes. Browser checks verified the taller grid and top-edge pointer mapping, both shots resolve, the explainer card is gone, and desktop/mobile layouts have no horizontal overflow or browser errors.

## Entry 42

- **Date/time:** 2026-12-04 07:54:36.432 -07:00
- **Entered by:** zbaid17
- **Prompt:** Change the scale so each square is 2 feet and the max height is 20.
- **Changed:** Updated the build areas to 20 by 20 feet, retained 0.5-foot snapping, distinguished 2-foot major grid squares, and aligned pointer and physics coordinates with the expanded arena. Updated the scale requirements and validation case in the spec.
- **Worked:** Yes. Browser checks verified 2-foot major spacing, 0.5-foot placement, 20-by-20-foot build areas, rejection above the 20-foot ceiling, the alternating build/fire turn sequence, and responsive layout without browser errors.

## Entry 43

- **Date/time:** 2026-12-04 08:24:47.741 -07:00
- **Entered by:** zbaid17
- **Prompt:** Remove the build instructions, put one bard on each side of the title, and use the username `zbaid17` instead of the real name in the prompt log.
- **Changed:** Removed the build-instruction text, positioned one bard on each side of the title on the menu, match, and game-over screens, updated the spec, changed prior author labels to `zbaid17`, and updated the logging guidance to prefer requested usernames.
- **Worked:** Yes. Browser checks verified the title is flanked at desktop and mobile widths, the build panel has no instructions, the application has no horizontal overflow or browser errors, and author labels use the requested username.

## Entry 44

- **Date/time:** 2026-12-04 08:35:26.882 -07:00
- **Entered by:** zbaid17
- **Prompt:** Fix this menu. Get rid of the big troubador on the right.
- **Changed:** Removed the large historical troubadour portrait from the main menu and let the flanked title artwork use the available width. Updated the spec and prompt log.
- **Worked:** Yes. Desktop and mobile browser checks confirmed the portrait is absent, the title bards remain on either side, and the menu has no horizontal overflow or browser errors.

## Entry 45

- **Date/time:** 2026-12-04 09:43:23.760 -07:00
- **Entered by:** zbaid17
- **Prompt:** Allow me to place members not connected from the floor or other members, even if they'll fall once the physics happen
- **Changed:** Removed the ground-or-tower support requirement while preserving bounds, overlap, and contact-joint validation. Updated the spec to allow disconnected members and require them to fall under gravity.
- **Worked:** Yes. Browser checks placed a disconnected member without adding joints, confirmed it fell 284 pixels to the ground during the later physics simulation, and found no browser errors or false match defeat.

## Entry 46

- **Date/time:** 2026-12-04 11:20:18.013 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now build stage 3. Add mateirals costs for the tower, and a way to earn money by destroying the opponents tower, as well as by reaching a certain tower height
- **Changed:** Updated the Stage 3 specification and implemented persistent 1,000-point wallets, material prices and placement charges, affordability feedback, a one-time 200-point reward for reaching 10 feet, and a 300-point reward for defeating the opponent. Added wallet, price, reward, and final-balance displays.
- **Worked:** Yes. Browser validation confirmed exact material deductions, unaffordable placement rejection without charge, height rewards on placement and movement only once, wallet carryover and rematch reset, and the victory payout/final balances. Desktop and mobile views had no browser errors or horizontal overflow.

## Entry 47

- **Date/time:** 2026-12-04 11:28:53.341 -07:00
- **Entered by:** zbaid17
- **Prompt:** Rename points to coins, and add a spot that shows how many coins each player has
- **Changed:** Renamed the economy unit and player-state balance field to coins, updated the spec and all economy messages, and added a coin-balance display to each player's panel.
- **Worked:** Yes. Browser checks confirmed both players' balances update independently, costs and rewards use coins throughout the interface, and desktop/mobile match and result screens have no horizontal overflow or browser errors.

## Entry 48

- **Date/time:** 2026-12-04 11:33:38.842 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make it so the brick has to be placed vertically in a wall, while allowing the wood and iron (change steel to iron) to be any angle.
- **Changed:** Renamed steel to iron in the material selector, render styles, physics properties, state validation, and spec. Added vertical-only validation for brick placement and left wood and iron angle unrestricted.
- **Worked:** Yes. Browser checks accepted vertical brick and angled wood/iron, rejected horizontal brick without charging coins, showed iron with its material styling, and found no browser errors or mobile overflow.

## Entry 49

- **Date/time:** 2026-12-04 11:36:48.929 -07:00
- **Entered by:** zbaid17
- **Prompt:** I can't see the place where it displays the coins. Make sure to add that
- **Changed:** Replaced the small wallet labels on the player panels and build panel with a prominent two-player coin scoreboard above the arena. The active player's balance is highlighted, and the spec now identifies this scoreboard as the persistent match display.
- **Worked:** Yes. Browser checks showed both starting balances on desktop and mobile, verified the scoreboard updates to 460 and 1,000 coins after purchases, confirmed the balances remain visible when the active player changes, and found no horizontal overflow at 375 pixels.

## Entry 50

- **Date/time:** 2026-12-04 11:41:05.580 -07:00
- **Entered by:** zbaid17
- **Prompt:** Add a cool medieval coin logo by the coin value
- **Changed:** Added an original decorative SVG coin emblem beside scoreboard balances, material prices, final balances, and the victory payout. Updated the spec to retain the written coin units and use the emblem for displayed coin values.
- **Worked:** Yes. Browser checks showed the emblem beside both player balances and all three material prices without changing their readable coin labels or causing desktop horizontal overflow.

## Entry 51

- **Date/time:** 2026-12-04 11:43:55.484 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the brick wall look thicker
- **Changed:** Made brick members render 1.75 times thicker than wood and iron, including the placement ghost, while preserving the shared collision thickness and physics. Updated the spec to document the visual-only treatment.
- **Worked:** Yes. Browser checks confirmed the placed vertical brick member renders visibly thicker than a wood member and that the preview uses the same brick styling.

## Entry 52

- **Date/time:** 2026-12-04 11:49:57.062 -07:00
- **Entered by:** zbaid17
- **Prompt:** Have it automatically seelct the member tool when a material is selected
- **Changed:** Selecting wood, brick, or iron now switches to the Member tool and clears stale selection or pending endpoints. Updated the spec and material-placement validation case.
- **Worked:** Yes. Browser check switched from Select to Member after choosing brick, then placed a vertical brick member successfully and deducted its cost.

## Entry 53

- **Date/time:** 2026-12-04 11:58:42.061 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the actual build space bigger. Move the coins and player names to the top line with the title and menu buttons, and move the done building button to the right of the materials, making that whole bottom area a single line
- **Changed:** Enlarged the desktop build-grid display, moved each player name and balance into the match header beside the title and action buttons, and placed Done Building at the right of the material controls in a single desktop toolbar. Narrow layouts wrap the toolbar responsively.
- **Worked:** Yes. Browser checks placed a member at the expected 2-foot length on the larger grid, confirmed the desktop header and toolbar alignment, and found no horizontal overflow at 375 pixels.

## Entry 54

- **Date/time:** 2026-12-04 12:05:40.920 -07:00
- **Entered by:** zbaid17
- **Prompt:** Get rid of 'Build Phase" on the bottom and make the one above the build area bigger
- **Changed:** Removed the lower Build phase heading, enlarged the phase badge above the arena, and updated the spec.
- **Worked:** Yes. Browser checks confirmed only the larger upper build-phase badge remains and the build controls stay visible.

## Entry 55

- **Date/time:** 2026-12-04 12:11:04.855 -07:00
- **Entered by:** zbaid17
- **Prompt:** Consolidate a lot of these diplays. Get rid of where it says player 1's turn. Remove where it says the yard. Mover the player 1 1,000 coins to replace where it says Player 01 on the build area. Do the same with the player 1 stuff
- **Changed:** Moved both players' names and coin balances into their arena panels in place of the generic player numbers, and removed the separate turn sentence and The Yard label. Kept the turn number and phase badge.
- **Worked:** Yes. Browser checks showed both player balances in their panels, confirmed the active badge moves to Player 2 after Player 1 finishes building, found no separate wallet display or removed labels, and found no horizontal overflow from 375 to 1280 pixels.

## Entry 56

- **Date/time:** 2026-12-04 12:12:42.274 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now move BuildPhase and Turn 1 to the top row, between the Angry Bards and Restart
- **Changed:** Moved the turn and phase indicators into the match header between the title and match actions. On narrow screens, they wrap to a centered row below the title and actions.
- **Worked:** Yes. Browser checks confirmed the indicators share the desktop header row and wrap cleanly on narrow screens, with no horizontal overflow from 375 to 1280 pixels.

## Entry 57

- **Date/time:** 2026-12-04 12:25:36.684 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now expand the build space a bit more. Have it be a bit more zoomed in during the build phase, then zoom out to show some distance between the towers during the firing stage
- **Changed:** Zoomed the tower scenes in during build and out during fire and simulation, with responsive sizes. Updated the spec with the phase-based zoom behavior.
- **Worked:** Yes. Browser checks confirmed desktop scenes scale from 340 pixels during build to 250 during fire/simulation, responsive views remain overflow-free, and a 2-foot member still places at the expected length and cost.

## Entry 58

- **Date/time:** 2026-12-04 12:32:44.748 -07:00
- **Entered by:** zbaid17
- **Prompt:** MKake the brick ghost point always snap the vertical
- **Changed:** Brick end-point previews now lock to the start point's x-coordinate, and placement uses the same constrained point. Updated the spec and brick-preview validation case.
- **Worked:** Yes. Browser checks moved the cursor diagonally and confirmed the ghost stayed at x = 4 feet with a 2-foot vertical preview; placement succeeded for 180 coins.

## Entry 59

- **Date/time:** 2026-12-04 12:44:43.626 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the brick redder and the wood lighter so they're easy to tell apart. Add a more brick-like texture to the brick
- **Changed:** Lightened wood to a golden finish and gave brick a deeper red running-bond mortar pattern. Updated the spec and material appearance validation case without changing collision geometry.
- **Worked:** Yes. Browser visuals show clearly distinct wood and brick colors, and the placed brick displays staggered joints and mortar lines.

## Entry 60

- **Date/time:** 2026-12-04 12:57:54.595 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the ghost preview thicker so you can more easily see what you're placing
- **Changed:** Increased placement ghost thickness to 0.32 feet for all materials and documented that this visual-only change preserves placed member geometry.
- **Worked:** Yes. Browser checks confirmed 0.32-foot ghosts for wood, brick, and iron; brick retains its 1.75-times visual scale, while a placed 2-foot wood member remains 0.22 feet thick and costs 100 coins.

## Entry 61

- **Date/time:** 2026-12-04 13:01:08.346 -07:00
- **Entered by:** zbaid17
- **Prompt:** Get rid of the parts that say "a two player tower smasher" and the 3 text boxes under the title on the opening screen
- **Changed:** Removed the opening-screen tagline and three numbered guidance boxes, along with their unused styling. Updated the main-menu spec and validation case.
- **Worked:** Yes. Browser checks at desktop and 375-pixel widths confirmed the title and setup form remain visible, the removed elements are absent, and there is no horizontal overflow.

## Entry 62

- **Date/time:** 2026-12-04 13:22:03.266 -07:00
- **Entered by:** zbaid17
- **Prompt:** Put the title on a shield like a coat of arms only on the title menu
- **Changed:** Added a gold-edged green coat-of-arms shield behind the main-menu title only. Updated the spec to keep match and game-over title lockups unshielded.
- **Worked:** Yes. Browser checks confirmed the shield at desktop and 375-pixel widths, no horizontal overflow, and no shield treatment on the match title.

## Entry 63

- **Date/time:** 2026-12-04 13:25:16.480 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the shield bigger to fit the whole title logo
- **Changed:** Expanded the main-menu shield to enclose the title, both flanking troubadours, and decorative rule.
- **Worked:** Yes. Browser checks confirmed the full logo fits inside the shield at desktop and mobile widths; there is no horizontal overflow, and the match title remains unshielded.

## Entry 64

- **Date/time:** 2026-12-04 13:33:48.080 -07:00
- **Entered by:** zbaid17
- **Prompt:** Don't change the relative positions of the troubadors and title on the shield. have it be one consistent logo when the screen size changes
- **Changed:** Scaled the title, troubadours, shield, and decorative rule from shared container-relative dimensions, removing breakpoint-specific logo sizing.
- **Worked:** Yes. Browser checks at 1280-pixel and 375-pixel widths confirmed consistent relative placement, no horizontal overflow, and no shield on the match title.

## Entry 65

- **Date/time:** 2026-12-04 18:52:33.301 -07:00
- **Entered by:** zbaid17
- **Prompt:** Move the fire button to the right
- **Changed:** Placed the Fire button to the right of the angle and power controls on wide screens; on narrow screens it appears below them, aligned right.
- **Worked:** Yes. Browser checks at 1280-pixel and 375-pixel widths confirmed the button position and no horizontal overflow.

## Entry 66

- **Date/time:** 2026-12-04 19:35:52.381 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now build stage 4, the cannons and projectiles. Make sure to make it very medieval
- **Changed:** Added a wheeled timber-and-bronze cannon with live angle aiming, a brief muzzle flash, and a metallic projectile launched from the cannon muzzle. Set Matter.js gravity to 32.2 ft/s² converted to the 36-SVG-units-per-foot world, and updated Stage 4's specification.
- **Worked:** Yes. The `45`-degree/`50`-percent acceptance shot visibly moved the defender's tower, resolved, and advanced the phase. Browser tests also fired from both player sides, confirmed live barrel aiming and muzzle-launched projectiles, and found no trajectory preview. At 375-pixel and 1280-pixel viewports there was no horizontal overflow; an isolated Matter.js test confirmed the gravity conversion.

## Entry 67

- **Date/time:** 2026-12-04 19:39:52.406 -07:00
- **Entered by:** zbaid17
- **Prompt:** The cannon should be on your side to shoot the opponents' tower. The cannon should be black, like iron.
- **Changed:** Moved the cannon to the active player's arena and changed its finish to iron black; updated Stage 4 requirements and acceptance criteria.
- **Worked:** Yes. Browser tests confirmed the cannon appears only in the active player's arena for both players, its barrel renders iron-black, and the cannonball appears in the opponent's arena. The mobile viewport had no horizontal overflow.

## Entry 68

- **Date/time:** 2026-12-04 19:46:58.549 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make it so you can actually see the cannonball in its trajectory from the cannon to the other tower. Add a sort of wood mount for the cannon, so the axis it rotates on is above the wheels. Make the wheels wood-colored
- **Changed:** Added a live cross-arena cannonball display, an elevated timber pivot mount, and wood-colored wheels; updated the Stage 4 visual and firing requirements.
- **Worked:** Yes. Browser tests confirmed the ball starts at the active cannon's muzzle and moves toward the opponent's tower for both firing directions, remains visible on mobile, and shows no predicted path. The raised pivot is above the wooden wheels, and the 375-pixel viewport has no horizontal overflow.

## Entry 69

- **Date/time:** 2026-12-04 19:50:18.713 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the timber sections of the cannon cover a bit of the sides so it looks more build-in
- **Changed:** Added raised timber cheeks that overlap the barrel around its pivot to seat it into the carriage; updated the Stage 4 visual requirements.
- **Worked:** Yes. Browser checks confirmed both wooden cheeks overlap the iron barrel in the firing view; the cannonball remains visible in flight, the shot resolves and advances, and mobile has no horizontal overflow.

## Entry 70

- **Date/time:** 2026-12-04 19:54:29.642 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the wheelbase of the cannon longer so the wheels are separated.
- **Changed:** Increased the shared wheel spacing and widened the timber carriage base to support the longer wheelbase; updated the Stage 4 visual requirements.
- **Worked:** Yes. Browser validation reached the firing view and confirmed the wheels render at -30 and +30 SVG units with the widened carriage base.

## Entry 71

- **Date/time:** 2026-12-04 20:05:17.046 -07:00
- **Entered by:** zbaid17
- **Prompt:** Add some good fracture mechanics to the build elements so the cannon can do real damage. And the preview ofthe brick is showing up outside the build area and horizontal. so fix that.
- **Changed:** Added material-scaled, cumulative cannon impact damage with visible cracking and member fracture; corrected brick preview transforms and clipped/hidden previews outside the active build area. Updated the spec.
- **Worked:** Yes. Browser checks confirmed the brick preview is vertical, clipped to the build area, hidden when the pointer leaves, and can place a vertical brick member. A default 45°/50% shot fractured and removed a wood member; controlled impacts also showed lower damage for brick and iron than wood.

## Entry 72

- **Date/time:** 2026-12-04 20:12:59.743 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make an animation for it to splinter apart and leave pieces on the ground, rather than disappear
- **Changed:** Replaced instant member removal with three material-colored splinters that scatter and settle in Matter.js, then persist as non-buildable ground debris for the rest of the match. Updated the fracture requirements.
- **Worked:** Yes. Browser tests confirmed fractured wood splits into three visible debris pieces, settles at ground level, and persists into later turns; subsequent shots continue advancing the match.

## Entry 73

- **Date/time:** 2026-12-04 20:21:57.780 -07:00
- **Entered by:** zbaid17
- **Prompt:** The builder is being weird and not letting me connect members. Also, make it so you pay to shoot, can shoot multiple times, and more power costs more coins
- **Changed:** Fixed snapped-endpoint connections near existing member endpoints, added a per-shot fee that scales with power, and allowed consecutive paid shots until the player ends their firing turn or cannot afford another shot.
- **Worked:** Yes. Browser tests confirmed a snapped near-corner member now connects while parallel overlaps remain rejected. Firing at 100% and then 50% charged 250 and 150 coins, respectively; the player could fire again before ending the phase, and mobile showed no horizontal overflow. Reducer checks blocked a 250-coin shot with only 200 coins.

## Entry 74

- **Date/time:** 2026-12-04 20:25:51.893 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make the cost of the builidng materials scale with amount placed, not a fixed sum.
- **Changed:** Changed material prices to per-foot rates, calculate each member's cost from its snapped length, and show both the rate and live placement total.
- **Worked:** Yes. Browser checks verified per-foot rates and live preview totals; 0.5-, 2-, and 4-foot wood members cost 25, 100, and 200 coins, and the sample 2.83-foot iron member costs 368 coins. Placing the three wood members left the expected 675-coin balance.

## Entry 75

- **Date/time:** 2026-12-04 20:26:04.993 -07:00
- **Entered by:** zbaid17
- **Prompt:** Review our chat and revise the prompts log to include date and time on each of the prompts you have entered. Edit AGENTS to tell yourself to do that going forward.
- **Changed:** Added date/time fields to the prompt log, labeled historical timestamp fallbacks, recorded the previously omitted commit-and-push prompt, and updated `00_Planning/AGENTS.md` to require timestamps for future entries.
- **Worked:** Yes. Verified every numbered prompt entry and the grouped historical record has a date/time field.

## Entry 76

- **Date/time:** 2026-12-04 20:50:18.917 -07:00
- **Entered by:** zbaid17
- **Prompt:** Now add a little troubador character on each side that you have to keep alive to win.
- **Changed:** Added purple and green troubadours beside the towers with visible alive/fallen status. A direct cannonball hit, falling member, or fracture splinter kills the defender; only troubadour death ends the match and awards the winner 300 coins. Updated the specification and validation cases.
- **Worked:** Yes. Browser checks verified direct hits from both firing directions, falling-member and splinter kills, tower collapse without a troubadour hit continuing the match, the victory payout, rematch reset, and no mobile horizontal overflow.

## Entry 77

- **Date/time:** 2026-12-04 21:05:34.673 -07:00
- **Entered by:** zbaid17
- **Prompt:** Make them like 3 tmies as tall
- **Changed:** Scaled the arena troubadour artwork and collision sensor to three times their previous width and height while preserving proportions and ground alignment.
- **Worked:** Yes. Browser checks confirmed both arena characters render at 144 by 186 SVG units (previously 48 by 62), with 66 by 114-unit sensors (previously 22 by 38), and no horizontal overflow at the available desktop viewport.

## Entry 78

- **Date/time:** 2026-12-04 21:07:42.183 -07:00
- **Entered by:** zbaid17
- **Prompt:** Get rid of the "troubador safe" label
- **Changed:** Removed the safe-status row while troubadours are alive; kept the fallen indicator and accessible alive/fallen labels.
- **Worked:** Yes. Browser checks confirmed no safe label or status row for living characters, and the fallen label and accessible state remain when a character is fallen.

## Entry 79

- **Date/time:** 2026-12-04 21:09:30.678 -07:00
- **Entered by:** zbaid17
- **Prompt:** Allow the troubador to be moved around during the build phase
- **Changed:** Added drag movement for the active player's troubadour anywhere within their build area, kept the artwork in bounds, persisted its position across turns, and moved the physics sensor with it.
- **Worked:** Yes. Browser checks verified live dragging, turn ownership, no coin charge, movement bounds, turn persistence and reset, and the sensor at the saved position.

## Entry 80

- **Log-record time:** 2026-12-04 21:28:19 -07:00
- **Entered by:** zbaird17
- **Prompt:** During the build phase, if the mouse is slightly outisde the boundary, it should count it as being right at the edge so you can still place members. Also, have it show the price of the member rather than the length as you place it, and make the font readable. And to get the height bonus, the tower needs to be connected, not just have one piece up there. And make sure the troubajors have gravity and physics
- **Changed:** Clamped near-edge placement pointers before snapping, changed the live ghost to a readable price-only label, restricted the height reward to ground-connected pinned-joint components of at least two members, and added shot-time troubadour physics with saved position and rotation. Updated the specification and acceptance cases.
- **Worked:** Yes. Browser checks confirmed 0.4-foot overshoot clamps and places while 0.6-foot overshoot is rejected, the edge label stays fully visible at 16 CSS pixels, isolated members do not earn the height reward, connected structures earn it once, and a falling troubadour lands alive with its final position saved.

## Entry 81

- **Log-record time:** 2026-12-04 21:28:19 -07:00
- **Entered by:** zbaird17
- **Prompt:** Clarification: run troubadour physics only during shot simulations; falling or landing alone should not kill them, while the existing cannonball and moving-debris death rules remain.
- **Changed:** Kept build-phase troubadour movement physics-free, applied gravity and collisions only during shots, and retained hit-based death rules while making ground landing nonlethal.
- **Worked:** Yes. A controlled shot simulation moved the troubadour from 8.25 feet to ground level, kept it alive, and persisted the clamped final position.

## Entry 82

- **Date/time:** 2026-12-04 21:33:39.369 -07:00
- **Entered by:** zbaird17
- **Prompt:** The trajectories seem off. They aren't following the line they should when they come out of the cannon
- **Changed:** Preserved the displayed trajectory's launch angle while mapping it across the arena and compensated for the first fixed physics step's gravity impulse. Updated the firing requirements and acceptance test.
- **Worked:** Yes. Browser tests confirmed the first displayed segment starts at the muzzle and follows the selected angle from both sides at 45 degrees and from Player 1 at 22 degrees.

## Entry 83

- **Date/time:** 2026-12-04 22:29:39.495 -07:00
- **Entered by:** zbaird17
- **Prompt:** Build stages 5 and 6.
- **Changed:** Passed killed-player indices from physics into match resolution, completed simultaneous-death draws with no victory payout, restricted match results to troubadour survival, and added the draw acceptance case. Adjusted the fracture-splinter test setup to intersect the simulated shot.
- **Worked:** Yes. Browser checks verified draw and winner results/payouts, rejected results while both characters live, nonlethal tower collapse, material-scaled damage and fracture splinters, the 20-degree direct-hit result, turn/economy flow, local-only loading, keyboard Escape, and no mobile overflow.

## Entry 84

- **Date/time:** 2026-12-05 11:37:57.672 -07:00
- **Entered by:** zbaird17
- **Prompt:** Make this end-game screen look more medieval, like an illuminated manuscript
- **Changed:** Reframed the game-over card with layered vellum, ornamental red/blue/gold borders, an illuminated initial, and a framed tower miniature. Kept the result accessible and adjusted the layout for mobile.
- **Worked:** Yes. Browser screenshots confirmed the manuscript treatment at desktop and mobile widths; the result heading remains accessible and neither viewport overflows horizontally.

## Entry 85

- **Date/time:** 2026-12-05 11:47:32.641 -07:00
- **Entered by:** zbaird17
- **Prompt:** Replace the word troubadour with abrd
- **Changed:** Replaced “troubadour” with “abrd” in the end-game winner/draw copy and tower accessibility labels while leaving gameplay terminology unchanged.
- **Worked:** Yes. Browser checks confirmed winner and draw result copy and accessible labels use “abrd”; the match screen keeps its existing terminology.

## Entry 86

- **Date/time:** 2026-12-05 11:50:20.861 -07:00
- **Entered by:** zbaird17
- **Prompt:** I meant bard, not abrd
- **Changed:** Corrected the end-game winner/draw copy, tower accessibility labels, and specification wording to use “bard”.
- **Worked:** Yes. Browser checks confirmed both winner and draw screens use “bard” and no longer contain “abrd” or “troubadour” in their end-game copy or accessible labels.

## Entry 87

- **Date/time:** 2026-12-05 11:53:00.792 -07:00
- **Entered by:** zbaird17
- **Prompt:** Get rid of the starting tower. And fix the trajactories, since the ball seems to be hitting something that isn't there
- **Changed:** Removed the prebuilt tower members and joints, aligned projectile simulation and rendering in shared arena coordinates, removed projectile air resistance to match the ballistic launch calculation, and updated the specification and this log.
- **Worked:** Yes. Browser checks confirmed both players start with empty towers, a Player 1 shot at 45 degrees and 50 percent power hit and damaged a visible target frame, and a reverse-direction simulation damaged its target frame.

## Entry 88

- **Date/time:** 2026-12-05 13:16:50.710 -07:00
- **Entered by:** zbaird17
- **Prompt:** Check if there have been any changes by other contributors, and pull those changes
- **Changed:** Fetched `origin` and confirmed local `main` matches `origin/main`; no incoming changes were available to pull. Added this prompt-log entry.
- **Worked:** Yes. The worktree was clean before logging, and there were no commits from other contributors pending.

## Entry 89

- **Date/time:** 2026-12-05 19:17:33.990 -07:00
- **Entered by:** zbaird17
- **Prompt:** They always die each time. Give them more coins to build or make the materials cheaper, and maybe add a health bar so the bards cam last a bit longer.
- **Changed:** Updated the specification and game with 1,500 starting coins, lower material rates, 5 HP per bard, and visible accessible health meters. Limited each physical collision source to one HP loss per shot to prevent one projectile from rapidly draining health through repeated contacts.
- **Worked:** Yes. Browser checks verified the new balances and prices, one HP lost per direct-hit shot across five shots, health persistence, defeat at 0 HP, the victory payout, rematch reset, and no health loss from a fall/landing alone.

## Entry 90

- **Date/time:** Log-record time (clarification receipt time not retained): 2026-12-05 19:34:11 -07:00
- **Entered by:** zbaird17
- **Prompt:** Clarification response: apply both economy changes, start each player with 1,500 coins, use material rates of 40/70/100 coins per foot, and set each bard's health to 5 HP.
- **Changed:** Implemented the selected economy values and persistent 5-HP bard health, with accessible in-match meters.
- **Worked:** Yes. Browser checks confirmed 1,500 starting balances, 40/70/100-coin material rates, five-hit survival/defeat behavior, and health reset on rematch.

## Entry 91

- **Date/time:** 2026-12-05 19:38:01.777 -07:00
- **Entered by:** zbaird17
- **Prompt:** Make them get more money with each new build phase
- **Changed:** Added a 500-coin stipend for both players at the start of each new build phase after the first round, with a visible status message; updated the specification and validation cases.
- **Worked:** Yes. Browser checks confirmed the stipend is applied once after Player 2 ends firing, accumulates across rounds, and does not apply between the two players' build turns or during firing.

## Entry 92

- **Date/time:** Log-record time (clarification receipt time not retained): 2026-12-05 19:41:22 -07:00
- **Entered by:** zbaird17
- **Prompt:** 500
- **Changed:** Used 500 coins as the per-player build-phase stipend.
- **Worked:** Yes. Reducer checks confirmed both players receive exactly 500 coins at each new build phase and restart resets balances to 1,500 coins.

## Entry 93

- **Date/time:** 2026-12-05 20:07:48.729 -07:00
- **Entered by:** zbaird17
- **Prompt:** Add an animation of them flinching or acting hurt when they get hit
- **Changed:** Added a brief flinch animation to the bard artwork when HP decreases, with reduced-motion support; updated the specification and validation cases.
- **Worked:** Yes. Browser checks confirmed a direct hit starts the flinch animation while reducing HP once, and reduced-motion mode suppresses the animation.

## Entry 94

- **Date/time:** 2026-12-07 12:17:04.434 -07:00
- **Entered by:** zbaird17
- **Prompt:** Have them start with 5000 coins instead of 1500, and add 1000 each new build stage, so the game lasts more than one round each time.
- **Changed:** Raised each player's starting balance to 5,000 coins and each new-round build-stage stipend to 1,000 coins. Updated the specification, README, and coin-history test expectations, including wallet exhaustion coverage.
- **Files changed:** `00_Planning/spec.md`, `README.md`, `src/match-state.js`, `tests/coin-history.test.cjs`, `prompt-logs/zachariah.md`.
- **Worked:** Yes. Browser checks confirmed starting balances, two accumulated stipends, round timing, purchase affordability, shot affordability, and rematch reset. The Node test file could not be run because Node.js and VS Code test discovery are unavailable in this environment; equivalent reducer checks were run in the browser.

## Entry 95

- **Date/time:** Log-record time (prompt receipt time not retained): 2026-12-07 12:36:10.713 -07:00
- **Entered by:** zbaird17
- **Prompt:** Fix the health bar so they only lose one health per cannonball hit, and not from touching debris unless it's falling really fast and is really heavy. Also, change the tower height bonus to 1000. Get rid of the vicotry bonus, since yhou can't use coins after the game is over.
- **Changed:** Limited cannonball damage to one HP per cannonball per shot, raised the one-time connected tower height reward to 1,000 coins, and removed victory payouts from match state, coin history, and the result screen. Updated the spec, README, and focused tests.
- **Files changed:** `00_Planning/spec.md`, `README.md`, `src/match-state.js`, `src/physics.js`, `src/render.js`, `styles.css`, `tests/coin-history.test.cjs`, `tests/bard-health.test.cjs`, `prompt-logs/zachariah.md`.
- **Worked:** Yes. Browser checks verified one-time height rewards, no winner/draw payout in either match-finish path, and the updated result screen. Physics checks confirmed one HP per cannonball and the clarified fall-damage cases. `git diff --check` passed; Node.js and VS Code test discovery were unavailable, so the new test file could not be run directly.

## Entry 96

- **Date/time:** Log-record time (clarification receipt time not retained): 2026-12-07 12:36:10.984 -07:00
- **Entered by:** zbaird17
- **Prompt:** Only loose members should qualify, and they must be falling from at least 8 feet above the bard and made of iron or brick.
- **Changed:** Bard damage from members now requires an unjointed iron or brick member to be descending after reaching at least 8 feet of vertical center-to-center separation above the bard during the shot. Wood, connected members, fracture splinters, and lower falls do not cause damage.
- **Files changed:** `00_Planning/spec.md`, `src/physics.js`, `tests/bard-health.test.cjs`, `prompt-logs/zachariah.md`.
- **Worked:** Yes. Browser physics checks verified damage from qualifying iron and brick falls and no damage from wood, connected members, splinters, or iron falling from less than 8 feet above the bard.

## Entry 97

- **Date/time:** 2026-12-07 12:38:15.603 -07:00
- **Entered by:** zbaird17
- **Prompt:** Fix the member placement so I can place right at the bottom, even if my cursor is outside the box. Also make the ghost memebr preview more visible, and a consistent color for every material. Make sure the README matches the updated coin values and game mechanics.
- **Changed:** Expanded bottom-edge pointer tolerance to 1 foot and clamp accepted placements to the ground-level row; improved ghost contrast and added consistent wood, brick, and iron ghost colors; updated the README's placement, coin, damage, and match rules.
- **Files changed:** `00_Planning/spec.md`, `README.md`, `src/app.js`, `src/render.js`, `styles.css`, `prompt-logs/zachariah.md`.
- **Worked:** Yes. Browser checks placed a 4-foot member whose outside endpoint at `y = -0.85` clamped to `y = 0`, rejected an endpoint at `y = -1.05` without adding a member, and confirmed visible 3-pixel outlined ghosts with distinct material colors and prices. `git diff --check` passed; Node.js is unavailable, so automated tests could not run.

## Entry 98

- **Date/time:** Log-record time (prompt receipt time not retained): 2026-12-07 13:28:58 -07:00
- **Entered by:** zbaird17
- **Prompt:** Run all the validation cases to make sure it works.
- **Changed:** Validated the gameplay updates, integrated the accepted upstream grid modes, shot types, income, hotseat turns, and build-support rule into the spec and README, rejected collinear duplicate and contained-overlap placements without charging coins, corrected the height-reward arithmetic, and preserved collapse feedback alongside hotseat turn notices.
- **Files changed:** `00_Planning/spec.md`, `README.md`, `src/match-state.js`, `tests/coin-history.test.cjs`, `prompt-logs/zachariah.md`.
- **Worked:** Yes. Both focused Node suites pass (2/2), including regression coverage for overlap rejection and collapse/turn feedback rendering. Browser checks confirmed material costs and geometry, grounded-frame fracture, alternating firing turns, normal/large shot prices, elevation income, bard movement and gravity, projectile alignment, and responsive layouts. `git diff --check` passed.

## Entry 99

- **Date/time:** Log-record time (prompt receipt time not retained): 2026-12-07 13:38:39 -07:00
- **Entered by:** zbaird17
- **Prompt:** Preserve current features; only take the collision fix if possible.
- **Changed:** Integrated the upstream cannonball collision-filter fix while preserving the current gameplay, spec, and README by reverting the broad site restore; resolved the message-state conflict so collapse feedback remains visible with hotseat notices.
- **Files changed:** `prompt-logs/nathan.md`, `prompt-logs/zachariah.md`, `src/app.js`, `src/match-state.js`, `src/physics.js`, `src/render.js`, `styles.css`, `tests/coin-history.test.cjs`.
- **Worked:** Yes. Both focused Node suites pass (2/2). Browser validation confirmed a shot fractured one member, failed three connections, damaged the bard once, and advanced the firing turn. `git diff --check` passed; the reconciled changes are ready to push.
