# Purpose
Create a 2D browser game for two local hotseat players. Players build towers from wood, brick, and steel, then fire a cannon at the opponent's tower. The goal is to be the last player with a standing tower.

Each player's turn has a build phase followed by a fire phase. Players alternate turns until a tower is defeated. If both towers are defeated by the same shot, the match is a draw. Both players begin with a small starter tower so the first shot has a target; the starter tower's size and materials must be consistent for both players.

# Inputs
## Match setup
- Start Game, Restart, Rematch, and Main Menu actions.
- Optional names for both players; default to `Player 1` and `Player 2` if blank.

## Building
- Select wood, brick, or steel.
- Place structural members in the active player's build area.
- End the build phase with **Done Building**.

Placement snaps to a grid. Pieces must be inside the build area, not overlap existing pieces, and connect to the ground or an existing piece. Invalid placement does not change the tower or spend budget and gives clear feedback.

**Proposed initial budget and costs (confirm during design review):**
- Budget: 1,000 points per player per build phase.
- Wood: 100 points per piece.
- Brick: 180 points per piece.
- Steel: 260 points per piece.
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
Simulate gravity, collisions, friction, structural support, projectile motion, and impact. Pieces have material-specific mass and durability. Resolve damage and piece removal, then allow the tower to settle before the turn changes. Identical initial conditions and inputs should produce the same result.

## Materials
- Wood: lowest cost and durability.
- Brick: medium cost and durability.
- Steel: highest cost and durability.

Exact piece dimensions, mass, durability, friction, projectile properties, and damage values are tuning parameters. Choose values that make the three materials meaningfully different and test them through play.

## Cost and score
Track and display the remaining build budget during the build phase. The MVP has no separate points or scoring system; the winner is determined by the tower-standing condition.

## Win condition
A tower is defeated when its highest supported structural piece remains below half of its starting height for two seconds after the physics simulation settles. If both towers meet this condition from the same shot, declare a draw.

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

# Screens
## Main menu
- Game title.
- Names for both players.
- Start Game action.

## Match
- Arena showing both build areas and towers.
- Build phase: material selection, placement, remaining budget, and **Done Building**.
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

# Design Review
## Acceptance criteria
- Two local players can start a match and take turns building and firing.
- Only wood, brick, and steel are available as building materials.
- Placement rejects overlaps, out-of-bounds pieces, unsupported pieces, and purchases above the remaining budget without changing state.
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
   - Expected output: A match starts, Player 1 is active, the build phase is displayed, and both players receive a 1,000-point budget. Player 1 and Player 2 are shown as `Player 1` and `Player 2`; both starter towers use the same design and material set.

2. **Buy and place valid structural pieces**
   - Exact inputs: Select wood and place one piece at grid `(1, 1)` in Player 1's build area, then select brick and place one piece at `(1, 2)`, and finally select steel and place one piece at `(1, 3)`.
   - Expected output: All three pieces appear at the requested grid coordinates and connect to the ground or the existing tower. Remaining budget is 460 points (`1000 - 100 - 180 - 260`). No pieces are placed beyond the build-area boundary.

3. **Reject an overlap and preserve state**
   - Exact inputs: Place wood at `(2, 1)`, then attempt to place brick at the same `(2, 1)` coordinate.
   - Expected output: The first piece remains the only piece at `(2, 1)`; budget remains reduced by only 100 points; the second placement produces clear feedback; and no brick purchase is charged.

4. **Reject purchases outside the budget**
   - Exact inputs: Set the active player's remaining budget to `100` points, select brick, and attempt to place it at grid `(1, 1)` in the active player's build area.
   - Expected output: No piece is added, the budget remains `100` points, and clear feedback states that brick costs `180` points and exceeds the remaining budget.

5. **Fire once and advance the turn**
   - Exact inputs: End building with Player 1 active, set angle to `45` degrees and power to `50` percent, press `Fire` once, wait for the shot and tower physics to settle, then press `Fire` during the resulting simulation/result state.
   - Expected output: Exactly one cannonball is created and fired; no trajectory preview is displayed; while flight and settling occur, build and fire inputs are disabled; after Player 1's first shot settles, the active player changes to Player 2 and its build phase starts. The second `Fire` attempt before that next turn changes no state.

## Property checks

- Placement invariants hold after every action: all pieces are inside their player's build area, no two pieces occupy the same grid cell, every piece is grounded or supported by an existing piece, and a successful purchase charges exactly its material cost.
- Budget invariants hold: remaining budget is always between 0 and 1,000; a successful placement changes it only by the selected material cost; failed placements and overlap, boundary, support, or purchase checks change it by 0.
- Unspent budget carries into the next build phase, and both players receive 1,000 points at the start of every build phase.
- Turn invariants hold: each turn contains build then fire in that order, only the active player can place or fire, and a completed fire phase advances to the opponent.
- Only one cannonball can exist for one fire phase; a second `Fire` action is ignored or disabled until the next turn.
- There is no trajectory preview at any point before firing.
- Physics determinism holds: identical starting state, angle, power, and random-seed-free conditions produce the same settled damage and tower state.
- Win-condition invariants hold: defeat requires the highest supported piece to remain below half of the starting height for two continuous seconds after the physics settles; a simultaneous defeat of both towers produces a draw.
- Restart and rematch reset names, budget, active player, phase, tower state, cannon settings, shot count, and physics state.

## Edge cases

- Both names are blank, one name is blank, or names contain leading/trailing whitespace.
- A placement is attempted at every edge of the build area and immediately outside it.
- A build uses wood, brick, and steel in every valid supported combination until the remaining budget is 0.
- A placement is attempted with 0 remaining points.
- A tower has no supported structural piece.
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
