const assert = require('node:assert/strict');

global.window = global;
global.Matter = require('../vendor/matter.min.js');
require('../src/match-state.js');
require('../src/cannon-layout.js');
require('../src/troubadour-layout.js');
require('../src/physics.js');

const game = global.TowerSiege;
const basePlayer = game.reduceMatchState(game.createInitialState(), {
  type: 'START_MATCH',
  playerNames: ['', ''],
}).players[1];

function member(id, center, material, length = 0.6, angle = 0) {
  return {
    id,
    center,
    length,
    thickness: 0.22,
    angle,
    material,
    damage: 0,
  };
}

function simulate(player, angle = 45, power = 50, injectedContact = null) {
  const callbacks = [];
  const handlers = [];
  const originalRequestAnimationFrame = global.requestAnimationFrame;
  const originalCancelAnimationFrame = global.cancelAnimationFrame;
  const originalEventsOn = global.Matter.Events.on;
  let nextFrameId = 0;
  let timestamp = 0;
  let result = null;
  global.requestAnimationFrame = (callback) => {
    const id = ++nextFrameId;
    callbacks.push({ id, callback });
    return id;
  };
  global.cancelAnimationFrame = (id) => {
    const index = callbacks.findIndex((entry) => entry.id === id);
    if (index >= 0) {
      callbacks.splice(index, 1);
    }
  };
  global.Matter.Events.on = function (engine, eventName, callback) {
    if (eventName === 'collisionStart') {
      handlers.push({ engine, callback });
    }
    return originalEventsOn.call(this, engine, eventName, callback);
  };

  try {
    global.MadBardsPhysics.createShot(
      player,
      0,
      angle,
      power,
      () => {},
      (simulationResult) => { result = simulationResult; },
      { x: 720, y: 0 },
    );
    if (injectedContact) {
      const { engine, callback } = handlers[0];
      const bodies = global.Matter.Composite.allBodies(engine.world);
      const troubadour = bodies.find((body) => body.label === 'troubadour');
      const otherBody = injectedContact === 'splinter'
        ? {
          id: 1000000,
          plugin: { debrisId: 'test-splinter' },
          velocity: { x: 0, y: 1 },
          angularVelocity: 0,
        }
        : injectedContact === 'cannonball'
          ? bodies.find((body) => body.label === 'cannonball')
          : bodies.find((body) => body.plugin && body.plugin.memberId === injectedContact);
      callback({ pairs: [{ bodyA: troubadour, bodyB: otherBody }] });
      if (injectedContact === 'cannonball') {
        callback({ pairs: [{ bodyA: troubadour, bodyB: otherBody }] });
      }
    }

    for (let frame = 0; callbacks.length && !result && frame < 1200; frame += 1) {
      const next = callbacks.shift();
      timestamp += 1000 / 60;
      next.callback(timestamp);
    }
    assert.ok(result, 'The physics simulation did not complete.');
    return result;
  } finally {
    global.requestAnimationFrame = originalRequestAnimationFrame;
    global.cancelAnimationFrame = originalCancelAnimationFrame;
    global.Matter.Events.on = originalEventsOn;
  }
}

const emptyPlayer = { ...basePlayer, tower: [], joints: [] };
assert.equal(simulate(emptyPlayer, 45, 33).troubadourHealth, 4);
assert.equal(simulate(emptyPlayer, 10, 0, 'cannonball').troubadourHealth, 4);

const highBard = {
  ...emptyPlayer,
  troubadourPosition: { x: 0, y: 15 },
};
assert.equal(simulate(highBard, 10, 0, 'splinter').troubadourHealth, 5);

const qualifyingIron = {
  ...basePlayer,
  tower: [member(1, { x: -2.2, y: 10 }, 'iron')],
  joints: [],
};
assert.equal(simulate(qualifyingIron).troubadourHealth, 3);

const lowIron = {
  ...basePlayer,
  tower: [member(1, { x: -2.2, y: 9 }, 'iron')],
  joints: [],
};
assert.equal(simulate(lowIron).troubadourHealth, 4);

const highWood = {
  ...basePlayer,
  tower: [member(1, { x: -2.2, y: 10 }, 'wood')],
  joints: [],
};
assert.equal(simulate(highWood).troubadourHealth, 4);

const connectedIron = {
  ...highBard,
  tower: [
    member(1, { x: -2.2, y: 4 }, 'iron', 4, Math.PI / 2),
    member(2, { x: -2.2, y: 8 }, 'iron', 4, Math.PI / 2),
  ],
  joints: [{ id: 'joint-1', memberIds: [1, 2], point: { x: -2.2, y: 6 }, type: 'pinned' }],
};
assert.equal(simulate(connectedIron, 10, 0, 2).troubadourHealth, 4);

console.log('Bard health tests passed.');
