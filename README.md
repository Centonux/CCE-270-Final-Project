# Angry Bards

## Program Overview

Angry Bards is a two-player, physics-based strategy game where players construct towers, manage their coins, and fire cannons at their opponent. The objective is to protect your bard while attempting to defeat the opposing player's bard.

The game is designed for casual players and students interested in construction, structural behavior, physics, and resource management. Players must balance the strength of their structures with the cost of materials and ammunition.

![Main menu](assets/Screenshots/main_menu.png)

## How to Play

### Building Phase

1. Enter the names of both players and start a match.
2. Each player begins with 5,000 coins and 5 HP. Both players receive another 1,000 coins at the start of each new build stage after the first round.
3. Select wood, brick, or iron as your building material.
4. Use the Member tool to construct structural members.
5. Use the Select tool to select existing members.
6. Delete unwanted members to receive a refund of their original purchase cost.
7. Click Done Building to complete your building turn.

![Building phase](assets/Screenshots/building_phase.png)

### Material Costs

| Material | Cost per foot |
|---|---:|
| Wood | 40 coins |
| Brick | 70 coins |
| Iron | 100 coins |

Players must consider material costs, structural stability, and the amount of money they need for cannon shots.

### Firing Phase

After both players finish building, they take turns firing cannons at each other.

- Adjust the cannon angle and power.
- Consider the cost of each shot.
- Fire at the opposing structure or bard.
- Allow the physics simulation to resolve the shot.

![Firing phase](assets/Screenshots/fire_phase.png)

### Coin Management

Each player has an individual coin transaction history that displays expenses, rewards, running balances, and available coins.

| Transaction | Amount |
|---|---:|
| Starting balance | 5,000 coins |
| New round reward | +1,000 coins |
| Qualifying tower height bonus | +1,000 coins |
| Cannon shot | 50 + 2 coins per percentage point of power |

Manually deleted structural members refund their original purchase cost and remove the corresponding purchase from the transaction history.

Materials destroyed during combat do not receive refunds.

### Winning the Game

A cannonball hit removes one HP. A loose iron or brick member can also remove one HP if it is falling from at least 8 feet above the bard; wood, connected members, and splinters do not cause damage. A player wins when the opposing bard reaches zero HP, with no victory coin payout. If both bards reach zero HP during the same shot resolution, the game ends in a draw.

## How to Run

### Running Locally

1. Clone or download this GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension.
4. Right-click index.html.
5. Select Open with Live Server.
6. The game will open in your web browser.

The game uses locally bundled JavaScript files and does not require an external game server.

### Running Automated Coin Tests

Install Node.js and run the following command from the project directory:

`node --test tests/coin-history.test.cjs`

## Project Structure

| File or folder | Description |
|---|---|
| index.html | Main webpage |
| styles.css | Game appearance and layout |
| src/app.js | Game controls and interaction |
| src/match-state.js | Match state, game rules, and coin calculations |
| src/physics.js | Structural and projectile physics |
| src/render.js | Game interface and visual rendering |
| assets/ | Game artwork and screenshots |
| vendor/ | Locally bundled physics engine |
| tests/ | Automated validation tests |
| 00_Planning/ | Project specification and planning documents |
| prompt-logs/ | Individual team member AI prompt logs |

## Team Contributions

### Zachariah

- Initial application development and game flow.
- Tower construction and structural member placement.
- Original coin system and material pricing.
- Cannon firing and projectile simulation.
- Structural damage, collapse, and debris physics.
- Bard health and damage animations.
- User interface and visual design.
- Project specification and validation testing.

### Nathan

- Initial GitHub repository setup.
- Initial specification and agent instruction commits.
- Establishment of the project prompt log.

Additional contributions will be documented as development is completed.

### Sebastian

- Coin transaction history and running balances.
- Material deletion and refund functionality.
- Manual and automated coin system validation.
- Coin-related specification updates.
- Individual prompt log organization and agent instruction updates.
- README documentation and gameplay screenshots.

## Validation

The project's validation plan is included in the final project specification.

The coin system was manually tested in the browser to verify material purchases, transaction tracking, material deletion refunds, running balances, and available coin totals.

The automated coin validation test file passed with zero failures.

Additional full gameplay validation is required to confirm that all game mechanics work together correctly.

## Resources and Technologies

- [Matter.js](https://brm.io/matter-js/) - 2D physics engine.
- [Visual Studio Code](https://code.visualstudio.com/) - Code editor.
- [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) - Local development server.
- [GitHub](https://github.com/) - Version control and team collaboration.
- [Node.js](https://nodejs.org/) - Automated JavaScript testing.
- HTML, CSS, and JavaScript.
- AI coding assistance documented in the individual prompt logs.
- Troubadour artwork included in the assets folder.

## Project Documentation

- [Project specification and validation plan](00_Planning/spec.md)
- [Zachariah's prompt log](prompt-logs/zachariah.md)
- [Nathan's prompt log](prompt-logs/nathan.md)
- [Sebastian's prompt log](prompt-logs/sebastian.md)

Created for BYU CCE 270 - Final Project.
