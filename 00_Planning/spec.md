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
- Cannon position is fixed; angle and power are adjustable.
- Tower defeat uses the half-height threshold and two-second settle period described above.
- Final visual style and asset requirements.
