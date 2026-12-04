# Purpose
Create a 2D browser game for two local hotseat players. Players build towers from wood, brick, and steel, then fire a cannon at the opponent's tower. The goal is to be the last player with a standing tower.

Each player's turn has a build phase followed by a fire phase. Players alternate turns until a tower is defeated. If both towers are defeated by the same shot, the match is a draw. Both players begin with a small starter tower so the first shot has a target; the starter tower's size and materials must be consistent for both players.

# Inputs
## Match setup
- Start Game, Restart, Rematch, and Main Menu actions.
- Optional names for both players; default to `Player 1` and `Player 2` if blank.

## Building
- Select wood, brick, or steel.
- Select a structural member type: beam or column.
- Place structural members in the active player's build area.
- End the build phase with **Done Building**.

Placement snaps to a 0.5-grid-unit grid. Stage 2 members are 2 grid units long and 0.22 grid units thick; beams are horizontal and columns are vertical. Click or tap the active player's grid to place the selected member and material. Members must fit inside the build area, avoid invalid overlap, and connect to the ground or an existing member. Invalid placement does not change the tower and gives clear feedback. Material selection does not charge budget until Stage 3.

The initial build-area bounds are x = -3 to 3 grid units and y = -0.11 to 4.4 grid units. Validate each member's full footprint against the bounds, not only its center point.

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
Use a 2D rigid-body physics engine to simulate member rotation, gravity, collisions, friction, structural support, projectile motion, and impact. Represent each beam and column as an oriented rectangular body with material-specific mass and durability. Connections transfer load while intact and can break under impact. Resolve damage and member removal, then allow the tower to settle before the turn changes. Identical initial conditions and inputs should produce the same result.

## Structural members
Beams are horizontal members and columns are vertical members when placed. Each member has a center position, length, thickness, orientation in radians, type, and material so it can be represented as a rectangular rigid body by the physics engine. Member dimensions, center positions, and joint anchors use grid units. The identical starter tower is a simple wooden frame with two columns joined by a top beam and a base beam. Exact dimensions and connection strength are tuning parameters.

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
- Original illustration of two distinct, angry troubadours facing each other alongside the title; give them prominent mandolins and larger, decorated feathered hats, and keep the art visible on the main menu, match, and game-over screens.
- Names for both players.
- Start Game action.

## Match
- Arena showing both build areas and towers.
- Build phase: beam/column and material selection, placement, remaining budget, and **Done Building**.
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

1. **App foundation and match flow** — Set up the responsive browser app, separate match state from rendering and controls, and create the main menu, arena, and game-over screen layouts. Implement player names and defaults, identical starter towers, alternating turns, build/fire phases, active-player indicators, and clean start, restart, rematch, and main-menu transitions. Confirm the app loads locally without network access and gate actions that are unavailable in the current phase.
2. **Tower building** — Add the build grid and areas, material and beam/column selection, snapping, and placement validation for bounds, overlap, and structural support. Keep affordability and budget charging out of this stage; placements use the budget system added in Stage 3.
3. **Budget and points** — Implement per-phase budgets, material costs, remaining-budget display, and affordability feedback. Connect successful placements to the budget so a purchase is charged only after placement validation succeeds; failed placements do not change the budget.
4. **Cannon controls and projectile simulation** — Add angle and power controls, one-shot-per-fire-phase behavior, projectile flight, and the 2D rigid-body physics engine for beams, columns, joints, collisions, and settling. Do not show a trajectory preview.
5. **Structural damage and match results** — Add material-specific durability and damage, member removal and tower settling, the defeat threshold and settle timer, turn advancement after a shot, and winner/draw results.
6. **Integration, tuning, and acceptance testing** — Integrate the features, tune starter towers and physics values, complete desktop/mobile and keyboard/touch interactions, and verify the acceptance criteria, test cases, property checks, and edge cases in this spec, including offline play.

# Design Review
## Acceptance criteria
- Two local players can start a match and take turns building and firing.
- Structural members are beams and columns; only wood, brick, and steel are available as materials.
- Placement rejects overlaps, out-of-bounds members, unsupported members, and purchases above the remaining budget without changing state.
- Each fire phase permits one shot and provides no trajectory preview.
- The physics simulation visibly updates and settles the towers after impact.
- The match announces a winner when one tower is defeated and a draw if both are defeated by the same shot.
- Restart and rematch return the game to a clean initial state.
- The game can be played without a network connection.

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
   - Expected output: A match starts, Player 1 is active, the build phase is displayed, and both players receive a 1,000-point budget. Player 1 and Player 2 are shown as `Player 1` and `Player 2`; both starter towers use the same wooden frame with two columns, a top beam, and a base beam.

2. **Buy and place valid structural members**
   - Exact inputs: Select wood, choose column, and place one member at grid `(2, 1)` in Player 1's build area; then select brick, choose beam, and place one member at `(1.5, 2)`; finally select steel, choose column, and place one member at `(2, 3)`.
   - Expected output: All three members appear at the requested grid coordinates and connect to the ground or the existing tower. Remaining budget is 460 points (`1000 - 100 - 180 - 260`). No member is placed beyond the build-area boundary.

3. **Reject an overlap and preserve state**
   - Exact inputs: Place a wood column at `(2, 1)`, then attempt to place a brick column at the same `(2, 1)` coordinate.
   - Expected output: The first member remains the only member at `(2, 1)`; budget remains reduced by only 100 points; the second placement produces clear feedback; and no brick purchase is charged.

4. **Reject purchases outside the budget**
   - Exact inputs: Set the active player's remaining budget to `100` points, select brick and beam, and attempt to place the member at grid `(2, 1)` in the active player's build area.
   - Expected output: No member is added, the budget remains `100` points, and clear feedback states that brick costs `180` points and exceeds the remaining budget.

5. **Fire once and advance the turn**
   - Exact inputs: End building with Player 1 active, set angle to `45` degrees and power to `50` percent, press `Fire` once, wait for the shot and tower physics to settle, then press `Fire` during the resulting simulation/result state.
   - Expected output: Exactly one cannonball is created and fired; no trajectory preview is displayed; while flight and settling occur, build and fire inputs are disabled; after Player 1's first shot settles, the active player changes to Player 2 and its build phase starts. The second `Fire` attempt before that next turn changes no state.

## Property checks

- Placement invariants hold after every action: each member's footprint is inside its player's build area; member bodies do not overlap except at valid connections; every member is grounded or connected to the existing structure; and a successful purchase charges exactly its material cost.
- Every structural member has a beam or column type, material, center position, length, thickness, and orientation; both starter towers have matching member geometry.
- Every structural joint references existing members and provides a connection type and anchor point for the physics engine.
- Budget invariants hold: remaining budget is always between 0 and 1,000; a successful placement changes it only by the selected material cost; failed placements and overlap, boundary, support, or purchase checks change it by 0.
- Unspent budget carries into the next build phase, and both players receive 1,000 points at the start of every build phase.
- Turn invariants hold: each turn contains build then fire in that order, only the active player can place or fire, and a completed fire phase advances to the opponent.
- Only one cannonball can exist for one fire phase; a second `Fire` action is ignored or disabled until the next turn.
- There is no trajectory preview at any point before firing.
- Physics determinism holds: identical starting state, angle, power, and random-seed-free conditions produce the same settled damage and tower state.
- Win-condition invariants hold: defeat requires the highest supported member to remain below half of the starting height for two continuous seconds after the physics settles; a simultaneous defeat of both towers produces a draw.
- Restart and rematch reset names, budget, active player, phase, tower state, cannon settings, shot count, and physics state.

## Edge cases

- Both names are blank, one name is blank, or names contain leading/trailing whitespace.
- A placement is attempted at every edge of the build area and immediately outside it.
- A build uses wood, brick, and steel in every valid supported combination until the remaining budget is 0.
- A placement is attempted with 0 remaining points.
- A tower has no supported structural member.
- One tower reaches the defeat threshold but not the two-second settle period.
- Both towers reach the defeat threshold after the same shot.
- Restart is selected during flight, settling, or after a result while a two-second defeat timer is pending.
- Fire is attempted during build, and build input is attempted during fire or simulation.
- Angle and power are entered at the minimum and maximum boundaries: 20/70 degrees and 0/100 percent.
- The application is loaded and played with network access disabled.

# Team Workflow
- Zachariah: build tower building feature. check cannon firing
- Nathan: build cannon firing feature. check points/money
- Sebastian: build points/money feature. check tower building
- Everyone: explain in Teams chat what we built, and tell teammates that it's ready for review and the next stage. Try to avoid working at the same time to avoid overwriting each others work, and coordinate commits/pushes to keep the most updated version.
