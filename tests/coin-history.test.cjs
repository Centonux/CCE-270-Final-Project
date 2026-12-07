const assert = require('node:assert/strict');
//the game normally uses window in the browser, so give it one for these tests
global.window = global;
require('../src/troubadour-layout.js');
require('../src/cannon-layout.js');
require('../src/match-state.js');
require('../src/render.js');
const game = global.TowerSiege;
let state;
function dispatch(type, fields = {}) {
  state = game.reduceMatchState(state, { type, ...fields });
  //every transaction should add up to the actual wallet balance
  for (const player of state.players) {
    assert.equal(player.coinHistory.reduce((sum, entry) => sum + entry.amount, 0), player.coins);
    assert.ok(player.coins >= 0);
  }
}
function start() {
  state = game.createInitialState();
  dispatch('START_MATCH', { playerNames: ['', ''] });
}
function place(x, y, endX, endY, material = 'wood') {
  dispatch('SELECT_MATERIAL', { material });
  dispatch('SET_MEMBER_START', { point: { x, y } });
  dispatch('PLACE_MEMBER', { end: { x: endX, y: endY } });
}
function last(index) { return state.players[index].coinHistory.at(-1); }
function count(index) { return state.players[index].coinHistory.length; }
start();
assert.equal(count(0), 1);
assert.equal(count(1), 1);
assert.equal(last(0).amount, 5000);
assert.equal(state.players[0].coins, 5000);
assert.equal(state.players[1].coins, 5000);
place(2, 0, 2, 2);
assert.equal(last(0).amount, -80);
assert.equal(count(1), 1);
place(2, 0, 2, 2, 'brick');
assert.equal(state.players[0].tower.length, 1);
assert.equal(state.players[0].coins, 4920);
assert.equal(count(0), 2);
assert.equal(state.buildError, true);
assert.match(state.buildMessage, /cannot occupy the same space/);
place(2, 0.5, 2, 1.5, 'iron');
assert.equal(state.players[0].tower.length, 1);
assert.equal(state.players[0].coins, 4920);
assert.equal(state.buildError, true);
dispatch('DONE_BUILDING');
assert.equal(state.players[0].coins, 4920);
assert.equal(state.players[1].coins, 5000);
dispatch('DONE_BUILDING');
dispatch('FIRE_CANNON');
assert.equal(last(0).amount, -150);
dispatch('FINISH_SIMULATION');
dispatch('END_FIRE_PHASE');
assert.equal(state.players[0].coins, 4770);
assert.equal(state.players[1].coins, 5000);
assert.equal(count(1), 1);
dispatch('END_FIRE_PHASE');
assert.equal(last(0).amount, 1000);
assert.equal(last(1).amount, 1000);
assert.equal(state.players[0].coins, 5770);
assert.equal(state.players[1].coins, 6000);
assert.ok(game.renderApp(state).includes('Coin transaction history'));
assert.ok(game.renderApp(state).indexOf('Round reward') < game.renderApp(state).indexOf('Starting balance'));
dispatch('DONE_BUILDING');
assert.equal(state.players[0].coins, 5770);
assert.equal(state.players[1].coins, 6000);
dispatch('DONE_BUILDING');
dispatch('END_FIRE_PHASE');
assert.equal(state.players[0].coins, 5770);
assert.equal(state.players[1].coins, 6000);
dispatch('END_FIRE_PHASE');
assert.equal(last(0).amount, 1000);
assert.equal(last(1).amount, 1000);
assert.equal(state.players[0].coins, 6770);
assert.equal(state.players[1].coins, 7000);
//a 16-foot iron member must be rejected when it exceeds the available balance
start();
state = {
  ...state,
  players: state.players.map((player, index) => index === 0
    ? { ...player, coins: 100, coinHistory: [{ amount: 100, reason: 'Test balance' }] }
    : player),
};
place(-6, 0, -6, 16, 'iron');
assert.equal(count(0), 1);
assert.equal(state.players[0].coins, 100);
assert.equal(state.buildError, true);
//build a connected ten foot tower to earn the one time bonus
start();
place(0, 0, 0, 3);
place(0, 3, 0, 10);
assert.equal(state.players[0].coinHistory.filter(e => e.amount === 1000).length, 1);
assert.equal(last(0).amount, 1000);
assert.equal(game.heightRewardCoins, 1000);
place(0, 10, 0, 10.5);
assert.equal(state.players[0].coinHistory.filter(e => e.reason === 'Tower height reward').length, 1);
assert.equal(state.players[0].coins, 5580);
dispatch('DONE_BUILDING');
dispatch('DONE_BUILDING');
dispatch('FIRE_CANNON');
dispatch('FINISH_SIMULATION', { troubadourHealth: 0 });
assert.equal(last(0).amount, -150);
assert.equal(count(1), 1);
assert.equal(state.players[0].coins, 5430);
assert.equal('rewardCoins' in state.outcome, false);
assert.ok(!game.renderApp(state).includes('Victory reward'));
dispatch('REMATCH');
assert.equal(count(0), 1);
assert.equal(count(1), 1);
assert.equal(state.players[0].coins, 5000);
//a draw must not add a victory reward
start();
dispatch('DONE_BUILDING');
dispatch('DONE_BUILDING');
dispatch('FIRE_CANNON');
dispatch('FINISH_SIMULATION', { killedPlayerIndices: [0, 1] });
assert.equal(state.outcome.type, 'draw');
assert.equal(last(0).amount, -150);
assert.equal(last(1).amount, 5000);
assert.ok(!game.renderApp(state).includes('Victory reward'));
//the alternate match-finish path must not issue a payout either
start();
state = {
  ...state,
  players: state.players.map((player, index) => index === 1
    ? { ...player, troubadourAlive: false, troubadourHealth: 0 }
    : player),
};
dispatch('FINISH_MATCH', { winnerIndex: 0 });
assert.equal(state.outcome.type, 'winner');
assert.equal(state.players[0].coins, 5000);
assert.equal(count(0), 1);
assert.equal('rewardCoins' in state.outcome, false);
assert.ok(!game.renderApp(state).includes('Victory reward'));
//spend the starting wallet with 33 shots and reject the next shot
start();
dispatch('DONE_BUILDING');
dispatch('DONE_BUILDING');
for (let i = 0; i < 33; i++) {
  dispatch('FIRE_CANNON');
  dispatch('FINISH_SIMULATION');
}
assert.equal(state.players[0].coins, 50);
assert.equal(count(0), 34);
dispatch('FIRE_CANNON');
assert.equal(count(0), 34);
assert.equal(state.phase, 'fire');
//moving is free and deleting refunds the exact purchase
start();
place(2, 0, 2, 2);
const memberId = state.players[0].tower[0].id;
dispatch('SELECT_TOOL', { tool: 'select' });
dispatch('SELECT_MEMBER', { memberId });
dispatch('MOVE_MEMBER', { memberId, center: { x: 3, y: 1 } });
assert.equal(state.players[0].tower[0].center.x, 3);
assert.equal(count(0), 2);
dispatch('DELETE_SELECTED_MEMBER');
assert.equal(state.players[0].tower.length, 0);
assert.equal(count(0), 1);
assert.equal(state.players[0].coins, 5000);
dispatch('DELETE_SELECTED_MEMBER');
assert.equal(state.players[0].coins, 5000);
start();
place(2, 0, 2, 2);
place(-2, 0, -2, 2);
const secondId = state.players[0].tower[1].id;
dispatch('SELECT_TOOL', { tool: 'select' });
dispatch('SELECT_MEMBER', { memberId: secondId });
dispatch('DELETE_SELECTED_MEMBER');
assert.equal(state.players[0].coins, 4920);
assert.equal(count(0), 2);
assert.notEqual(last(0).memberId, secondId);
assert.equal(state.players[1].coins, 5000);
assert.ok(game.renderApp(state).includes('Balance: 4,920 coins'));
assert.ok(game.renderApp(state).includes('Available coins: <strong>4,920 coins'));
//combat removes a tower without cancelling the original purchase
start();
dispatch('DONE_BUILDING');
place(2, 0, 2, 2);
dispatch('DONE_BUILDING');
dispatch('FIRE_CANNON');
dispatch('FINISH_SIMULATION', { tower: [] });
assert.equal(state.players[1].tower.length, 0);
assert.equal(state.players[1].coins, 4920);
assert.equal(count(1), 2);
dispatch('RESTART_MATCH');
assert.equal(count(0), 1);

//tower collapse does not end a match when both troubadours survive
start();
dispatch('DONE_BUILDING');
dispatch('DONE_BUILDING');
dispatch('FIRE_CANNON');
dispatch('FINISH_SIMULATION', { towerCollapsed: true });
assert.equal(state.phase, 'fire');
assert.equal(state.activePlayerIndex, 1);
assert.equal(state.outcome, null);
assert.match(state.buildMessage, /tower collapsed, but the troubadour survived/);
assert.match(game.renderApp(state), /tower collapsed, but the troubadour survived/);
assert.match(game.renderApp(state), /Hotseat: Player 2&#039;s firing turn/);

//bard health persists through a round and resets on restart
start();
dispatch('DONE_BUILDING');
dispatch('DONE_BUILDING');
dispatch('FIRE_CANNON');
dispatch('FINISH_SIMULATION', { troubadourHealth: 4 });
dispatch('END_FIRE_PHASE');
dispatch('END_FIRE_PHASE');
assert.equal(state.players[1].troubadourHealth, 4);
dispatch('RESTART_MATCH');
assert.equal(state.players[1].troubadourHealth, 5);

//grid modes change both snapping and the minimum valid member length
start();
dispatch('SET_BUILD_GRID_MODE', { mode: 'simple' });
place(2, 0, 2, 1);
assert.equal(state.players[0].tower[0].length, 1);
assert.equal(state.players[0].coins, 4960);
dispatch('SET_MEMBER_START', { point: { x: 6, y: 0 } });
dispatch('SET_BUILD_GRID_MODE', { mode: 'advanced' });
assert.equal(state.pendingMemberStart, null);
dispatch('PLACE_MEMBER', { end: { x: 6, y: 0.5 } });
assert.equal(state.players[0].tower.length, 1);
dispatch('SET_MEMBER_START', { point: { x: 6, y: 0.5 } });
dispatch('PLACE_MEMBER', { end: { x: 6, y: 1 } });
assert.equal(state.players[0].tower[1].length, 0.5);
assert.equal(state.players[0].coins, 4940);

//large shots charge their own price and return the hotseat to the other player
start();
dispatch('DONE_BUILDING');
dispatch('DONE_BUILDING');
dispatch('SET_SHOT_TYPE', { shotType: 'large' });
dispatch('FIRE_CANNON');
assert.equal(last(0).amount, -250);
assert.equal(game.cannonShotMassMultiplierForType('large'), 2);
dispatch('FINISH_SIMULATION');
assert.equal(state.activePlayerIndex, 1);
assert.equal(state.phase, 'fire');
dispatch('RESTART_MATCH');
assert.equal(state.shotType, 'normal');
assert.equal(state.buildGridMode, 'advanced');
console.log('Coin history tests passed.');
