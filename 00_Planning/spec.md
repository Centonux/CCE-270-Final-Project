# Purpose
Create a 2D browser game for two local hotseat players. Players build towers from wood, brick, and iron, then fire a cannon at the opponent's tower. The goal is to be the last player with a standing tower.

Each round has a build stage followed by a fire stage. Player 1 builds, then Player 2 builds; after both finish building, Player 1 fires, then Player 2 fires. Each shot targets the opponent's tower. The next round begins with Player 1 building after both shots resolve. Players repeat this sequence until a tower is defeated; if the firing shot defeats the opponent, the match ends immediately. If both towers are defeated by the same shot, the match is a draw. Both players begin with an identical starter tower so the first shots have targets.

# Inputs
## Match setup
- Start Game, Restart, Rematch, and Main Menu actions.
- Optional names for both players; default to `Player 1` and `Player 2` if blank.

## Building
- Select wood, brick, or iron; selecting a material automatically activates the Member tool.
- Use one Member tool to place, and the Select tool to edit, structural members.
- Every member is the same solid structural piece. The user sets its length and angle with two endpoints; there are no separate beam, column, or brace types.
- End the build phase with **Done Building**.

Placement snaps to a 0.5-foot grid, grouped by visible 2-by-2-foot major squares. All members have the same 0.22-foot collision thickness. Render the placement ghost at 0.32 feet thick for visibility without changing the placed member's footprint or collision geometry. Render brick members 1.75 times thicker for a heavier masonry appearance without changing collision geometry or physics; give brick a red running-bond mortar texture and wood a lighter golden finish so the materials are easy to distinguish. Wood and iron members can be placed at any angle; brick members must be vertical, with both endpoints on the same x-coordinate. For brick previews, lock the end point's x-coordinate to the start point while the pointer moves, keeping the ghost vertically aligned. Keep the ghost inside the active build area and hide it when the pointer leaves that area. Click or tap a snapped start point, then a snapped end point; the two points determine the member's position, length, and angle. Members must span at least one grid interval (0.5 feet), fit inside the build area, and avoid invalid overlap. Members do not need to touch the ground or another member; create pinned joints only where contact is detected, and let unsupported members fall during physics. Show both endpoint markers and a live length preview labeled in feet; use a snapped ghost footprint to indicate whether placement is valid. Invalid placement does not change the tower and gives clear feedback. Escape cancels a pending member endpoint.

In Select mode, drag a member to reposition it. Delete/Backspace removes the selected member, and Escape cancels pending endpoints or exits the current tool. Keep the identical wooden starter frames, with all diagonal pieces represented as ordinary solid members joined to the frame, and do not add floor masses.

The initial build-area bounds are x = -10 to 10 feet and y = -0.11 to 20 feet. The visible major grid cells are 2 feet square, and the maximum build height is 20 feet above ground. Validate each member's full footprint against the bounds, not only its endpoints or center point.

## Starting coins and rewards
- Each player starts the match with 1,000 coins. Their coin balance persists across rounds, and unused coins carry forward; restarting or rematching resets the balance.
- Wood: 100 coins per member.
- Brick: 180 coins per member.
- Iron: 260 coins per member.
- Deduct a material's cost only after its member passes placement validation. Moving or deleting a member does not refund its cost.
- During a build phase, award each player 200 coins once per match the first time any member's full footprint reaches 10 feet above ground through placement or movement. Unsupported members count toward this height.
- Award the player who defeats the opponent's tower 300 coins. The match ends at defeat, so show this victory reward and each player's final coin balance on the result screen.

## Firing
- Adjust cannon angle and power.
- Fire one cannonball per fire phase.
- Show an ornate medieval cannon on the active player's side, aimed toward the opponent's tower. Give it a black iron barrel with iron bands, a timber carriage with raised side cheeks that overlap part of the barrel around its pivot, and wood-colored wheels spaced apart on a longer wheelbase; the angle control aims the barrel.
- Add a brief muzzle flash when firing. Keep the cannon fixed in place and do not show a predicted projectile path.
- During the shot, visibly render the metallic cannonball traveling from the cannon's muzzle across the arena to the opponent's tower.
- No trajectory preview is provided.

**Proposed initial controls (confirm during design review):**
- Angle: 20–70 degrees toward the opponent.
- Power: 0–100 percent.
- Use mouse/touch controls and keyboard controls.
- Cannon position is fixed; only angle and power are adjustable.

# Calculations
## Physics
Use the locally bundled Matter.js 0.20.0 2D rigid-body engine. Simulate member rotation, standard Earth gravity (32.2 feet/s², converted to the 36-SVG-units-per-foot world), collisions, friction, pinned structural joints, cannonball motion, and impact. Use fixed 1/60-second physics steps with an elapsed-time accumulator, independent of browser render rate. Convert member positions and dimensions consistently to the SVG world. Represent every member as an identical oriented rectangular body with material-specific mass and fracture resistance. Scale cannonball impact damage by the struck member's material, accumulate subcritical damage across shots, visibly show cracking as a member weakens, and fracture a member when its damage reaches its material threshold. Animate each fracture into smaller physical splinters that scatter, collide, and settle on the ground. Keep settled debris visible as non-buildable scenery for the rest of the match; debris is not a tower member and does not affect placement or defeat checks. Remove fractured members and their pinned joints from the simulation and tower state so the remaining structure can collapse. Pinned joints keep their anchor points together while allowing relative rotation; connections can also fail under impact, after which members move and collide independently. Resolve the shot and allow the tower to settle before advancing turns. Identical initial conditions and inputs should produce the same result.

Do not implement a shake table, sinusoidal ground motion, alternate gravity modes, moment-frame joints or controls, or floor masses.

## Structural members
Every structural piece uses two snapped endpoints to set its center position, variable length, and orientation; no piece is restricted to a particular angle or category. Each member has a center position, length, uniform thickness, orientation in radians, material, and rigid-body physics. Structural dimensions, center positions, and joint anchors use feet. The identical starter tower is a wooden frame with four perimeter members and two diagonal members, all the same kind of solid piece and joined with pinned joints. Exact dimensions and connection strength are tuning parameters.

## Materials
- Wood: lowest cost and durability.
- Brick: medium cost and durability.
- Iron: highest cost and durability.

Exact member dimensions, mass, durability, friction, projectile properties, and damage values are tuning parameters. Choose values that make the three materials meaningfully different and test them through play.

## Coins and economy
Show both players' coin balances prominently in a scoreboard above the arena throughout the match, and show each material's cost during the build phase. Add an original decorative medieval coin emblem beside displayed coin values, including balances, prices, and payouts, while retaining written coin units. Balances persist across rounds; successful placements deduct the selected material's cost, and invalid or unaffordable placements do not charge. Award the 200-coin height reward once per player per match when placement or movement first reaches 10 feet, and a 300-coin victory reward when a player defeats the opponent's tower. Show both final coin balances and the victory payout on the result screen.

## Win condition
A tower is defeated when its highest supported structural member remains below half of its starting height for two seconds after the physics simulation settles. If both towers meet this condition from the same shot, declare a draw.

# Outputs
- Render both towers, the arena, the active cannon, and the cannonball during its flight.
- Show the active player, current phase, selected material and cost, both players' coin balances above the arena, angle, and power.
- Show tower damage and the settled result after each shot.
- Show whose turn is next.
- Display a clear winner or draw message at match end.
- Provide clear feedback for invalid placement and unavailable actions.
- Do not display a predicted projectile path or landing point.

# Out of scope
- Different cannon choices or ammunition.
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
- Give each build area 20 feet of vertical grid space above ground, with the tower grounded near the bottom edge. Show 2-foot major grid squares and preserve 0.5-foot snapping. Zoom in modestly during build, then zoom out both towers during firing and simulation to increase their visible separation without changing the build grid or physics. Do not show a build-mechanics explainer card beneath the arena.
- Show each player's name and coin balance in that player's arena panel, replacing the generic player number.
- Put the turn number and phase indicator in the match header between the title and match actions; wrap them responsively on narrow screens. Do not show a separate status row above the arena.
- Build phase: Member placement, material costs, and **Done Building** share one horizontal toolbar on desktop and wrap responsively on narrow screens. Do not show build instructions; show feedback only when an action needs it.
- Fire phase: keep the angle and power controls to the left of **Fire** on wide screens; on narrow screens, place **Fire** beneath them and align it to the right.
- Indicate the active player in that player's arena panel and keep the phase indicator prominent in the header; do not repeat the **Build phase** heading below the build area.
- Simulation state while the cannonball and structure physics resolve.
- Restart and Main Menu actions.

## Game over
- Winner or draw message.
- Final tower state.
- Rematch and Main Menu actions.

# Platforms and Structure
Responsive web application for desktop and mobile browsers. The MVP runs locally in one browser without accounts, a server, or a network connection.

Keep match state, build rules, cannon controls, physics, and rendering sufficiently separated to allow each to be changed independently. Prevent build inputs during firing and simulation, and prevent firing while the opponent is active. Restarting or starting a rematch resets all match state.

# Stages
Build and integrate the MVP in these six stages. Each stage should be playable or verifiable before moving on, and changes should be shared with the team for review.

1. **App foundation and match flow** — Set up the responsive browser app, separate match state from rendering and controls, and create the main menu, arena, and game-over screen layouts. Implement player names and defaults, identical starter towers, both players building before either fires, both players firing before the next round, active-player indicators, and clean start, restart, rematch, and main-menu transitions. Confirm the app loads locally without network access and gate actions that are unavailable in the current phase.
2. **Tower building** — Add the build grid and areas, one universal member tool, material selection, snapping, and placement validation for bounds and overlap. Allow unsupported members and create joints only for actual contacts. Keep affordability and budget charging out of this stage; placements use the budget system added in Stage 3.
3. **Coins and economy** — Implement persistent in-match coin balances, material costs, coin displays, affordability feedback, the one-time height reward, and the tower-defeat reward. Charge only after placement validation succeeds; failed or unaffordable placements do not change a balance.
4. **Cannon controls and projectile simulation** — Add the fixed black iron cannon on the active player's side, its elevated wooden pivot mount and wooden wheels, angle and power controls, one-shot-per-fire-phase behavior, visible cannonball flight from muzzle to opponent, and the bundled Matter.js engine for universal rigid members, pinned joints, collisions, and fixed-step settling. Use standard Earth gravity only. Do not add a shake table or show a trajectory preview.
5. **Structural damage and match results** — Add material-specific durability and damage, member removal and tower settling, the defeat threshold and settle timer, turn advancement after a shot, and winner/draw results.
6. **Integration, tuning, and acceptance testing** — Integrate the features, tune starter towers and physics values, complete desktop/mobile and keyboard/touch interactions, and verify the acceptance criteria, test cases, property checks, and edge cases in this spec, including offline play.

# Design Review
## Acceptance criteria
- Two local players can start a match and take turns building and firing.
- Every placed piece is the same kind of solid member, with its angle and length defined by the user's endpoints; only wood, brick, and iron are available as materials. Wood and iron can be placed at any angle; brick must be vertical.
- Placement rejects overlaps, out-of-bounds members, and unaffordable purchases without changing the tower or wallet; unsupported members are allowed and fall under gravity during simulation.
- Both players start with 1,000 coins; material costs are 100 coins for wood, 180 for brick, and 260 for iron. Coin balances carry over between rounds and remain visible in the scoreboard above the arena.
- Reaching 10 feet during a build phase by placing or moving a member awards 200 coins once per player per match; defeating the opponent awards 300 coins and shows the victory reward and both final coin balances.
- The Select tool supports snapped member movement and deletion; Escape cancels pending endpoints or deactivates the current tool.
- Pinned joints permit relative rotation and connect members at detected contacts, including the starter tower's diagonal pieces; unsupported members have no joints and fall during simulation.
- Each fire phase permits one shot and provides no trajectory preview.
- Show a fixed black iron cannon with wooden side cheeks partly overlapping the barrel at its elevated pivot, plus wooden wheels, in the active player's arena; aim it toward the defender's tower, flash at the muzzle when firing, and visibly move the metallic cannonball from the muzzle across the arena to the defender.
- The Matter.js simulation uses fixed 1/60-second steps and standard gravity; cannon impacts damage and fracture members according to material, visibly mark accumulated damage, remove fractured members and joints, and settle the tower before turn advancement.
- Fractured members splinter into moving debris that settles on the ground and remains visible as non-buildable scenery without counting toward tower strength.
- A brick placement preview stays vertical and within the active build area, and is hidden when the pointer leaves that area.
- The match announces a winner when one tower is defeated and a draw if both are defeated by the same shot.
- There is no shake table, sinusoidal ground motion, alternate gravity mode, moment-frame behavior, or floor-mass placement.
- Restart and rematch return the game to a clean initial state.
- The game can be played without a network connection.
- The bundled physics engine loads without a network connection.
- Each build area is 20 feet wide and 20 feet high, with visible 2-foot major squares and 0.5-foot snap spacing.

## Proposed defaults to confirm
- Starter tower design and grid/build-area dimensions.
- 1,000 starting coins per player; costs of 100/180/260 for wood/brick/iron; 200 coins once at 10 feet; 300 coins for defeating the opponent.
- Build phases last 60 seconds, with **Done Building** available to end early.
- Fire phase has no timer.
- Cannon position is fixed; angle and power are adjustable.
- Tower defeat uses the half-height threshold and two-second settle period described above.
- Final visual style and asset requirements.

# Validation plan

Test values use the proposed defaults in this specification. Tuning values such as starter-tower dimensions and physics constants must remain fixed within a test run.

## Test cases

1. **Start a match with blank names**
   - Exact inputs: Start Game with both name fields set to `""`.
   - Expected output: A match starts, Player 1 is active, the build phase is displayed, and the coin scoreboard shows 1,000 coins for both players. Player 1 and Player 2 are shown as `Player 1` and `Player 2`; both starter towers use the same six-member wooden frame, including two diagonal members.

2. **Buy and place valid structural members**
   - Exact inputs: Select wood; click endpoints `(2, 0)` and `(2, 2)` feet. Select brick; click `(4, 0)` and `(4, 2)` feet. Select iron; click `(2, 2)` and `(4, 4)` feet.
   - Expected output: Selecting each material automatically activates the Member tool, and all three identical member types appear at the requested endpoint pairs. Their centers are `(2, 1)`, `(4, 1)`, and `(3, 3)` feet, with lengths of 2, 2, and approximately 2.83 feet; the brick is vertical and the iron is diagonal. The wallet is 460 coins (`1000 - 100 - 180 - 260`). No member is placed beyond the build-area boundary.

3. **Reject an overlap and preserve state**
   - Exact inputs: Place a wood member using endpoints `(2, 0)` and `(2, 2)` feet, then attempt a brick member using the same endpoints.
   - Expected output: The first member remains the only member at those endpoints; the wallet remains reduced by only 100 coins; the second placement produces clear feedback; and no brick purchase is charged.

4. **Reject purchases above the available balance**
   - Exact inputs: Set the active player's wallet to `100` coins, select brick, and attempt to place a member using endpoints `(-8, 2)` and `(-8, 4)` feet.
   - Expected output: No member is added, the wallet remains `100` coins, and clear feedback states that brick costs `180` coins and exceeds the available balance.

5. **Fire once and advance the turn**
   - Exact inputs: Complete Player 1's build phase, complete Player 2's build phase, set angle to `45` degrees and power to `50` percent, fire once as Player 1 and wait for settling, then fire once as Player 2 and wait for settling. Try `Fire` again during simulation and before Player 1's next fire phase.
   - Expected output: The order is Player 1 builds, Player 2 builds, Player 1 fires, Player 2 fires, then Player 1 begins the next build round. Each player fires exactly one cannonball at the opponent's tower per round; on wide screens the Fire button is to the right of angle and power controls, and on narrow screens it appears beneath them aligned right; no trajectory preview is displayed; build/fire inputs are disabled during simulation; and another shot is rejected until the next round.

6. **Edit and place members**
   - Exact inputs: In Player 1's build phase, place a member with endpoints `(2, 0)` and `(2, 2)` feet; switch to Select, drag it to center `(2.5, 1)` feet, and press Delete. Then place a diagonal member with endpoints `(2, 0)` and `(2.5, 0.5)` feet; press Escape after setting only its first endpoint.
   - Expected output: The member ghost follows both snapped endpoints, shows its length in feet, and indicates invalid footprints; the selected member moves and deletes without changing Player 2's tower; the diagonal member is placed at the chosen angle; Escape cancels a pending placement without adding a member.

7. **Simulate a cannon impact**
   - Exact inputs: Complete a build phase, set angle to `45` degrees and power to `50` percent, and fire once.
   - Expected output: A fixed black iron cannon with raised wooden cheeks covering part of the barrel at its pivot and wood-colored wheels appears on the active player's side. It aims at the defender's tower, flashes briefly, and the metallic cannonball is visibly animated from the muzzle across the arena to the tower. The cannonball and tower use Matter.js bodies/constraints under standard Earth gravity; a collision visibly transfers impulse to the tower; the simulation advances at fixed 1/60-second steps, shows no predicted trajectory, and advances the turn only after the shot and tower settle.

8. **Load title artwork offline**
   - Exact inputs: Open `index.html` without network access at desktop width and at `375` pixels wide; start a match and inspect the title lockup.
   - Expected output: The main menu shows the complete title logo, including both inward-facing cartoon troubadours and the decorative rule, within the coat-of-arms shield; these elements retain the same relative positions and proportions at desktop and mobile sizes. It has no large historical portrait on the right, no "A TWO-PLAYER TOWER SMASHER" eyebrow, and none of the three numbered guidance boxes. The title art loads from local assets; match and game-over title lockups flank the title with the same two figures and have no shield; and neither viewport has horizontal overflow.

9. **Check the scaled build area**
   - Exact inputs: Start a match at `1280 × 800` pixels, inspect the active build area, place a member with endpoints `(-9, 0)` and `(-8.5, 0.5)` feet, then resize the viewport to `375 × 812` pixels.
   - Expected output: Major grid squares represent 2 by 2 feet, endpoint snapping remains at 0.5-foot intervals, and each player has a 20-by-20-foot build area. The member is placed with a length of approximately 0.71 feet; the grid occupies a `720 × 720`-unit rectangle in a `720 × 760`-unit SVG viewBox; the desktop build areas are visibly enlarged within their panels; the build toolbar is on one row at desktop width; the maximum member footprint height is 20 feet; no build-mechanics explainer card appears below the arena; and the layout has no horizontal overflow at either viewport.

10. **Keep the build phase free of instructions**
   - Exact inputs: Start a match and inspect the build phase before and after placing a member.
   - Expected output: No step-by-step build instructions or scale/material explainer text appears; controls remain available and action feedback appears only when relevant.

11. **Place an unsupported member**
   - Exact inputs: In Player 1's build phase, place a member with endpoints `(-8, 8)` and `(-7, 8)` feet. Finish both build phases, fire once as Player 1, then fire as Player 2 and wait for Player 1's tower physics to settle.
   - Expected output: The member is accepted without creating joints, remains within the build bounds, and falls under gravity to the ground during the later physics simulation. Existing overlap and boundary checks still reject invalid placements.

12. **Earn the height reward once**
   - Exact inputs: In Player 1's build phase, place a wood member with endpoints `(-8, 9.5)` and `(-8, 10)` feet, then place another wood member with endpoints `(-7, 11)` and `(-7, 11.5)` feet.
   - Expected output: The first member costs 100 coins and raises the wallet from 1,000 to 1,100 coins after the 200-coin height reward. The second member costs 100 coins without awarding the height reward again; the final wallet is 1,000 coins.

13. **Earn the tower-defeat reward**
   - Exact inputs: Resolve a Player 1 shot with the opponent marked defeated.
   - Expected output: The match ends, Player 1 receives a 300-coin victory reward, and the result screen shows that reward and both players' final coin balances. Non-defeating shots award no victory reward.

14. **Keep brick ghosts vertical**
   - Exact inputs: In a fresh Player 1 build phase, select brick, set the start point at `(4, 2)` feet, then move the pointer to `(6, 4)` feet before placing the end point.
   - Expected output: The ghost end point remains at `x = 4` feet while following the pointer's snapped height, previews a 2-foot vertical member, and places that member vertically for 180 coins. A non-vertical brick member remains invalid.

15. **Zoom the arena by phase**
   - Exact inputs: Start a match at `1280 × 800` pixels and inspect both build-area scenes. Complete both build phases, inspect the fire phase, fire once, and inspect the simulation. Repeat the view-size check at `375 × 812` pixels.
   - Expected output: At desktop width, both scenes are 340 CSS pixels wide during build and 250 CSS pixels wide during fire and simulation, leaving a larger visible gap between towers when firing. At 375 pixels, scenes remain larger during build (about 131 pixels) than firing (about 102 pixels), with no horizontal overflow. The 20-by-20-foot build grid and 0.5-foot snapping remain unchanged.

16. **Distinguish wood and brick materials**
   - Exact inputs: Inspect the starter wood members, then place a vertical brick member with endpoints `(4, 2)` and `(4, 4)` feet.
   - Expected output: Wood has a lighter golden finish; brick is clearly redder and shows a running-bond mortar texture. Brick retains its visual thickness without changing collision geometry.

17. **Improve placement ghost visibility**
   - Exact inputs: In a fresh Player 1 build phase, select each material and move the placement ghost between snapped endpoints without placing it; then place a wood member with endpoints `(4, 2)` and `(4, 4)` feet.
   - Expected output: Wood, brick, and iron placement ghosts use a 0.32-foot base thickness, with brick retaining its 1.75-times visual scale. The placed wood member remains 0.22 feet thick, spans 2 feet, and costs 100 coins.

## Property checks

- Placement invariants hold after every action: each member's footprint is inside its player's build area; member bodies do not overlap except at valid connections; members may be disconnected, with joints created only at detected contacts; and a successful purchase charges exactly its material cost.
- Every structural piece has the same member type, material, center position, length, uniform thickness, and orientation; both starter towers have matching rigid members and connections.
- Wood and iron members may use any angle; every brick member is vertical.
- Every structural joint references existing members and provides a connection type and anchor point for the physics engine.
- Pinned joints constrain translation at their anchors while allowing connected members to rotate relative to one another; no moment-frame behavior is present.
- Fixed-step physics produces the same result for identical starting towers and cannon inputs regardless of browser render rate.
- Coin balances never fall below 0; a successful placement deducts exactly the selected material cost; invalid or unaffordable placements change the balance by 0. Rewards may increase a balance above 1,000 coins.
- Unspent coins carry into every later round. Each player receives 1,000 coins only at match start; restart and rematch reset both balances and reward flags.
- The 10-foot height reward is issued at most once per player per match, and the 300-coin tower-defeat reward is issued only to the winner.
- Turn invariants hold: both players build in order before either fires; both players then fire in the same order before the next round. Only the active player can place or fire, and a completed second fire phase advances to Player 1's next build phase.
- Only one cannonball can exist for one fire phase; a second `Fire` action is ignored or disabled until the next turn.
- There is no trajectory preview at any point before firing.
- Physics determinism holds: identical starting state, angle, power, and random-seed-free conditions produce the same settled damage and tower state.
- Win-condition invariants hold: defeat requires the highest supported member to remain below half of the starting height for two continuous seconds after the physics settles; a simultaneous defeat of both towers produces a draw.
- Restart and rematch reset names, wallets, reward flags, active player, phase, tower state, cannon settings, shot count, and physics state.
- Physics continues with standard gravity only; no shake-table motion, gravity selection, or floor-mass bodies are present.
- Supplied artwork is loaded from local files, has descriptive alternative text, and does not cause horizontal overflow at desktop or mobile widths.
- Member endpoint pairs snap to the 0.5-foot grid, define the center/length/angle, and reject lengths below 0.5 feet. No separate beam, column, or brace behavior is exposed.
- The visible major grid squares represent 2 by 2 feet; finer 0.5-foot snap positions remain available, and no member footprint extends above 20 feet.
- Unsupported members are accepted when they fit within bounds and do not overlap; they have no pinned joints and fall under gravity when physics runs.

## Edge cases

- Both names are blank, one name is blank, or names contain leading/trailing whitespace.
- A member endpoint or rotated footprint is placed at every edge of the build area and immediately outside it.
- Member endpoints are identical, less than one grid interval apart before snapping, or span exactly one grid interval.
- A build uses wood, brick, and iron in valid combinations until the coin balance reaches 0.
- A placement is attempted with 0 coins in the wallet.
- A tower first reaches 10 feet by moving a member, then is moved higher again after the reward is claimed.
- A tower has no supported structural member.
- One tower reaches the defeat threshold but not the two-second settle period.
- Both towers reach the defeat threshold after the same shot.
- Restart is selected during flight, settling, or after a result while a two-second defeat timer is pending.
- Fire is attempted during build, and build input is attempted during fire or simulation.
- Escape is pressed before a member's second endpoint; Delete is pressed with and without a selected member.
- Angle and power are entered at the minimum and maximum boundaries: 20/70 degrees and 0/100 percent.
- The application is loaded and played with network access disabled.

# Team Workflow
- Zachariah: build tower building feature. check cannon firing
- Nathan: build cannon firing feature. check coins
- Sebastian: build coins feature. check tower building
- Everyone: explain in Teams chat what we built, and tell teammates that it's ready for review and the next stage. Try to avoid working at the same time to avoid overwriting each others work, and coordinate commits/pushes to keep the most updated version.