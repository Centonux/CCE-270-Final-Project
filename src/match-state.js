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

  const buildGridSize = 0.5;
  const buildArea = Object.freeze({
    left: -3,
    right: 3,
    bottom: -0.11,
    top: 4.4,
  });
  const memberDimensions = Object.freeze({
    beam: Object.freeze({ length: 2, thickness: 0.22, angle: 0 }),
    column: Object.freeze({ length: 2, thickness: 0.22, angle: Math.PI / 2 }),
  });
  const contactTolerance = 0.18;
  const geometryEpsilon = 0.001;
  const overlapTolerance = 0.02;

  function createInitialState() {
    return {
      screen: "menu",
      players: [],
      activePlayerIndex: 0,
      phase: null,
      turn: 0,
      outcome: null,
      selectedMemberType: "beam",
      selectedMaterial: "wood",
      nextMemberId: 1,
      buildMessage: "",
      buildError: false,
    };
  }

  function normalizeName(value, defaultName) {
    const name = typeof value === "string" ? value.trim() : "";
    return name || defaultName;
  }

  function getMemberBounds(member) {
    const vertical = member.type === "column";
    const halfWidth = (vertical ? member.thickness : member.length) / 2;
    const halfHeight = (vertical ? member.length : member.thickness) / 2;
    return {
      left: member.center.x - halfWidth,
      right: member.center.x + halfWidth,
      bottom: member.center.y - halfHeight,
      top: member.center.y + halfHeight,
    };
  }

  function getPerpendicularConnectionPoint(member, other) {
    if (member.type === other.type) {
      return null;
    }

    const beam = member.type === "beam" ? member : other;
    const column = member.type === "column" ? member : other;
    if (
      Math.abs(column.center.x - beam.center.x) > beam.length / 2 + geometryEpsilon
      || Math.abs(beam.center.y - column.center.y) > column.length / 2 + geometryEpsilon
    ) {
      return null;
    }

    return { x: column.center.x, y: beam.center.y };
  }

  function getConnectionPoint(member, other) {
    const crossingPoint = getPerpendicularConnectionPoint(member, other);
    if (crossingPoint) {
      return crossingPoint;
    }

    const bounds = getMemberBounds(member);
    const otherBounds = getMemberBounds(other);
    const overlapX = Math.min(bounds.right, otherBounds.right) - Math.max(bounds.left, otherBounds.left);
    const overlapY = Math.min(bounds.top, otherBounds.top) - Math.max(bounds.bottom, otherBounds.bottom);
    if (overlapX > overlapTolerance && overlapY > overlapTolerance) {
      return null;
    }

    const gapX = Math.max(0, -overlapX);
    const gapY = Math.max(0, -overlapY);
    if (
      gapX > contactTolerance
      || gapY > contactTolerance
      || (overlapX < -geometryEpsilon && overlapY < -geometryEpsilon)
    ) {
      return null;
    }

    const anchorX = overlapX >= -geometryEpsilon
      ? Math.min(
        Math.max((member.center.x + other.center.x) / 2, Math.max(bounds.left, otherBounds.left)),
        Math.min(bounds.right, otherBounds.right),
      )
      : (bounds.right < otherBounds.left
        ? (bounds.right + otherBounds.left) / 2
        : (otherBounds.right + bounds.left) / 2);
    const anchorY = overlapY >= -geometryEpsilon
      ? Math.min(
        Math.max((member.center.y + other.center.y) / 2, Math.max(bounds.bottom, otherBounds.bottom)),
        Math.min(bounds.top, otherBounds.top),
      )
      : (bounds.top < otherBounds.bottom
        ? (bounds.top + otherBounds.bottom) / 2
        : (otherBounds.top + bounds.bottom) / 2);
    return { x: anchorX, y: anchorY };
  }

  function validatePlacement(player, member) {
    const bounds = getMemberBounds(member);
    if (
      bounds.left < buildArea.left - geometryEpsilon
      || bounds.right > buildArea.right + geometryEpsilon
      || bounds.bottom < buildArea.bottom - geometryEpsilon
      || bounds.top > buildArea.top + geometryEpsilon
    ) {
      return { error: "That member does not fit inside the build area." };
    }

    const connections = [];
    for (const existing of player.tower) {
      const existingBounds = getMemberBounds(existing);
      const overlapX = Math.min(bounds.right, existingBounds.right) - Math.max(bounds.left, existingBounds.left);
      const overlapY = Math.min(bounds.top, existingBounds.top) - Math.max(bounds.bottom, existingBounds.bottom);
      const connected = getConnectionPoint(member, existing);
      if (
        overlapX > overlapTolerance
        && overlapY > overlapTolerance
        && !getPerpendicularConnectionPoint(member, existing)
      ) {
        return { error: "That spot overlaps another member. Beam-column joints may cross." };
      }
      if (connected) {
        connections.push({ memberId: existing.id, point: connected });
      }
    }

    const memberBounds = getMemberBounds(member);
    const grounded = memberBounds.bottom <= 0.12 && memberBounds.bottom >= -0.25;
    if (!grounded && connections.length === 0) {
      return { error: "Place the member on the ground or connect it to the tower." };
    }
    return { connections };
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
      selectedMemberType: "beam",
      selectedMaterial: "wood",
      nextMemberId: 1,
      buildMessage: "",
      buildError: false,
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
        return { ...state, phase: "fire", buildMessage: "", buildError: false };
      case "END_FIRE_PHASE":
        if (state.screen !== "match" || state.phase !== "fire") {
          return state;
        }
        return {
          ...state,
          activePlayerIndex: (state.activePlayerIndex + 1) % state.players.length,
          phase: "build",
          turn: state.turn + 1,
          buildMessage: "",
          buildError: false,
        };
      case "SELECT_MEMBER_TYPE":
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !Object.prototype.hasOwnProperty.call(memberDimensions, action.memberType)
        ) {
          return state;
        }
        return { ...state, selectedMemberType: action.memberType, buildMessage: "", buildError: false };
      case "SELECT_MATERIAL":
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !["wood", "brick", "steel"].includes(action.material)
        ) {
          return state;
        }
        return { ...state, selectedMaterial: action.material, buildMessage: "", buildError: false };
      case "PLACE_MEMBER": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !action.center
          || !Number.isFinite(action.center.x)
          || !Number.isFinite(action.center.y)
        ) {
          return state;
        }

        const snappedX = Math.round(action.center.x / buildGridSize) * buildGridSize;
        const snappedY = Math.round(action.center.y / buildGridSize) * buildGridSize;
        if (
          Math.abs(action.center.x - snappedX) > geometryEpsilon
          || Math.abs(action.center.y - snappedY) > geometryEpsilon
        ) {
          return { ...state, buildMessage: "Choose a point on the grid.", buildError: true };
        }

        const memberId = `built-${state.nextMemberId}`;
        const member = {
          id: memberId,
          type: state.selectedMemberType,
          shape: "rectangle",
          material: state.selectedMaterial,
          center: { x: snappedX, y: snappedY },
          ...memberDimensions[state.selectedMemberType],
        };
        const player = state.players[state.activePlayerIndex];
        const placement = validatePlacement(player, member);
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }

        const joints = placement.connections.map((connection, index) => ({
          id: `built-joint-${state.nextMemberId}-${index + 1}`,
          type: "fixed",
          memberIds: [memberId, connection.memberId],
          point: connection.point,
        }));
        const players = state.players.map((currentPlayer, index) => index === state.activePlayerIndex
          ? {
            ...currentPlayer,
            tower: [...currentPlayer.tower, member],
            joints: [...currentPlayer.joints, ...joints],
          }
          : currentPlayer);
        return {
          ...state,
          players,
          nextMemberId: state.nextMemberId + 1,
          buildMessage: `${state.selectedMaterial} ${state.selectedMemberType} placed. No budget is charged in Stage 2.`,
          buildError: false,
        };
      }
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
    buildGridSize,
    createInitialState,
    reduceMatchState,
    starterJoints,
    starterTower,
  });
})(window);
