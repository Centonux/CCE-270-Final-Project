# Purpose
Create a 2D browser game for two local hotseat players. Players build towers from wood, brick, and iron, then fire a cannon at the opponent's build area, player-built tower, and troubadour. Each player must keep their troubadour alive; a tower collapsing by itself does not end the match.

Each round has a build stage followed by alternating firing turns. Player 1 builds, then Player 2 builds. After both finish building, players alternate firing turns; each shot resolves and settles before the opponent's turn. A player may end their firing turn at any time. Once both players have ended their turns or cannot afford a normal shot, the next round begins with Player 1 building. At the start of each new build stage, both players receive 1,000 base coins plus 50 coins per foot of their highest member elevation. Each shot can damage the opponent's player-built tower and reduce their troubadour's health with a cannonball hit or a qualifying fall by a loose iron or brick member. Players repeat this sequence until a troubadour reaches 0 HP; the opponent wins, with no post-match coin reward. If both troubadours reach 0 HP in the same resolution, declare a draw. Both players begin with empty towers and build areas.

# Inputs
## Match setup
- Start Game, Restart, Rematch, and Main Menu actions.
- Optional names for both players; default to `Player 1` and `Player 2` if blank.

## Building
- Select wood, brick, or iron; selecting a material automatically activates the Member tool.
- Select the Simple 1-foot grid or Advanced 0.5-foot grid; Advanced is selected by default. The chosen grid controls endpoint snapping and the minimum member length.
- Use one Member tool to place, and the Select tool to edit, structural members.
- Every member is the same solid structural piece. The user sets its length and angle with two endpoints; there are no separate beam, column, or brace types.
- During their own build phase, players can drag their living troubadour anywhere within their build area. Keep the whole character inside the area; movement is free and the position persists for the match.
- End the build phase with **Done Building**.

Placement snaps to the selected 1-foot Simple or 0.5-foot Advanced grid, grouped by visible 2-by-2-foot major squares. Advanced is the default. All members have the same 0.22-foot collision thickness. Render the placement ghost at 0.32 feet thick for visibility without changing the placed member's footprint or collision geometry. Make the ghost easy to see over the grid with a strong outline and distinct, consistent material colors matching placed members: golden-brown for wood, red for brick, and slate gray for iron. Render brick members 1.75 times thicker for a heavier masonry appearance without changing collision geometry or physics; give brick a red running-bond mortar texture and wood a lighter golden finish so the materials are easy to distinguish. Wood and iron members can be placed at any angle; brick members must be vertical, with both endpoints on the same x-coordinate. For brick previews, lock the end point's x-coordinate to the start point while the pointer moves, keeping the ghost vertically aligned. When the pointer is outside a side or top edge by no more than one selected grid interval, clamp it to that edge before snapping; when it is up to 1 foot below the bottom edge, clamp it to the ground-level row (`y = 0`) before snapping, including when the pointer is just outside the build-area box. Farther outside these tolerances, hide the ghost and reject placement. Click or tap a snapped start point, then a snapped end point; the two points determine the member's position, length, and angle. Members must span at least one selected grid interval, fit inside the build area, and avoid invalid overlap. Members may be placed while unsupported, but **Done Building** is blocked until every member directly touches the ground or is connected to a ground-touching member. Show both endpoint markers and the current member price in whole coins while placing. Use a bold, high-contrast 16-CSS-pixel label that stays readable at desktop and mobile sizes, and do not show the member length in the preview label. Use a snapped ghost footprint to indicate whether placement is valid. Invalid placement does not change the tower and gives clear feedback. Escape cancels a pending member endpoint.

In Select mode, drag a member to reposition it. Delete/Backspace removes the selected member, and Escape cancels pending endpoints or exits the current tool. Do not provide prebuilt structural members or floor masses; both towers start empty.

The initial build-area bounds are x = -10 to 10 feet and y = -0.11 to 20 feet. The visible major grid cells are 2 feet square, and the maximum build height is 20 feet above ground. Validate each member's full footprint against the bounds, not only its endpoints or center point.

## Starting coins and rewards
- Each player starts the match with 5,000 coins. At the start of each new build stage after the first round, each player receives 1,000 base coins plus 50 coins per foot of their highest member footprint elevation, rounded down to whole coins, immediately before Player 1 builds. Do not award income on the initial build stage or between the players' build turns. Coin balances persist across rounds, and unused coins carry forward; restarting or rematching resets the balance.
- Wood: 40 coins per foot.
- Brick: 70 coins per foot.
- Iron: 100 coins per foot.
- Charge `ceil(length in feet × material rate)` whole coins after validation; show the per-foot rate in material controls and the calculated total while previewing and after placement.
- Deduct a material's cost only after its member passes placement validation. Moving a member is free. Manually deleting an existing purchased member during building refunds its original cost and removes its matching purchase entry. Combat destruction does not refund coins; the one-time 1,000-coin height reward is not reversed.
- During a build phase, award each player 1,000 coins once per match the first time a tower reaches 10 feet above ground through placement or movement. Only members in a joint-connected component with at least two members and a ground-contacting member count; isolated pieces do not qualify.
- The match ends when a troubadour dies. Do not award victory coins; show the winner and both final coin balances on the result screen.

- Each player has an in-match coin transaction history. Record the starting balance, successful material purchases, cannon shots, round income (with its base and elevation calculation), and height rewards as separate signed entries. Failed actions, free moves, and match-ending victories add no entries. Manual deletion cancels the matching purchase and recomputes the running balances of the remaining entries; the displayed history is an adjusted ledger, not an audit trail. Show a running balance for each entry and the current total below each list. Show both histories below the match controls and on the results screen, newest first, with a scrollable list. Restart/rematch starts fresh histories.

## Firing
- Adjust cannon angle, power, and shot type. Normal shot is the default; Large Shot has twice the cannonball mass.
- Players alternate firing turns after each shot settles. Each player may fire multiple shots during the round, one shot at a time, or end their firing turn without firing. Once both have ended their turns or cannot afford a normal shot, the next build round begins.
- Show a prominent troubadour in each player's build area, facing the incoming opponent, at three times the previous width and height while preserving its proportions. During their own build phase, players can drag their living troubadour anywhere in that area at no cost; the character stays within the bounds and its position persists across turns. During shot simulations only, troubadours have dynamic physics and gravity. Each cannonball hit removes exactly 1 HP, at most once for that cannonball during the shot. A loose, unjointed iron or brick member removes 1 HP only if it is falling downward and was at least 8 feet above the bard during that shot; the same member can remove HP at most once per shot. Wood members, jointed members, fracture splinters, stationary contacts, and falling or landing alone do not remove HP.
- Each troubadour has 5 HP. Cannonball hits and qualifying loose iron/brick member falls remove at most 1 HP per source body per shot, even if contact persists or reoccurs. On a health-reducing hit, briefly animate the bard artwork flinching without changing the physics body or its position. Respect reduced-motion preferences. Show each player's current and maximum HP in a visible, accessible health bar throughout the match. Health persists across shots and rounds, and a troubadour dies only when HP reaches 0.
- A player wins only when the opponent's troubadour reaches 0 HP. Destroying a tower without defeating its troubadour does not end the match; players continue the normal turn sequence.
- Normal Shot costs 50 coins plus 2 coins per power percentage point (50 power costs 150 coins; maximum power costs 250 coins). Large Shot costs 150 coins plus 2 coins per power percentage point (50 power costs 250 coins; maximum power costs 350 coins). Deduct the selected shot's cost when firing, prevent unaffordable shots, and allow the player to end their firing turn at any time.
- After a shot settles, the other player receives the next firing turn unless they already ended their turn or cannot afford a normal shot. When both players have ended their turns or cannot afford a normal shot, begin the next build round and award round income.
- Show an ornate medieval cannon on the active player's side, aimed toward the opponent's tower. Give it a black iron barrel with iron bands, a timber carriage with raised side cheeks that overlap part of the barrel around its pivot, and wood-colored wheels spaced apart on a longer wheelbase; the angle control aims the barrel.
- Add a brief muzzle flash when firing. Keep the cannon fixed in place and do not show a predicted projectile path.
- During the shot, visibly render the metallic cannonball traveling from the cannon's muzzle across the arena to the opponent's tower. The first segment of the displayed path must align with the barrel centerline at the selected angle; preserve that launch angle when mapping the simulated path across the arena, then show its gravity-driven arc.
- No trajectory preview is provided.

**Proposed initial controls (confirm during design review):**
- Angle: 20–70 degrees toward the opponent.
- Power: 0–100 percent.
- Shot type: Normal or Large; Normal is default and Large has twice the cannonball mass.
- Build grid: Simple at 1-foot intervals or Advanced at 0.5-foot intervals; Advanced is default.
- Use mouse/touch controls and keyboard controls.
- Cannon position is fixed; angle, power, and shot type are adjustable.

# Calculations
## Physics
Use the locally bundled Matter.js 0.20.0 2D rigid-body engine. Simulate member rotation, standard Earth gravity (32.2 feet/s², converted to the 36-SVG-units-per-foot world), collisions, friction, pinned structural joints, cannonball motion without air resistance, and impact. Use fixed 1/60-second physics steps with an elapsed-time accumulator, independent of browser render rate. Convert member positions and dimensions consistently to the SVG world. Represent every member as an identical oriented rectangular body with material-specific mass and fracture resistance. Large Shot cannonballs have twice the mass of Normal Shot cannonballs. During each shot simulation, give the defending troubadour a dynamic physics body at their saved position, with gravity and collisions against the ground, structural members, cannonball, and debris. Render and save its position, rotation, and HP as it moves. Each cannonball hit removes exactly 1 of the troubadour's 5 HP and cannot damage repeatedly while in contact during that shot. Loose unjointed iron or brick members can each remove 1 HP at most once per shot only when falling downward after reaching a vertical center-to-center separation of at least 8 feet above the bard during that shot. Wood members, jointed members, fracture splinters, stationary contacts, and falling or landing alone do not remove HP. Keep the troubadour alive until HP reaches 0, and do not run troubadour physics during the build phase. Scale cannonball impact damage by the struck member's material, accumulate subcritical damage across shots, visibly show cracking as a member weakens, and fracture a member when its damage reaches its material threshold. Animate each fracture into smaller physical splinters that scatter, collide, and settle on the ground. Keep settled debris visible as non-buildable scenery for the rest of the match; debris is not a tower member and does not affect placement or tower strength. Remove fractured members and their pinned joints from the simulation and tower state so the remaining structure can collapse. Pinned joints keep their anchor points together while allowing relative rotation; connections can also fail under impact, after which members move and collide independently. A collapsed tower without a dead troubadour does not end the match. Resolve the shot and allow the tower to settle before advancing to the opponent's firing turn. Identical initial conditions and inputs should produce the same result.

Do not implement a shake table, sinusoidal ground motion, alternate gravity modes, moment-frame joints or controls, or floor masses.

## Structural members
Every structural piece uses two snapped endpoints to set its center position, variable length, and orientation; no piece is restricted to a particular angle or category. Each member has a center position, length, uniform thickness, orientation in radians, material, and rigid-body physics. Structural dimensions, center positions, and joint anchors use feet. Both towers start empty; members and joints exist only after players place them. Exact dimensions and connection strength are tuning parameters.

## Materials
- Wood: lowest cost and durability.
- Brick: medium cost and durability.
- Iron: highest cost and durability.

Exact member dimensions, mass, durability, friction, projectile properties, and damage values are tuning parameters. Choose values that make the three materials meaningfully different and test them through play.

## Coins and economy
Show both players' coin balances prominently in a scoreboard above the arena throughout the match, show each material's cost during the build phase, and show each bard's remaining HP in a visible, accessible health bar. Add an original decorative medieval coin emblem beside displayed coin values, including balances, prices, and the height reward, while retaining written coin units. Balances persist across rounds; successful placements deduct the selected material's cost, and invalid or unaffordable placements do not charge. Award the 1,000-coin height reward once per player per match when a joint-connected tower with at least two members and a ground-contacting member first reaches 10 feet; isolated or unsupported high members do not qualify. Show both final coin balances on the result screen; do not award coins for winning.

## Win condition
A troubadour starts with 5 HP. Each cannonball hit removes exactly 1 HP, at most once per cannonball per shot. A loose, unjointed iron or brick member removes 1 HP only if it is descending and has been at least 8 feet above the bard during the shot; each member can damage only once per shot. Wood, jointed members, fracture splinters, stationary contacts, and falling or landing alone remove no HP. A troubadour dies only when HP reaches 0. After the shot simulation settles, the opponent wins; do not award a victory coin bonus. Show the dead character, winner, and both final coin balances on the result screen. Tower height or collapse alone never ends the match. If both troubadours reach 0 HP in the same resolution, declare a draw.

# Outputs
- Render both towers, the arena, the active cannon, and the cannonball during its flight.
- Show the active player, current phase, selected material and cost, selected build grid, both players' coin balances above the arena, shot type, angle, and power.
- Show tower damage and the settled result after each shot.
- Show whose turn is next.
- Render a prominent troubadour in each build area at three times its previous width and height, preserving proportions. Show its current HP in a health bar throughout the match. Do not show a redundant "TROUBADOUR SAFE" label; communicate alive/fallen state through the character's appearance and accessible labels, and show the fallen troubadour on the result screen. During shot simulations, apply gravity and body collisions; a fall or landing alone does not reduce HP.
- Display a clear winner or draw message at match end.
- Provide clear feedback for invalid placement and unavailable actions.
- Do not display a predicted projectile path or landing point.

# Out of scope
- Other projectile types or weapon choices beyond the Normal and Large shot types.
- Online multiplayer, accounts, leaderboards, and persistent profiles.
- AI opponent or single-player campaign.
- Level editor and custom physics settings.

# Users
Two people sharing one device who want to play a casual, turn-based physics game.

# Visual style
Use a readable old-style serif typeface throughout the interface, including form controls, for a subtle medieval feel. On the opening screen, add restrained scrollwork and a more decorative but legible display font for the game title. Avoid ornate blackletter or highly decorative body fonts.
Style the right-side match setup panel as a parchment scroll with visible rolled edges, while keeping its text and controls legible.

# Screens
## Main menu
- Game title: **Mad Bards**.
- Enclose the complete title logo, including its words, both flanking troubadours, and decorative rule, within a medieval coat-of-arms shield on the main menu only; do not use the shield treatment in the match or game-over title lockups.
- Keep the title, troubadours, and decorative rule in consistent relative positions and proportions as the viewport changes; scale the logo as one unit.
- Do not show a subtitle or tagline beneath the title.
- Do not show the "A TWO-PLAYER TOWER SMASHER" eyebrow or the three numbered guidance boxes beneath the title.
- Flank the game title with one copy of the supplied cartoon troubadour on each side, facing inward in contrasting colors.
- Do not show the large historical troubadour portrait to the right of the title.
- Keep the flanking title troubadours visible on the main menu, match, and game-over screens.
- Names for both players.
- Start Game action.

## Match
- Arena showing both build areas and towers; use more of each player panel's available width for a large, readable build area while keeping it responsive.
- Give each build area 20 feet of vertical grid space above ground, with the tower grounded near the bottom edge. Show 2-foot major grid squares and provide Simple 1-foot and Advanced 0.5-foot snapping modes, with Advanced selected by default. Zoom in modestly during build, then zoom out both towers during firing and simulation to increase their visible separation without changing the build grid or physics. Do not show a build-mechanics explainer card beneath the arena.
- Show each player's name and coin balance in that player's arena panel, replacing the generic player number.
- Put the turn number and phase indicator in the match header between the title and match actions; wrap them responsively on narrow screens. Do not show a separate status row above the arena.
- Build phase: Member placement, material costs, grid-mode controls, and **Done Building** share one horizontal toolbar on desktop and wrap responsively on narrow screens. Keep each troubadour visible in their player's build area and allow the active player to drag their own character anywhere within it. Do not show build instructions; show feedback only when an action needs it.
- Fire phase: provide Normal/Large shot controls with angle and power controls to the left of **Fire** on wide screens; on narrow screens, place **Fire** beneath them and align it to the right.
- Indicate the active player in that player's arena panel and keep the phase indicator prominent in the header; do not repeat the **Build phase** heading below the build area.
- Simulation state while the cannonball and structure physics resolve.
- Restart and Main Menu actions.

## Game over
- Present the result card as an illuminated manuscript: textured vellum, ornamental gold/red/blue framing, an illuminated initial on the result heading, and a framed miniature scene for the final towers. Keep all result text and actions legible and responsive.
- Use “bard” instead of “troubadour” in end-game copy and accessible result labels.
- Winner or draw message based on troubadour survival.
- Both troubadours, with the defeated character visibly fallen.
- Final tower state.
- Rematch and Main Menu actions.

# Platforms and Structure
Responsive web application for desktop and mobile browsers. The MVP runs locally in one browser without accounts, a server, or a network connection.

Keep match state, build rules, cannon controls, physics, and rendering sufficiently separated to allow each to be changed independently. Prevent build inputs during firing and simulation, and prevent firing while the opponent is active. Restarting or starting a rematch resets all match state, including the selected grid and shot type.

# Stages
Build and integrate the MVP in these six stages. Each stage should be playable or verifiable before moving on, and changes should be shared with the team for review.

1. **App foundation and match flow** — Set up the responsive browser app, separate match state from rendering and controls, and create the main menu, arena, and game-over screen layouts. Implement player names and defaults, empty starting towers, both players building before either fires, alternating hotseat firing turns, active-player indicators, and clean start, restart, rematch, and main-menu transitions. Confirm the app loads locally without network access and gate actions that are unavailable in the current phase.
2. **Tower building** — Add the build grid and areas, Simple and Advanced grid modes, one universal member tool, material selection, snapping, and placement validation for bounds and overlap. Allow placement previews with unsupported members, but require every member to be grounded or connected to a grounded member before **Done Building** can complete. Create joints only for actual contacts. Keep affordability and budget charging out of this stage; placements use the budget system added in Stage 3.
3. **Coins and economy** — Implement persistent in-match coin balances, material costs, coin displays, affordability feedback, build-phase income based on each tower's highest elevation, and the one-time height reward. Charge only after placement validation succeeds; failed or unaffordable placements do not change a balance. Do not award victory coins.
4. **Cannon controls and projectile simulation** — Add the fixed black iron cannon on the active player's side, its elevated wooden pivot mount and wooden wheels, Normal/Large shot controls, angle and power controls, paid alternating shots, visible cannonball flight from muzzle to opponent, and the bundled Matter.js engine for universal rigid members, pinned joints, collisions, troubadour hit detection, and fixed-step settling. Large Shot has twice the cannonball mass. Use standard Earth gravity only. Do not add a shake table or show a trajectory preview.
5. **Structural damage and match results** — Add material-specific durability and damage, member removal and tower settling, troubadour HP loss from direct hits or qualifying loose iron/brick member falls, death at 0 HP, alternating turn advancement after settled shots, and winner/draw results based only on troubadour survival. Record every character killed during one simulation resolution; award no victory coins, and declare a draw if neither troubadour survives.
6. **Integration, tuning, and acceptance testing** — Integrate the features, tune physics values, complete desktop/mobile and keyboard/touch interactions, and verify the acceptance criteria, test cases, property checks, and edge cases in this spec, including offline play and the simultaneous-death draw.

# Design Review
## Acceptance criteria
- Two local players can start a match and take turns building and firing.
- Every placed piece is the same kind of solid member, with its angle and length defined by the user's endpoints; only wood, brick, and iron are available as materials. Wood and iron can be placed at any angle; brick must be vertical.
- Placement rejects overlaps, out-of-bounds members, and unaffordable purchases without changing the tower or wallet. **Done Building** is blocked until every member is grounded directly or connected to a grounded member.
- Both players start with 5,000 coins and receive 1,000 base coins plus 50 coins per foot of their highest member footprint elevation at each new build stage after the first round; material rates are 40 coins/ft for wood, 70 coins/ft for brick, and 100 coins/ft for iron. Scale the charge to placed length and show balances in the scoreboard above the arena.
- Reaching 10 feet during a build phase with a ground-connected, joint-connected component of at least two members awards 1,000 coins once per player per match; disconnected or unsupported high members do not qualify. Winning adds no coins; show both final coin balances.
- The Select tool supports snapped member movement and deletion; Escape cancels pending endpoints or deactivates the current tool.
- Pinned joints permit relative rotation and connect members at detected contacts. Every member in a completed build is either grounded or connected to a grounded member.
- Players alternate firing turns after each settled shot and may continue firing or end their turn. Normal Shot and Large Shot are available; Large Shot has twice the mass. No trajectory preview is provided.
- Show a prominent troubadour in each build area throughout the match at three times its previous width and height, preserving proportions. Each starts with 5 HP, shown in a visible, accessible bar that updates after hits and persists across shots and rounds. During their own build phase, players can drag their living troubadour anywhere within the area at no cost; its full artwork remains within the bounds and its position persists across turns. During shots, it is a dynamic body affected by gravity and collisions with the ground, tower members, cannonballs, and debris. Cannonballs remove exactly 1 HP per hit. A loose, unjointed iron or brick member removes 1 HP only when descending after being at least 8 feet above the bard during that shot. Wood, jointed members, splinters, stationary contacts, and falling or landing alone do not remove HP. Clearly show when HP reaches 0 and a character has fallen.
- Show a fixed black iron cannon with wooden side cheeks partly overlapping the barrel at its elevated pivot, plus wooden wheels, in the active player's arena; aim it toward the defender's build area and troubadour, flash at the muzzle when firing, and visibly move the metallic cannonball from the muzzle across the arena to the defender.
- The Matter.js simulation uses fixed 1/60-second steps and standard gravity in a shared arena coordinate space; displayed projectile positions coincide with their simulated positions, and cannonball collisions occur only with visible physical targets. Normal and Large shots use the same cannonball with Large Shot mass doubled. Cannon impacts damage and fracture members according to material, visibly mark accumulated damage, remove fractured members and joints, detect cannonball/member/splinter collisions with the troubadour, and settle the tower before the opponent's firing turn.
- Fractured members splinter into moving debris that settles on the ground and remains visible as non-buildable scenery without counting toward tower strength.
- A brick placement preview stays vertical and within the active build area; side and top pointers clamp within 0.5 feet, and bottom pointers clamp to `y = 0` within 1 foot below the build-area edge. The ghost remains visible and uses a distinct golden-brown, red, or slate-gray color matching the selected material.
- A troubadour dies only when its 5 HP reaches 0 after qualifying hits; tower destruction alone does not end the match. If both troubadours reach 0 HP in the same resolution, declare a draw.
- A simulation resolution that kills both troubadours marks both dead and ends the match in a draw without adding any coin transaction.
- There is no shake table, sinusoidal ground motion, alternate gravity mode, moment-frame behavior, or floor-mass placement.
- Restart and rematch return the game to a clean initial state.
- The game can be played without a network connection.
- The bundled physics engine loads without a network connection.
- Each build area is 20 feet wide and 20 feet high, with visible 2-foot major squares and Simple 1-foot or Advanced 0.5-foot snap spacing. Advanced is the default.

## Proposed defaults to confirm
- Starting coin balance, material rates, and grid/build-area dimensions.
- 5,000 starting coins per player; 1,000 base coins plus 50 coins per foot of highest member elevation at each new build stage after the first round; rates of 40/70/100 coins per foot for wood/brick/iron; 1,000 coins once at 10 feet; no coins for winning or drawing.
- Build phases last 60 seconds, with **Done Building** available to end early.
- Fire phase has no timer.
- Cannon position is fixed; angle, power, and Normal/Large shot type are adjustable. Large Shot has twice the Normal Shot mass.
- Tower collapse alone is not a win condition; troubadour health reaching 0 after qualifying hits ends the match.
- Final visual style and asset requirements.

# Validation plan

Test values use the proposed defaults in this specification. Tuning values such as physics constants must remain fixed within a test run.

## Test cases

1. **Start a match with blank names**
   - Exact inputs: Start Game with both name fields set to `""`.
   - Expected output: A match starts, Player 1 is active, the build phase is displayed, and the coin scoreboard shows 5,000 coins for both players. Each bard's health bar reads 5/5 HP. Player 1 and Player 2 are shown as `Player 1` and `Player 2`; both towers and joint lists are empty.

2. **Buy and place valid structural members**
   - Exact inputs: Move Player 1's troubadour to `(-7, 1)` feet to clear the placement area. Select wood; click endpoints `(2, 0)` and `(2, 2)` feet. Select brick; click `(4, 0)` and `(4, 2)` feet. Select iron; click `(2, 2)` and `(4, 4)` feet.
   - Expected output: Selecting each material automatically activates the Member tool, and all three identical member types appear at the requested endpoint pairs. Their centers are `(2, 1)`, `(4, 1)`, and `(3, 3)` feet, with lengths of 2, 2, and approximately 2.83 feet; the brick is vertical and the iron is diagonal. Their costs are 80, 140, and 283 coins, leaving 4,497 coins (`5000 - 80 - 140 - 283`). No member is placed beyond the build-area boundary.

3. **Reject an overlap and preserve state**
   - Exact inputs: Place a wood member using endpoints `(2, 0)` and `(2, 2)` feet, then attempt a brick member using the same endpoints.
   - Expected output: The first member remains the only member at those endpoints; the wallet remains reduced by only 80 coins; the second placement produces clear feedback; and no brick purchase is charged.

4. **Reject purchases above the available balance**
   - Exact inputs: Set the active player's wallet to `100` coins, select brick, and attempt to place a member using endpoints `(-8, 2)` and `(-8, 4)` feet.
   - Expected output: No member is added, the wallet remains `100` coins, and clear feedback states that the 2-foot brick member costs `140` coins and exceeds the available balance.

5. **Fire once and advance the turn**
   - Exact inputs: Complete both build phases, set angle to `45` degrees and power to `50` percent, then alternate two shots per player, waiting for each shot to settle before the other player fires. End Player 1's and then Player 2's firing turns.
   - Expected output: Each Normal Shot costs 150 coins and deducts its cost exactly once. After each shot settles, the other player takes the next firing turn unless they already passed. Both players can fire multiple shots in the round or end their turn. After both end their turns, Player 1 begins the next build round and each empty tower receives 1,000 coins. No income is awarded between the two players' build turns. No trajectory preview is displayed, and firing controls are unavailable during simulation.

6. **Edit and place members**
   - Exact inputs: In Player 1's build phase, place a member with endpoints `(2, 0)` and `(2, 2)` feet; switch to Select, drag it to center `(2.5, 1)` feet, and press Delete. Then place a diagonal member with endpoints `(2, 0)` and `(2.5, 0.5)` feet; press Escape after setting only its first endpoint.
   - Expected output: The member ghost follows both snapped endpoints, shows only its whole-coin price in a readable 16-CSS-pixel label, and indicates invalid footprints; the selected member moves and deletes without changing Player 2's tower; the diagonal member is placed at the chosen angle; Escape cancels a pending placement without adding a member.

7. **Simulate a cannon impact**
   - Exact inputs: In Player 2's build phase, build a grounded, braced wooden frame with a 2-foot base from `(0.5, 0)` to `(2.5, 0)` feet, diagonals from `(0.5, 0)` to `(1.5, 5)` and `(1.5, 5)` to `(2.5, 0)` feet, and a center post from `(1.5, 0)` to `(1.5, 5)` feet. Set Player 1's angle to `45` degrees and power to `50` percent, then fire once.
   - Expected output: The frame costs 688 coins and remains grounded while the shot is prepared. A fixed black iron cannon with raised wooden cheeks covering part of the barrel at its pivot and wood-colored wheels appears on the active player's side. It aims toward the defender's build area, flashes briefly, and the metallic cannonball is visibly animated from the muzzle across the arena. Its initial path follows the selected barrel angle, then curves under standard Earth gravity without air resistance. The displayed ball remains aligned with its simulated position and visibly collides with a member of the frame; the simulation advances at fixed 1/60-second steps, shows no predicted trajectory, and gives the opponent the next firing turn only after the shot and tower settle.

8. **Load title artwork offline**
   - Exact inputs: Open `index.html` without network access at desktop width and at `375` pixels wide; start a match and inspect the title lockup.
   - Expected output: The main menu shows the complete title logo, including both inward-facing cartoon troubadours and the decorative rule, within the coat-of-arms shield; these elements retain the same relative positions and proportions at desktop and mobile sizes. It has no large historical portrait on the right, no "A TWO-PLAYER TOWER SMASHER" eyebrow, and none of the three numbered guidance boxes. The title art loads from local assets; match and game-over title lockups flank the title with the same two figures and have no shield; and neither viewport has horizontal overflow.

9. **Check the scaled build area**
   - Exact inputs: Start a match at `1280 × 800` pixels, confirm Advanced grid mode, inspect the active build area, place a member with endpoints `(-9, 0)` and `(-8.5, 0.5)` feet, then resize the viewport to `375 × 812` pixels.
   - Expected output: Major grid squares represent 2 by 2 feet, Advanced endpoint snapping remains at 0.5-foot intervals, and each player has a 20-by-20-foot build area. The member is placed with a length of approximately 0.71 feet; the grid occupies a `720 × 720`-unit rectangle in a `720 × 760`-unit SVG viewBox; the desktop build areas are visibly enlarged within their panels; the build toolbar is on one row at desktop width; the maximum member footprint height is 20 feet; no build-mechanics explainer card appears below the arena; and the layout has no horizontal overflow at either viewport.

10. **Keep the build phase free of instructions**
   - Exact inputs: Start a match and inspect the build phase before and after placing a member.
   - Expected output: No step-by-step build instructions or scale/material explainer text appears; controls remain available and action feedback appears only when relevant.

11. **Block an unsupported build**
   - Exact inputs: In Player 1's build phase, place a member with endpoints `(-8, 8)` and `(-7, 8)` feet, then click **Done Building**. Use Select to move its center to `(-7.5, 0)` feet and click **Done Building** again.
   - Expected output: The unsupported member is initially placed without joints, but **Done Building** is blocked with clear feedback and the phase does not advance. Moving the member to ground contact is free and allows the build phase to finish. A completed build contains no unsupported members; existing overlap and boundary checks still reject invalid placements.

12. **Earn the height reward once**
   - Exact inputs: In Player 1's build phase, place a vertical wood member from `(0, 0)` to `(0, 3)` feet, connect a 7-foot vertical wood member from `(0, 3)` to `(0, 10)` feet, then extend it with a half-foot member from `(0, 10)` to `(0, 10.5)` feet.
   - Expected output: The connected tower reaches 10 feet and awards 1,000 coins once. The first member costs 120 coins and the 7-foot member costs 280 coins, leaving 5,600 coins after the reward; the connected half-foot member costs 20 coins without another reward, leaving 5,580 coins.

13. **End the match without a victory payout**
   - Exact inputs: Resolve a Player 1 shot with the opponent's troubadour at 0 HP.
   - Expected output: The match ends and the result screen shows the fallen troubadour and both players' final coin balances. No victory transaction or reward display is added. Destroying the opponent's tower without reducing the troubadour to 0 HP does not end the match.

14. **Keep brick ghosts vertical**
   - Exact inputs: In a fresh Player 1 build phase, select brick, set the start point at `(4, 2)` feet, then move the pointer to `(6, 4)` feet before placing the end point.
   - Expected output: The ghost end point remains at `x = 4` feet while following the pointer's snapped height, previews a 2-foot vertical member, and places that member vertically for 140 coins. A non-vertical brick member remains invalid.

15. **Zoom the arena by phase**
   - Exact inputs: Start a match at `1280 × 800` pixels and inspect both build-area scenes. Complete both build phases, inspect the fire phase, fire once, and inspect the simulation. Repeat the view-size check at `375 × 812` pixels.
   - Expected output: At desktop width, both scenes are 340 CSS pixels wide during build and 250 CSS pixels wide during fire and simulation, leaving a larger visible gap between towers when firing. At 375 pixels, scenes remain larger during build (about 131 pixels) than firing (about 102 pixels), with no horizontal overflow. The 20-by-20-foot build grid and 0.5-foot snapping remain unchanged.

16. **Distinguish wood and brick materials**
   - Exact inputs: Start with empty towers, then place a vertical brick member with endpoints `(4, 2)` and `(4, 4)` feet.
   - Expected output: Wood has a lighter golden finish; brick is clearly redder and shows a running-bond mortar texture. Brick retains its visual thickness without changing collision geometry.

17. **Improve placement ghost visibility and material colors**
   - Exact inputs: In a fresh Player 1 build phase, select each material and move the placement ghost between snapped endpoints without placing it; then place a wood member with endpoints `(4, 2)` and `(4, 4)` feet.
   - Expected output: Wood, brick, and iron placement ghosts use a 0.32-foot base thickness, a strong contrasting outline, and consistent golden-brown, red, and slate-gray material colors matching the placed members; brick retains its 1.75-times visual scale. The placed wood member remains 0.22 feet thick, spans 2 feet, previews and costs 80 coins.

18. **Show both living troubadours**
   - Exact inputs: Start a fresh match and inspect both player arenas during build and fire phases.
   - Expected output: Each build area has one visible troubadour using its player's contrasting local cartoon artwork. Both begin alive near the center of their areas, remain within their areas as the camera zoom changes, are included in accessible labels, and have no separate "TROUBADOUR SAFE" label.

19. **Track bard health through cannonball hits**
   - Exact inputs: Start with both bards at 5 HP. Resolve one shot in which the cannonball remains in contact or separates and re-contacts Player 2's bard, then resolve three further separate direct-hit shots and a fifth hit in another shot. Also verify a shot that hits only a player-built tower and a simulation where the bard only falls and lands.
   - Expected output: A cannonball removes exactly 1 HP in its shot, even if contact persists or it re-contacts. Each of the four further direct-hit shots removes exactly 1 HP, updates the visible, accessible health bar, and briefly flinches the bard artwork without altering its physics position; Player 2 stays alive with 1 HP after four hits, so the match remains active. Player 1 fires each successive shot after Player 2 ends their intervening firing turn. The fifth hit sets HP to 0; after the simulation settles, the match ends with Player 1 as winner and the result screen shows both final balances without a victory payout. Player 1 pays 104 coins per 20-degree, 27-percent Normal Shot and finishes with 4,480 coins; Player 2 finishes with 5,000 coins. No new build phase or round income occurs before the match ends. A tower-only hit and a fall/landing do not reduce bard health.

20. **Ignore non-qualifying member and splinter contacts**
   - Exact inputs: In a physics test harness, give Player 2 one unsupported wood member centered at `(-2.2, 2.2)` feet, `0.6` feet long, `0.22` feet thick, horizontal, with no joints; resolve a Player 1 shot at `45` degrees and `50` percent power. Also resolve a contact from a fracture splinter and a contact from a joint-connected iron member.
   - Expected output: The unsupported wood member can fall into the bard sensor without reducing HP. Fracture splinters and joint-connected members also do not reduce HP; the health bar remains unchanged and the match continues.

21. **Damage a bard with a qualifying iron fall**
   - Exact inputs: In a physics test harness, give Player 2 one unsupported iron member centered at `(-2.2, 10)` feet, `0.6` feet long, `0.22` feet thick, horizontal, with no joints; resolve a Player 1 shot at `45` degrees and `50` percent power.
   - Expected output: The loose iron member descends into Player 2's bard after having been at least 8 feet above the bard during the shot. Its first qualifying contact removes exactly 1 HP, updates the health bar, and leaves the bard alive.

22. **Collapse a tower without killing its troubadour**
   - Exact inputs: Resolve a simulation with `towerCollapsed = true` and `troubadourKilled = false`.
   - Expected output: The tower-collapse feedback appears, but the game remains in the firing phase, no victory coins are issued, and the troubadour remains alive.

23. **Scale up arena troubadours**
   - Exact inputs: Inspect both arena troubadour SVG images and collision sensors at desktop and mobile widths.
   - Expected output: Each character's rendered image is exactly three times its previous width and height with unchanged proportions and feet aligned to the ground. Its collision sensor scales by the same factor, stays centered on the character, and the page has no horizontal overflow.

24. **Hide the safe-status label**
   - Exact inputs: Start a fresh match and inspect both player panels; inspect a fallen character state.
   - Expected output: No "TROUBADOUR SAFE" text or redundant safe-status row appears while both characters are alive. Accessible labels still identify each character as alive, and the character's fallen appearance and fallen status remain available after death.

25. **Move a troubadour during building**
   - Exact inputs: During Player 1's build phase, drag Player 1's troubadour to `(4.25, 8.25)` feet; then try to drag Player 2's troubadour and move Player 1's character beyond each build-area edge. Complete the turn sequence and fire at Player 1.
   - Expected output: Player 1's character moves freely to the requested point without a coin charge; Player 2's character cannot be moved on Player 1's turn. The full artwork remains inside the build area at every edge. Player 1's position persists across turns, and the defending physics sensor follows that saved position when fired upon.

26. **Clamp member placement at the edges**
   - Exact inputs: In Advanced grid mode, move a member endpoint 0.4 feet beyond a side or top edge, 0.75 feet below the bottom edge, then 0.6 feet beyond a side or top edge and 1.1 feet below the bottom edge.
   - Expected output: The side/top endpoint at 0.4 feet beyond clamps to that edge; the bottom endpoint at 0.75 feet below clamps to the ground-level row (`y = 0`), including when the pointer is just outside the SVG box. Both previews can be placed if their full footprints fit. At 0.6 feet beyond a side/top edge or 1.1 feet below the bottom, the preview is hidden and no member is placed.

27. **Preview member price legibly**
   - Exact inputs: Select wood, click `(2, 0)` feet as the start point, and move the endpoint to `(2, 2)` feet without placing it.
   - Expected output: The preview displays `80 coins` in a bold, high-contrast 16-CSS-pixel label that remains readable on desktop and mobile; it does not display the 2-foot length.

28. **Reject a disconnected height bonus**
   - Exact inputs: Place a standalone wood member with endpoints `(-8, 9.5)` and `(-8, 10)` feet, then place the connected 7-foot vertical member from `(0, 3)` to `(0, 10)` feet.
   - Expected output: The isolated high member costs 20 coins and awards no height bonus. The connected structure later reaches 10 feet and awards 1,000 coins once.

29. **Simulate troubadour gravity and collisions**
   - Exact inputs: Move the defender's troubadour to `(4.25, 8.25)` feet during their build phase, then resolve a shot whose cannonball and tower debris miss it.
   - Expected output: During shot simulation, the troubadour body falls under standard gravity and collides with the ground and tower members. Its artwork follows its physical position and rotation, its final position persists for later turns, its health remains unchanged, and landing alone does not kill it.

30. **Keep the projectile path aligned with the cannon**
   - Exact inputs: Fire at `45` degrees from each player's side and record the projectile's initial screen positions and any target collision.
   - Expected output: The ball begins at the muzzle, and its first movement segment is tangent to the barrel centerline for both firing directions. Its displayed position matches its simulated position across the arena, it collides only with visible physical targets, and its path curves under gravity.

31. **Resolve simultaneous troubadour deaths as a draw**
   - Exact inputs: Complete both build phases, fire as Player 1, and resolve that shot with both player indices in `killedPlayerIndices`.
   - Expected output: Both troubadours are marked dead at 0 HP, the game-over screen declares a draw and shows both fallen characters and final coin balances, neither player receives any victory payout, and no player is reported as the winner.

32. **Persist and reset bard health**
   - Exact inputs: Start a match, resolve two distinct qualifying hits on one bard, advance to the next round, then restart or rematch.
   - Expected output: The bard's meter reads 3/5 HP after the hits and remains at 3/5 across the round transition. Restarting or rematching restores both meters to 5/5 HP.

33. **Award build income from tower elevation**
   - Exact inputs: Start a match; in Player 1's build phase, place a grounded 3-foot vertical wood member from `(0, 0)` to `(0, 3)` feet. Check balances after the initial build begins and after Player 1 completes building; finish both build phases and alternate/end firing turns until the next round begins. Repeat another round without changing either tower, then restart.
   - Expected output: Both players start with 5,000 coins and receive no income between the initial build and Player 2's build or while firing. Player 1's member costs 120 coins, leaving 4,880 coins; Player 2 remains at 5,000. The member's top footprint is 3 feet, so at the next build stage Player 1 receives 1,150 coins (1,000 base plus `floor(3 × 50)`) and has 6,030 coins; Player 2 receives 1,000 and has 6,000. Each later build stage awards the same base-plus-elevation income once. Restart restores both balances to 5,000 coins.

34. **Flinch on health-reducing hits**
   - Exact inputs: During separate shot simulations, hit a bard with a cannonball and a qualifying loose iron/brick member; also resolve contacts with wood, jointed members, splinters, and a fall/landing without a qualifying collision.
   - Expected output: Each health-reducing hit briefly animates the bard artwork flinching while its physics body remains governed by the simulation. Non-qualifying contacts, falling or landing alone do not trigger a flinch. Reduced-motion preferences suppress the animation.

35. **Switch build-grid modes**
   - Exact inputs: In a fresh Player 1 build phase, select Simple mode and place a 1-foot wood member from `(2, 0)` to `(2, 1)` feet. Set a first endpoint at `(6, 0)`, switch to Advanced mode, then click `(6, 0.5)` and `(6, 1)` feet.
   - Expected output: Simple mode snaps to whole-foot coordinates and charges 40 coins for the first member. Switching modes cancels the pending endpoint, so the first click after switching only sets a new start; the next click completes a 0.5-foot Advanced member for 20 coins. Advanced mode is selected by default after restart.

36. **Compare Normal and Large Shots**
   - Exact inputs: Complete both build phases, fire a 50-percent Normal Shot as Player 1, wait for it to settle, then select Large Shot and fire at 50 percent as Player 2. Inspect projectile mass in the physics harness and restart the match.
   - Expected output: The Normal Shot costs 150 coins and the Large Shot costs 250 coins; each cost is charged once. Large Shot has exactly twice the Normal Shot cannonball mass. The other player gets the next firing turn only after the current shot settles. Restart restores Normal Shot as the selection.

## Coin transaction history validation

- Start a match: each history has exactly one +5,000 coin entry. Buy a 2-foot wood member: only the active player gets a -80 entry. Reject an overlapping or unaffordable purchase: no entry is added.
- Fire a Normal Shot at 50% power: record -150 coins for the shooter. Fire a Large Shot at 50% power: record -250 coins and use twice the Normal Shot cannonball mass. Reject an unaffordable shot: no entry is added. After both players end their turns, record each player's base-plus-elevation round income as one signed entry.
- Reach the qualifying tower height: record the one-time +1,000 reward separately from the purchase. A win or draw adds no coin transaction. Restart/rematch resets each history.
- Buy two identical-price members, move one, then delete it: refund only that member’s original cost, remove only its purchase entry, recalculate running balances, and leave the other player unchanged. Repeated deletion and combat destruction give no refund.
- After every successful action, the signed amounts in each player’s history sum to that player’s balance. Check that the match and results screens display both histories, newest first, without obscuring controls on desktop or mobile. Run `node tests/coin-history.test.cjs` and `node tests/bard-health.test.cjs` for focused automated checks.

## Property checks

- Placement invariants hold after every action: each member's footprint is inside its player's build area; member bodies do not overlap except at valid connections; members may be disconnected, with joints created only at detected contacts; and a successful purchase charges exactly its material cost. A build phase cannot end until every member touches the ground or is connected to a ground-touching member.
- Every placed structural piece has the same member type, material, center position, length, uniform thickness, and orientation; both players begin with no structural members or joints.
- Wood and iron members may use any angle; every brick member is vertical.
- Every structural joint references existing members and provides a connection type and anchor point for the physics engine.
- Pinned joints constrain translation at their anchors while allowing connected members to rotate relative to one another; no moment-frame behavior is present.
- Fixed-step physics produces the same result for identical player-built towers and cannon inputs regardless of browser render rate.
- Coin balances never fall below 0; a successful placement deducts exactly the selected material cost; invalid or unaffordable placements change the balance by 0. Stipends and rewards may increase a balance above 5,000 coins.
- In Advanced mode, material price is proportional to member length: a 0.5-, 2-, and 4-foot wood member costs 20, 80, and 160 coins; fractional coin totals round up to the next whole coin.
- Unspent coins carry into every later round. Each player starts with 5,000 coins and receives 1,000 base coins plus `floor(50 × highest member footprint elevation in feet)` when each new build stage begins after the first round; no income is awarded on initial match start or between the players' build turns. Restart and rematch reset balances to 5,000 coins and reset reward flags.
- The 10-foot height reward is 1,000 coins, issued at most once per player per match and only for a joint-connected component with at least two members and a ground-contacting member. No coins are issued for winning or drawing.
- Turn invariants hold: both players build in order before either fires; players alternate firing turns after each settled shot and may end their turns; after both have ended their turns or cannot afford a Normal Shot, Player 1's next build phase begins.
- Troubadour movement is enabled only during the owning player's build phase, has no cost, stays within the build-area bounds, persists across turns, and resets on restart/rematch; each shot's sensor uses the defender's saved position.
- The height reward considers only ground-contacting, joint-connected components of at least two members; isolated or unsupported high members do not count.
- In Advanced mode, member-placement pointers up to 0.5 feet outside a side or top edge clamp to that edge before snapping; in Simple mode, the tolerance is 1 foot. Farther points do not create or preview placements.
- The live member preview shows only its coin price in a readable 16-CSS-pixel label, never its length.
- The displayed cannonball path begins along the barrel's selected angle in both firing directions and preserves that angle when mapped between player panels.
- Cannonballs have no air resistance, so the simulated path agrees with the ballistic launch-speed calculation under standard gravity.
- Each troubadour starts with 5 HP. A cannonball removes exactly 1 HP per hit and at most once per cannonball per shot. Only a loose, unjointed iron or brick member that is descending after reaching at least 8 feet above the bard during the shot can remove 1 HP, once per member per shot. Wood, jointed members, fracture splinters, stationary contacts, and falling or landing alone remove no HP. Health persists across shots and rounds, the health bar updates during the shot, and death occurs only at 0 HP.
- A Normal Shot costs 50 coins plus 2 coins per power percentage point; a Large Shot costs 150 coins plus 2 coins per power percentage point. Charge the selected shot before simulation, block unaffordable shots, and never allow a player's balance below 0.
- Only one cannonball can exist at a time. Another shot can start only after the current shot settles, after which the other player gets the next firing turn unless they already passed. Either player can end firing without taking another shot.
- There is no trajectory preview at any point before firing.
- Physics determinism holds: identical starting state, angle, power, and random-seed-free conditions produce the same settled damage and tower state.
- Win-condition invariants hold: only troubadour HP reaching 0 ends the match; cannonballs remove exactly 1 HP, qualifying loose iron/brick falls remove 1 HP, and tower collapse alone never ends the match or awards coins.
- Restart and rematch reset names, wallets, health to 5 HP, reward flags, active player, phase, tower state, cannon settings, shot count, and physics state.
- Physics continues with standard gravity only; no shake-table motion, gravity selection, or floor-mass bodies are present.
- Supplied artwork is loaded from local files, has descriptive alternative text, and does not cause horizontal overflow at desktop or mobile widths.
- Member endpoint pairs snap to the selected grid (1 foot Simple or 0.5 foot Advanced), define the center/length/angle, and reject lengths below one selected grid interval. Advanced mode is the default. No separate beam, column, or brace behavior is exposed.
- Near-grid endpoints that land within 0.18 feet of another member's endpoint or centerline create a structural connection; shallow overlaps are accepted only for these near-endpoint connections. Collinear parallel members with centerline overlap greater than 0.18 feet, including exact duplicates, are rejected.
- The visible major grid squares represent 2 by 2 feet; Simple mode snaps at 1-foot intervals and Advanced mode at 0.5-foot intervals. No member footprint extends above 20 feet.
- Switching between grid modes cancels a pending first endpoint; Simple mode requires at least a 1-foot member and Advanced mode at least a 0.5-foot member.
- Unsupported members may be placed while building, but **Done Building** is blocked until every member touches the ground directly or connects to a ground-touching member. Physics test harnesses may still use unsupported members to verify gravity and fall-damage rules.
- Normal Shot costs `50 + 2 × power` coins and uses the standard cannonball mass; Large Shot costs `150 + 2 × power` coins and has twice the cannonball mass. A settled shot passes the firing turn to the opponent unless that player has passed or cannot afford a Normal Shot.

## Edge cases

- Both names are blank, one name is blank, or names contain leading/trailing whitespace.
- A member endpoint or rotated footprint is placed at every edge of the build area and immediately outside it; a cursor up to 1 foot below the bottom edge clamps to the `y = 0` row.
- Member endpoints are identical, less than one grid interval apart before snapping, or span exactly one grid interval.
- A build uses wood, brick, and iron in valid combinations until the coin balance reaches 0.
- A placement is attempted with 0 coins in the wallet.
- A tower first reaches 10 feet by moving a member, then is moved higher again after the reward is claimed.
- An isolated member reaches 10 feet, then is connected to the ground-supported tower.
- A tower has no supported structural member.
- A tower collapses without hitting its troubadour; the match remains active.
- A cannonball hits a troubadour, or a loose iron/brick member falls onto one, while their tower remains standing; wood, jointed members, and splinters do not deal bard damage.
- A direct cannonball hit and a qualifying loose iron/brick member hit occur during one shot; each distinct source body removes 1 HP, leaving a bard that started at 5 HP with 3 HP. Wood, jointed members, splinters, and non-qualifying falls do not cause damage.
- Restart is selected during flight, settling, or after a troubadour-death result.
- Fire is attempted during build, and build input is attempted during fire or simulation.
- A build phase ends with any unsupported member; the turn must remain in build until every member touches the ground or connects to a grounded member.
- Simple/Advanced grid switching is tested at the minimum member length and while a first endpoint is pending.
- Normal and Large shot costs are tested at 0, 50, and 100 power; each shot settles before the opponent receives the firing turn.
- Escape is pressed before a member's second endpoint; Delete is pressed with and without a selected member.
- Angle and power are entered at the minimum and maximum boundaries: 20/70 degrees and 0/100 percent.
- Normal and Large Shots are fired at 0, 50, and 100 power; each price updates, is deducted once per shot, and unaffordable shots are blocked while ending the firing phase remains available.
- Players alternate settled shots, pass/end their firing turns independently, and begin the next build round only after both have passed or cannot afford a Normal Shot.
- The application is loaded and played with network access disabled.

# Team Workflow
- Zachariah: build tower building feature. check cannon firing
- Nathan: build cannon firing feature. check coins
- Sebastian: build coins feature. check tower building
- Everyone: explain in Teams chat what we built, and tell teammates that it's ready for review and the next stage. Try to avoid working at the same time to avoid overwriting each others work, and coordinate commits/pushes to keep the most updated version.