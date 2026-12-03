(function (global) {
  const starterTower = Object.freeze([
    Object.freeze({
      id: "left-column",
      type: "column",
      shape: "rectangle",
      material: "wood",
      center: Object.freeze({ x: -1.1, y: 1.61 }),
      length: 2.78,
      thickness: 0.22,
      angle: Math.PI / 2,
    }),
    Object.freeze({
      id: "right-column",
      type: "column",
      shape: "rectangle",
      material: "wood",
      center: Object.freeze({ x: 1.1, y: 1.61 }),
      length: 2.78,
      thickness: 0.22,
      angle: Math.PI / 2,
    }),
    Object.freeze({
      id: "base-beam",
      type: "beam",
      shape: "rectangle",
      material: "wood",
      center: Object.freeze({ x: 0, y: 0.11 }),
      length: 1.98,
      thickness: 0.22,
      angle: 0,
    }),
    Object.freeze({
      id: "top-beam",
      type: "beam",
      shape: "rectangle",
      material: "wood",
      center: Object.freeze({ x: 0, y: 3.11 }),
      length: 1.98,
      thickness: 0.22,
      angle: 0,
    }),
  ]);
  const starterJoints = Object.freeze([
    Object.freeze({
      id: "left-base-joint",
      type: "fixed",
      memberIds: Object.freeze(["left-column", "base-beam"]),
      point: Object.freeze({ x: -0.99, y: 0.22 }),
    }),
    Object.freeze({
      id: "right-base-joint",
      type: "fixed",
      memberIds: Object.freeze(["right-column", "base-beam"]),
      point: Object.freeze({ x: 0.99, y: 0.22 }),
    }),
    Object.freeze({
      id: "left-top-joint",
      type: "fixed",
      memberIds: Object.freeze(["left-column", "top-beam"]),
      point: Object.freeze({ x: -0.99, y: 3 }),
    }),
    Object.freeze({
      id: "right-top-joint",
      type: "fixed",
      memberIds: Object.freeze(["right-column", "top-beam"]),
      point: Object.freeze({ x: 0.99, y: 3 }),
    }),
  ]);

  function createInitialState() {
    return {
      screen: "menu",
      players: [],
      activePlayerIndex: 0,
      phase: null,
      turn: 0,
      outcome: null,
    };
  }

  function normalizeName(value, defaultName) {
    const name = typeof value === "string" ? value.trim() : "";
    return name || defaultName;
  }

  function startMatch(playerNames) {
    return {
      screen: "match",
      players: [
        {
          name: normalizeName(playerNames[0], "Player 1"),
          tower: starterTower.map((member) => ({
            ...member,
            center: { ...member.center },
          })),
          joints: starterJoints.map((joint) => ({
            ...joint,
            memberIds: [...joint.memberIds],
            point: { ...joint.point },
          })),
        },
        {
          name: normalizeName(playerNames[1], "Player 2"),
          tower: starterTower.map((member) => ({
            ...member,
            center: { ...member.center },
          })),
          joints: starterJoints.map((joint) => ({
            ...joint,
            memberIds: [...joint.memberIds],
            point: { ...joint.point },
          })),
        },
      ],
      activePlayerIndex: 0,
      phase: "build",
      turn: 1,
      outcome: null,
    };
  }

  function resetMatch(state) {
    if (state.screen !== "match" && state.screen !== "game-over") {
      return state;
    }

    return startMatch(state.players.map((player) => player.name));
  }

  function reduceMatchState(state, action) {
    switch (action.type) {
      case "START_MATCH":
        return startMatch(action.playerNames);
      case "DONE_BUILDING":
        if (state.screen !== "match" || state.phase !== "build") {
          return state;
        }
        return { ...state, phase: "fire" };
      case "END_FIRE_PHASE":
        if (state.screen !== "match" || state.phase !== "fire") {
          return state;
        }
        return {
          ...state,
          activePlayerIndex: (state.activePlayerIndex + 1) % state.players.length,
          phase: "build",
          turn: state.turn + 1,
        };
      case "RESTART_MATCH":
      case "REMATCH":
        return resetMatch(state);
      case "MAIN_MENU":
        return createInitialState();
      case "FINISH_MATCH":
        if (
          state.screen !== "match"
          || (action.winnerIndex !== null
            && (!Number.isInteger(action.winnerIndex)
              || action.winnerIndex < 0
              || action.winnerIndex >= state.players.length))
        ) {
          return state;
        }
        return {
          ...state,
          screen: "game-over",
          outcome: action.winnerIndex === null
            ? { type: "draw", winnerIndex: null }
            : { type: "winner", winnerIndex: action.winnerIndex },
        };
      default:
        return state;
    }
  }

  global.TowerSiege = global.TowerSiege || {};
  Object.assign(global.TowerSiege, {
    createInitialState,
    reduceMatchState,
    starterJoints,
    starterTower,
  });
})(window);
