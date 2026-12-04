# Purpose
Create a 2D browser game for two local hotseat players. Players build towers from wood, brick, and steel, then fire a cannon at the opponent's tower. The goal is to be the last player with a standing tower.

Each round has a build stage followed by a fire stage. Player 1 builds, then Player 2 builds; after both finish building, Player 1 fires, then Player 2 fires. Each shot targets the opponent's tower. The next round begins with Player 1 building after both shots resolve. Players repeat this sequence until a tower is defeated; if the firing shot defeats the opponent, the match ends immediately. If both towers are defeated by the same shot, the match is a draw. Both players begin with an identical starter tower so the first shots have targets.

# Inputs
## Match setup
- Start Game, Restart, Rematch, and Main Menu actions.
- Optional names for both players; default to `Player 1` and `Player 2` if blank.

## Building
- Select wood, brick, or steel.
- Use one Member tool to place, and the Select tool to edit, structural members.
- Every member is the same solid structural piece. The user sets its length and angle with two endpoints; there are no separate beam, column, or brace types.
- End the build phase with **Done Building**.

Placement snaps to a 0.5-foot grid, grouped by visible 2-by-2-foot major squares. All members are 0.22 feet thick and can be placed at any angle. Click or tap a snapped start point, then a snapped end point; the two points determine the member's position, length, and angle. Members must span at least one grid interval (0.5 feet), fit inside the build area, and avoid invalid overlap. Members do not need to touch the ground or another member; create pinned joints only where contact is detected, and let unsupported members fall during physics. Show both endpoint markers and a live length preview labeled in feet; use a snapped ghost footprint to indicate whether placement is valid. Invalid placement does not change the tower and gives clear feedback. Escape cancels a pending member endpoint.

In Select mode, drag a member to reposition it. Delete/Backspace removes the selected member, and Escape cancels pending endpoints or exits the current tool. Keep the identical wooden starter frames, with all diagonal pieces represented as ordinary solid members joined to the frame, and do not add floor masses.

The initial build-area bounds are x = -10 to 10 feet and y = -0.11 to 20 feet. The visible major grid cells are 2 feet square, and the maximum build height is 20 feet above ground. Validate each member's full footprint against the bounds, not only its endpoints or center point.

**Proposed initial budget and costs (confirm during design review):**
- Budget: 1,000 points per player per build phase.
- Wood: 100 points per member.
- Brick: 180 points per member.
- Steel: 260 points per member.
- Unspent budget does not carry over between turns.

## Firing
- Adjust cannon angle and power.
- Fire one cannonball per fire phase.
- No trajectory preview is provided.

**Proposed initial controls (confirm during design review):**
- Angle: 20–70 degrees toward the opponent.
- Power: 0–100 percent.
- Use mouse/touch controls and keyboard controls.
- Cannon position is fixed; only angle and power are adjustable.

# Calculations
## Physics
Use the locally bundled Matter.js 0.20.0 2D rigid-body engine. Simulate member rotation, standard Earth gravity (32.2 grid units/s²), collisions, friction, pinned structural joints, cannonball motion, and impact. Use fixed 1/60-second physics steps with an elapsed-time accumulator, independent of browser render rate. Convert member positions and dimensions consistently to the SVG world. Represent every member as an identical oriented rectangular body with material-specific mass and durability. Pinned joints keep their anchor points together while allowing relative rotation. Connections can fail under impact, after which members move and collide independently. Resolve the shot and allow the tower to settle before advancing turns. Identical initial conditions and inputs should produce the same result.

Do not implement a shake table, sinusoidal ground motion, alternate gravity modes, moment-frame joints or controls, or floor masses.

## Structural members
Every structural piece uses two snapped endpoints to set its center position, variable length, and orientation; no piece is restricted to a particular angle or category. Each member has a center position, length, uniform thickness, orientation in radians, material, and rigid-body physics. Structural dimensions, center positions, and joint anchors use feet. The identical starter tower is a wooden frame with four perimeter members and two diagonal members, all the same kind of solid piece and joined with pinned joints. Exact dimensions and connection strength are tuning parameters.

## Materials
- Wood: lowest cost and durability.
- Brick: medium cost and durability.
- Steel: highest cost and durability.

Exact member dimensions, mass, durability, friction, projectile properties, and damage values are tuning parameters. Choose values that make the three materials meaningfully different and test them through play.

## Cost and score
Track and display the remaining build budget during the build phase. The MVP has no separate points or scoring system; the winner is determined by the tower-standing condition.

## Win condition
A tower is defeated when its highest supported structural member remains below half of its starting height for two seconds after the physics simulation settles. If both towers meet this condition from the same shot, declare a draw.

# Outputs
- Render both towers, the arena, the active cannon, and the cannonball during its flight.
- Show the active player, current phase, selected material, remaining budget, angle, and power.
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
- Do not show a subtitle or tagline beneath the title.
- Flank the game title with one copy of the supplied cartoon troubadour on each side, facing inward in contrasting colors.
- Do not show the large historical troubadour portrait to the right of the title.
- Keep the flanking title troubadours visible on the main menu, match, and game-over screens.
- Names for both players.
- Start Game action.

## Match
- Arena showing both build areas and towers.
- Give each build area 20 feet of vertical grid space above ground, with the tower grounded near the bottom edge. Show 2-foot major grid squares and preserve 0.5-foot snapping. Do not show a build-mechanics explainer card beneath the arena.
- Build phase: Member placement and material selection controls, remaining budget, and **Done Building**. Do not show build instructions; show feedback only when an action needs it.
- Fire phase: angle, power, and **Fire**.
- Active player and phase indicator.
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
3. **Budget and points** — Implement per-phase budgets, material costs, remaining-budget display, and affordability feedback. Connect successful placements to the budget so a purchase is charged only after placement validation succeeds; failed placements do not change the budget.
4. **Cannon controls and projectile simulation** — Add angle and power controls, one-shot-per-fire-phase behavior, projectile flight, and the bundled Matter.js engine for universal rigid members, pinned joints, collisions, and fixed-step settling. Use standard Earth gravity only. Do not add a shake table or show a trajectory preview.
5. **Structural damage and match results** — Add material-specific durability and damage, member removal and tower settling, the defeat threshold and settle timer, turn advancement after a shot, and winner/draw results.
6. **Integration, tuning, and acceptance testing** — Integrate the features, tune starter towers and physics values, complete desktop/mobile and keyboard/touch interactions, and verify the acceptance criteria, test cases, property checks, and edge cases in this spec, including offline play.

# Design Review
## Acceptance criteria
- Two local players can start a match and take turns building and firing.
- Every placed piece is the same kind of solid member, with its angle and length defined by the user's endpoints; only wood, brick, and steel are available as materials.
- Placement rejects overlaps, out-of-bounds members, and purchases above the remaining budget without changing state; unsupported members are allowed and fall under gravity during simulation.
- The Select tool supports snapped member movement and deletion; Escape cancels pending endpoints or deactivates the current tool.
- Pinned joints permit relative rotation and connect members at detected contacts, including the starter tower's diagonal pieces; unsupported members have no joints and fall during simulation.
- Each fire phase permits one shot and provides no trajectory preview.
- The Matter.js simulation uses fixed 1/60-second steps, standard gravity, collisions, and cannon impacts, then settles the tower before turn advancement.
- The match announces a winner when one tower is defeated and a draw if both are defeated by the same shot.
- There is no shake table, sinusoidal ground motion, alternate gravity mode, moment-frame behavior, or floor-mass placement.
- Restart and rematch return the game to a clean initial state.
- The game can be played without a network connection.
- The bundled physics engine loads without a network connection.
- Each build area is 20 feet wide and 20 feet high, with visible 2-foot major squares and 0.5-foot snap spacing.

## Proposed defaults to confirm
- Starter tower design and grid/build-area dimensions.
- 1,000-point budget per build phase; costs of 100/180/260 for wood/brick/steel.
- Build phases last 60 seconds, with **Done Building** available to end early.
- Fire phase has no timer.
- Cannon position is movable; angle and power are adjustable.
- Tower defeat uses the half-height threshold and two-second settle period described above.
- Final visual style and asset requirements.

# Validation plan

Test values use the proposed defaults in this specification. Tuning values such as starter-tower dimensions and physics constants must remain fixed within a test run.

## Test cases

1. **Start a match with blank names**
   - Exact inputs: Start Game with both name fields set to `""`.
   - Expected output: A match starts, Player 1 is active, the build phase is displayed, and both players receive a 1,000-point budget. Player 1 and Player 2 are shown as `Player 1` and `Player 2`; both starter towers use the same six-member wooden frame, including two diagonal members.

2. **Buy and place valid structural members**
   - Exact inputs: Select wood; click endpoints `(2, 0)` and `(2, 2)` feet. Select brick; click `(0.5, 2)` and `(2.5, 2)` feet. Select steel; click `(2, 2)` and `(2, 4)` feet.
   - Expected output: All three identical member types appear at the requested endpoint pairs, with centers `(2, 1)`, `(1.5, 2)`, and `(2, 3)` feet and lengths of 2 feet; they connect to the ground or existing tower. Remaining budget is 460 points (`1000 - 100 - 180 - 260`). No member is placed beyond the build-area boundary.

3. **Reject an overlap and preserve state**
   - Exact inputs: Place a wood member using endpoints `(2, 0)` and `(2, 2)` feet, then attempt a brick member using the same endpoints.
   - Expected output: The first member remains the only member at those endpoints; budget remains reduced by only 100 points; the second placement produces clear feedback; and no brick purchase is charged.

4. **Reject purchases outside the budget**
   - Exact inputs: Set the active player's remaining budget to `100` points, select brick, and attempt to place a member using endpoints `(0.5, 2)` and `(2.5, 2)` feet in the active player's build area.
   - Expected output: No member is added, the budget remains `100` points, and clear feedback states that brick costs `180` points and exceeds the remaining budget.

5. **Fire once and advance the turn**
   - Exact inputs: Complete Player 1's build phase, complete Player 2's build phase, set angle to `45` degrees and power to `50` percent, fire once as Player 1 and wait for settling, then fire once as Player 2 and wait for settling. Try `Fire` again during simulation and before Player 1's next fire phase.
   - Expected output: The order is Player 1 builds, Player 2 builds, Player 1 fires, Player 2 fires, then Player 1 begins the next build round. Each player fires exactly one cannonball at the opponent's tower per round; no trajectory preview is displayed; build/fire inputs are disabled during simulation; and another shot is rejected until the next round.

6. **Edit and place members**
   - Exact inputs: In Player 1's build phase, place a member with endpoints `(2, 0)` and `(2, 2)` feet; switch to Select, drag it to center `(2.5, 1)` feet, and press Delete. Then place a diagonal member with endpoints `(2, 0)` and `(2.5, 0.5)` feet; press Escape after setting only its first endpoint.
   - Expected output: The member ghost follows both snapped endpoints, shows its length in feet, and indicates invalid footprints; the selected member moves and deletes without changing Player 2's tower; the diagonal member is placed at the chosen angle; Escape cancels a pending placement without adding a member.

7. **Simulate a cannon impact**
   - Exact inputs: Complete a build phase, set angle to `45` degrees and power to `50` percent, and fire once.
   - Expected output: The cannonball and tower use Matter.js bodies/constraints under standard gravity; a collision visibly transfers impulse to the tower; the simulation advances at fixed 1/60-second steps, does not show a predicted trajectory, and advances the turn only after the shot and tower settle.

8. **Load title artwork offline**
   - Exact inputs: Open `index.html` without network access at desktop width and at `375` pixels wide; start a match and inspect the title lockup.
   - Expected output: The main menu shows one inward-facing cartoon troubadour on either side of the title in contrasting colors, with no large historical portrait on the right. The title art loads from local assets, the match and game-over title lockups flank the title with the same two figures, and neither viewport has horizontal overflow.

9. **Check the scaled build area**
   - Exact inputs: Start a match at `1280 × 800` pixels, inspect the active build area, place a member with endpoints `(-9, 0)` and `(-8.5, 0.5)` feet, then resize the viewport to `375 × 812` pixels.
   - Expected output: Major grid squares represent 2 by 2 feet, endpoint snapping remains at 0.5-foot intervals, and each player has a 20-by-20-foot build area. The member is placed with a length of approximately 0.71 feet; the grid occupies a `720 × 720`-unit rectangle in a `720 × 760`-unit SVG viewBox; the maximum member footprint height is 20 feet; no build-mechanics explainer card appears below the arena; and the layout has no horizontal overflow at either viewport.

10. **Keep the build phase free of instructions**
   - Exact inputs: Start a match and inspect the build phase before and after placing a member.
   - Expected output: No step-by-step build instructions or scale/material explainer text appears; controls remain available and action feedback appears only when relevant.

11. **Place an unsupported member**
   - Exact inputs: In Player 1's build phase, place a member with endpoints `(-8, 8)` and `(-7, 8)` feet. Finish both build phases, fire once as Player 1, then fire as Player 2 and wait for Player 1's tower physics to settle.
   - Expected output: The member is accepted without creating joints, remains within the build bounds, and falls under gravity to the ground during the later physics simulation. Existing overlap and boundary checks still reject invalid placements.

## Property checks

- Placement invariants hold after every action: each member's footprint is inside its player's build area; member bodies do not overlap except at valid connections; members may be disconnected, with joints created only at detected contacts; and a successful purchase charges exactly its material cost.
- Every structural piece has the same member type, material, center position, length, uniform thickness, and orientation; both starter towers have matching rigid members and connections.
- Every structural joint references existing members and provides a connection type and anchor point for the physics engine.
- Pinned joints constrain translation at their anchors while allowing connected members to rotate relative to one another; no moment-frame behavior is present.
- Fixed-step physics produces the same result for identical starting towers and cannon inputs regardless of browser render rate.
- Budget invariants hold: remaining budget is always between 0 and 1,000; a successful placement changes it only by the selected material cost; failed placements and overlap, boundary, or purchase checks change it by 0.
- Unspent budget carries into the next build phase, and both players receive 1,000 points at the start of every build phase.
- Turn invariants hold: both players build in order before either fires; both players then fire in the same order before the next round. Only the active player can place or fire, and a completed second fire phase advances to Player 1's next build phase.
- Only one cannonball can exist for one fire phase; a second `Fire` action is ignored or disabled until the next turn.
- There is no trajectory preview at any point before firing.
- Physics determinism holds: identical starting state, angle, power, and random-seed-free conditions produce the same settled damage and tower state.
- Win-condition invariants hold: defeat requires the highest supported member to remain below half of the starting height for two continuous seconds after the physics settles; a simultaneous defeat of both towers produces a draw.
- Restart and rematch reset names, budget, active player, phase, tower state, cannon settings, shot count, and physics state.
- Physics continues with standard gravity only; no shake-table motion, gravity selection, or floor-mass bodies are present.
- Supplied artwork is loaded from local files, has descriptive alternative text, and does not cause horizontal overflow at desktop or mobile widths.
- Member endpoint pairs snap to the 0.5-foot grid, define the center/length/angle, and reject lengths below 0.5 feet. No separate beam, column, or brace behavior is exposed.
- The visible major grid squares represent 2 by 2 feet; finer 0.5-foot snap positions remain available, and no member footprint extends above 20 feet.
- Unsupported members are accepted when they fit within bounds and do not overlap; they have no pinned joints and fall under gravity when physics runs.

## Edge cases

- Both names are blank, one name is blank, or names contain leading/trailing whitespace.
- A member endpoint or rotated footprint is placed at every edge of the build area and immediately outside it.
- Member endpoints are identical, less than one grid interval apart before snapping, or span exactly one grid interval.
- A build uses wood, brick, and steel in every valid supported combination until the remaining budget is 0.
- A placement is attempted with 0 remaining points.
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
- Nathan: build cannon firing feature. check points/money
- Sebastian: build points/money feature. check tower building
- Everyone: explain in Teams chat what we built, and tell teammates that it's ready for review and the next stage. Try to avoid working at the same time to avoid overwriting each others work, and coordinate commits/pushes to keep the most updated version.
