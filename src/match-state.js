(function (global) {
  const buildGridSize = 0.5;
  const materialCostsPerFoot = Object.freeze({ wood: 40, brick: 70, iron: 100 });
  const cannonBaseShotCost = 50;
  const cannonPowerCostPerPercent = 2;
  const largeShotBaseCost = 150;
  const buildPhaseIncomePerFoot = 50;
  const simpleBuildGridSize = 1;
  const startingCoins = 5000;
  const buildPhaseIncomeCoins = 1000;
  const troubadourMaxHealth = 5;
  const heightRewardThreshold = 10;
  const heightRewardCoins = 1000;
  const buildArea = Object.freeze({
    left: -10,
    right: 10,
    bottom: -0.11,
    top: 20,
  });
  const memberThickness = 0.22;
  const contactTolerance = 0.18;
  const minimumEndpointConnectionAngle = Math.PI / 12;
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
      selectedMaterial: "wood",
      buildGridMode: "advanced",
      editorTool: "member",
      selectedMemberId: null,
      pendingMemberStart: null,
      nextMemberId: 1,
      buildMessage: "",
      buildError: false,
      cannonAngle: 45,
      cannonPower: 50,
      shotType: "normal",
      shotCount: 0,
      passedFirePlayers: [],
      hotseatNotice: null,
      hotseatNoticeId: 0,
    };
  }

  function cannonShotCost(power) {
    return cannonBaseShotCost + power * cannonPowerCostPerPercent;
  }

  function cannonShotCostForType(power, shotType = "normal") {
    const baseCost = shotType === "large" ? largeShotBaseCost : cannonBaseShotCost;
    return baseCost + power * cannonPowerCostPerPercent;
  }

  function cannonShotMassMultiplierForType(shotType = "normal") {
    return shotType === "large" ? 2 : 1;
  }

  function canAffordAnyShot(player) {
    return Boolean(player) && player.coins >= cannonShotCostForType(0, "normal");
  }

  function getMemberCost(material, length) {
    return Math.ceil(materialCostsPerFoot[material] * length - 1e-9);
  }

  function getBuildGridSize(mode) {
    return mode === "simple" ? simpleBuildGridSize : buildGridSize;
  }

  //keep the balance and its history in sync without changing the old player object
  function recordCoinTransaction(player, amount, reason, memberId) {
    return {
      ...player,
      coins: player.coins + amount,
      coinHistory: [...player.coinHistory, { amount, reason, ...(memberId ? { memberId } : {}) }],
    };
  }

  function addBuildPhaseIncome(players) {
    return players.map((player) => {
      const income = getBuildPhaseIncome(player);
      const elevationBonus = income - buildPhaseIncomeCoins;
      return recordCoinTransaction(
        player,
        income,
        `Round reward (base ${buildPhaseIncomeCoins} + elevation ${elevationBonus})`,
      );
    });
  }

  function getBuildPhaseIncome(player) {
    return buildPhaseIncomeCoins
      + Math.floor(getHighestMemberElevation(player) * buildPhaseIncomePerFoot);
  }

  function normalizeName(value, defaultName) {
    const name = typeof value === "string" ? value.trim() : "";
    return name || defaultName;
  }

  function getMemberBounds(member) {
    const vertices = getMemberVertices(member);
    return {
      left: Math.min(...vertices.map((point) => point.x)),
      right: Math.max(...vertices.map((point) => point.x)),
      bottom: Math.min(...vertices.map((point) => point.y)),
      top: Math.max(...vertices.map((point) => point.y)),
    };
  }

  function getHighestMemberElevation(player) {
    return (player.tower || []).reduce(
      (highest, member) => Math.max(highest, getMemberBounds(member).top),
      0,
    );
  }

  function getTowerHeight(player) {
    const members = player.tower || [];
    const memberById = new Map(members.map((member) => [member.id, member]));
    const neighbors = new Map(members.map((member) => [member.id, new Set()]));
    for (const joint of player.joints || []) {
      if (joint.type !== "pinned" || !Array.isArray(joint.memberIds)) {
        continue;
      }
      const [first, second] = joint.memberIds;
      if (neighbors.has(first) && neighbors.has(second)) {
        neighbors.get(first).add(second);
        neighbors.get(second).add(first);
      }
    }

    const visited = new Set();
    let highest = 0;
    for (const member of members) {
      if (visited.has(member.id)) {
        continue;
      }
      const component = [];
      const stack = [member.id];
      visited.add(member.id);
      while (stack.length) {
        const current = stack.pop();
        component.push(memberById.get(current));
        for (const neighbor of neighbors.get(current)) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            stack.push(neighbor);
          }
        }
      }
      if (
        component.length < 2
        || !component.some((part) => (
          getMemberBounds(part).bottom <= geometryEpsilon
          || getMemberCenterlineEndpoints(part).some((point) => point.y <= geometryEpsilon)
        ))
      ) {
        continue;
      }
      for (const part of component) {
        highest = Math.max(highest, getMemberBounds(part).top);
      }
    }
    return highest;
  }

  function awardHeightReward(player) {
    if (
      player.heightRewardClaimed
      || getTowerHeight(player) < heightRewardThreshold
    ) {
      return { player, awarded: 0 };
    }

    return {
      player: {
        ...recordCoinTransaction(player, heightRewardCoins, "Tower height reward"),
        heightRewardClaimed: true,
      },
      awarded: heightRewardCoins,
    };
  }

  function getAffordabilityError(player, material, length) {
    const cost = getMemberCost(material, length);
    if (player.coins < cost) {
      return `${material} member (${length.toFixed(2)} ft) costs ${cost} coins, but only ${player.coins} coins are available.`;
    }
    return null;
  }

  function getMemberVertices(member) {
    const direction = { x: Math.cos(member.angle), y: Math.sin(member.angle) };
    const normal = { x: -direction.y, y: direction.x };
    const halfLength = member.length / 2;
    const halfThickness = member.thickness / 2;
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([along, across]) => ({
      x: member.center.x + direction.x * halfLength * along + normal.x * halfThickness * across,
      y: member.center.y + direction.y * halfLength * along + normal.y * halfThickness * across,
    }));
  }

  function crossProduct(first, second) {
    return first.x * second.y - first.y * second.x;
  }

  function segmentIntersection(firstStart, firstEnd, secondStart, secondEnd) {
    const firstVector = { x: firstEnd.x - firstStart.x, y: firstEnd.y - firstStart.y };
    const secondVector = { x: secondEnd.x - secondStart.x, y: secondEnd.y - secondStart.y };
    const denominator = crossProduct(firstVector, secondVector);
    if (Math.abs(denominator) <= geometryEpsilon) {
      return null;
    }
    const difference = { x: secondStart.x - firstStart.x, y: secondStart.y - firstStart.y };
    const firstRatio = crossProduct(difference, secondVector) / denominator;
    const secondRatio = crossProduct(difference, firstVector) / denominator;
    if (
      firstRatio < -geometryEpsilon || firstRatio > 1 + geometryEpsilon
      || secondRatio < -geometryEpsilon || secondRatio > 1 + geometryEpsilon
    ) {
      return null;
    }
    return {
      x: firstStart.x + firstVector.x * firstRatio,
      y: firstStart.y + firstVector.y * firstRatio,
    };
  }

  function getCenterlineIntersection(member, other) {
    const memberDirection = { x: Math.cos(member.angle), y: Math.sin(member.angle) };
    const otherDirection = { x: Math.cos(other.angle), y: Math.sin(other.angle) };
    return segmentIntersection(
      {
        x: member.center.x - memberDirection.x * member.length / 2,
        y: member.center.y - memberDirection.y * member.length / 2,
      },
      {
        x: member.center.x + memberDirection.x * member.length / 2,
        y: member.center.y + memberDirection.y * member.length / 2,
      },
      {
        x: other.center.x - otherDirection.x * other.length / 2,
        y: other.center.y - otherDirection.y * other.length / 2,
      },
      {
        x: other.center.x + otherDirection.x * other.length / 2,
        y: other.center.y + otherDirection.y * other.length / 2,
      },
    );
  }

  function getPolygonOverlap(member, other) {
    const first = getMemberVertices(member);
    const second = getMemberVertices(other);
    const axes = [member, other].flatMap((item) => {
      const direction = { x: Math.cos(item.angle), y: Math.sin(item.angle) };
      return [direction, { x: -direction.y, y: direction.x }];
    });
    let depth = Infinity;
    for (const axis of axes) {
      const firstProjection = first.map((point) => point.x * axis.x + point.y * axis.y);
      const secondProjection = second.map((point) => point.x * axis.x + point.y * axis.y);
      const overlap = Math.min(Math.max(...firstProjection), Math.max(...secondProjection))
        - Math.max(Math.min(...firstProjection), Math.min(...secondProjection));
      if (overlap < -geometryEpsilon) {
        return { overlaps: false, depth: 0 };
      }
      depth = Math.min(depth, overlap);
    }
    return { overlaps: true, depth };
  }

  function closestPointOnSegment(point, start, end) {
    const segment = { x: end.x - start.x, y: end.y - start.y };
    const lengthSquared = segment.x * segment.x + segment.y * segment.y;
    const ratio = lengthSquared === 0
      ? 0
      : Math.max(0, Math.min(1, ((point.x - start.x) * segment.x + (point.y - start.y) * segment.y) / lengthSquared));
    return { x: start.x + segment.x * ratio, y: start.y + segment.y * ratio };
  }

  function closestPointsBetweenMembers(member, other) {
    const first = getMemberVertices(member);
    const second = getMemberVertices(other);
    let closest = null;
    let minDistance = Infinity;
    function consider(pointA, pointB) {
      const distance = Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
      if (distance < minDistance) {
        minDistance = distance;
        closest = { pointA, pointB };
      }
    }
    for (let index = 0; index < first.length; index += 1) {
      const firstStart = first[index];
      const firstEnd = first[(index + 1) % first.length];
      for (let otherIndex = 0; otherIndex < second.length; otherIndex += 1) {
        const secondStart = second[otherIndex];
        const secondEnd = second[(otherIndex + 1) % second.length];
        const intersection = segmentIntersection(firstStart, firstEnd, secondStart, secondEnd);
        if (intersection) {
          return { pointA: intersection, pointB: intersection, distance: 0 };
        }
        consider(firstStart, closestPointOnSegment(firstStart, secondStart, secondEnd));
        consider(closestPointOnSegment(secondStart, firstEnd, firstStart), secondStart);
      }
    }
    return closest ? { ...closest, distance: minDistance } : null;
  }

  function getConnectionPoint(member, other) {
    const crossingPoint = getCenterlineIntersection(member, other);
    if (crossingPoint) {
      return crossingPoint;
    }

    const closest = closestPointsBetweenMembers(member, other);
    if (!closest || closest.distance > contactTolerance) {
      return null;
    }
    return {
      x: (closest.pointA.x + closest.pointB.x) / 2,
      y: (closest.pointA.y + closest.pointB.y) / 2,
    };
  }

  function getMemberCenterlineEndpoints(member) {
    const direction = { x: Math.cos(member.angle), y: Math.sin(member.angle) };
    return [
      {
        x: member.center.x - direction.x * member.length / 2,
        y: member.center.y - direction.y * member.length / 2,
      },
      {
        x: member.center.x + direction.x * member.length / 2,
        y: member.center.y + direction.y * member.length / 2,
      },
    ];
  }

  function getCollinearCenterlineOverlapLength(member, other) {
    const direction = { x: Math.cos(member.angle), y: Math.sin(member.angle) };
    const otherDirection = { x: Math.cos(other.angle), y: Math.sin(other.angle) };
    if (Math.abs(crossProduct(direction, otherDirection)) > geometryEpsilon) {
      return 0;
    }

    const centerOffset = {
      x: other.center.x - member.center.x,
      y: other.center.y - member.center.y,
    };
    if (Math.abs(crossProduct(centerOffset, direction)) > geometryEpsilon) {
      return 0;
    }

    const project = (point) => point.x * direction.x + point.y * direction.y;
    const memberEndpoints = getMemberCenterlineEndpoints(member).map(project);
    const otherEndpoints = getMemberCenterlineEndpoints(other).map(project);
    return Math.max(
      0,
      Math.min(Math.max(...memberEndpoints), Math.max(...otherEndpoints))
        - Math.max(Math.min(...memberEndpoints), Math.min(...otherEndpoints)),
    );
  }

  function getNearEndpointConnectionPoint(member, other) {
    const memberEndpoints = getMemberCenterlineEndpoints(member);
    const otherEndpoints = getMemberCenterlineEndpoints(other);
    for (const first of memberEndpoints) {
      for (const second of otherEndpoints) {
        if (Math.hypot(first.x - second.x, first.y - second.y) <= contactTolerance) {
          return {
            x: (first.x + second.x) / 2,
            y: (first.y + second.y) / 2,
          };
        }
      }
    }

    const directionsCross = Math.abs(Math.sin(member.angle - other.angle));
    if (directionsCross <= Math.sin(minimumEndpointConnectionAngle)) {
      return null;
    }
    for (const point of memberEndpoints) {
      const closest = closestPointOnSegment(point, otherEndpoints[0], otherEndpoints[1]);
      if (Math.hypot(point.x - closest.x, point.y - closest.y) <= contactTolerance) {
        return { x: (point.x + closest.x) / 2, y: (point.y + closest.y) / 2 };
      }
    }
    for (const point of otherEndpoints) {
      const closest = closestPointOnSegment(point, memberEndpoints[0], memberEndpoints[1]);
      if (Math.hypot(point.x - closest.x, point.y - closest.y) <= contactTolerance) {
        return { x: (point.x + closest.x) / 2, y: (point.y + closest.y) / 2 };
      }
    }
    return null;
  }

  function hasGroundSupport(tower, candidate) {
    const members = [...tower, candidate];
    const supportedIds = new Set(
      members
        .filter((member) => {
          const bounds = getMemberBounds(member);
          const endpoints = getMemberCenterlineEndpoints(member);
          return bounds.bottom <= buildArea.bottom + geometryEpsilon
            || endpoints.some((point) => point.y <= geometryEpsilon);
        })
        .map((member) => member.id),
    );
    if (supportedIds.has(candidate.id)) {
      return true;
    }

    const connected = new Map(members.map((member) => [member.id, []]));
    for (let index = 0; index < members.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < members.length; otherIndex += 1) {
        const first = members[index];
        const second = members[otherIndex];
        if (getConnectionPoint(first, second) || getNearEndpointConnectionPoint(first, second)) {
          connected.get(first.id).push(second.id);
          connected.get(second.id).push(first.id);
        }
      }
    }

    const visited = new Set(supportedIds);
    const queue = [...supportedIds];
    while (queue.length) {
      const currentId = queue.shift();
      for (const neighborId of connected.get(currentId) || []) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push(neighborId);
        }
      }
    }
    return visited.has(candidate.id);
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
      const overlap = getPolygonOverlap(member, existing);
      const centerlineIntersection = getCenterlineIntersection(member, existing);
      const connected = getConnectionPoint(member, existing);
      const nearEndpointConnection = getNearEndpointConnectionPoint(member, existing);
      const collinearOverlapLength = getCollinearCenterlineOverlapLength(member, existing);
      if (
        overlap.overlaps
        && overlap.depth > overlapTolerance
        && collinearOverlapLength > contactTolerance
      ) {
        return { error: "Members may cross at a joint, but cannot occupy the same space." };
      }
      if (
        overlap.overlaps
        && overlap.depth > overlapTolerance
        && !centerlineIntersection
        && !nearEndpointConnection
      ) {
        return { error: "Members may cross at a joint, but cannot occupy the same space." };
      }
      if (connected || nearEndpointConnection) {
        connections.push({
          memberId: existing.id,
          point: connected || nearEndpointConnection,
        });
      }
    }

    return { connections };
  }

  function pointInsideBuildArea(point) {
    return point.x >= buildArea.left - geometryEpsilon
      && point.x <= buildArea.right + geometryEpsilon
      && point.y >= buildArea.bottom - geometryEpsilon
      && point.y <= buildArea.top + geometryEpsilon;
  }

  function createMemberFromEndpoints(material, start, end, id) {
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    return {
      id,
      type: "member",
      shape: "rectangle",
      material,
      center: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      length,
      thickness: memberThickness,
      angle: Math.atan2(end.y - start.y, end.x - start.x),
    };
  }

  function validateMemberEndpoints(
    player,
    material,
    start,
    end,
    id = "preview",
    gridSize = buildGridSize,
  ) {
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    if (length < gridSize - geometryEpsilon) {
      return { error: `A member must be at least one grid interval (${gridSize} ft) long.` };
    }
    if (material === "brick" && Math.abs(start.x - end.x) > geometryEpsilon) {
      return { error: "Brick members must be vertical." };
    }
    return validatePlacement(player, createMemberFromEndpoints(material, start, end, id));
  }

  function previewPlacement(state, center) {
    if (state.screen !== "match" || state.phase !== "build") {
      return { valid: false };
    }
    const player = state.players[state.activePlayerIndex];
    if (state.editorTool !== "member") {
      return { valid: false };
    }
    if (!state.pendingMemberStart) {
      return { valid: pointInsideBuildArea(center) };
    }
    const result = validateMemberEndpoints(
      player,
      state.selectedMaterial,
      state.pendingMemberStart,
      center,
      "preview",
      getBuildGridSize(state.buildGridMode),
    );
    if (result.error) {
      return { valid: false, error: result.error };
    }
    const length = Math.hypot(
      center.x - state.pendingMemberStart.x,
      center.y - state.pendingMemberStart.y,
    );
    const affordabilityError = getAffordabilityError(player, state.selectedMaterial, length);
    if (affordabilityError) {
      return { valid: false, error: affordabilityError };
    }
    return { valid: true };
  }

  function startMatch(playerNames) {
    return {
      screen: "match",
      players: [
        {
          name: normalizeName(playerNames[0], "Player 1"),
          coins: startingCoins,
          coinHistory: [{ amount: startingCoins, reason: "Starting balance" }],
          heightRewardClaimed: false,
          troubadourAlive: true,
          troubadourHealth: troubadourMaxHealth,
          troubadourPosition: global.MadBardsTroubadourLayout.getStartingPosition(0),
          troubadourAngle: 0,
          tower: [],
          debris: [],
          joints: [],
        },
        {
          name: normalizeName(playerNames[1], "Player 2"),
          coins: startingCoins,
          coinHistory: [{ amount: startingCoins, reason: "Starting balance" }],
          heightRewardClaimed: false,
          troubadourAlive: true,
          troubadourHealth: troubadourMaxHealth,
          troubadourPosition: global.MadBardsTroubadourLayout.getStartingPosition(1),
          troubadourAngle: 0,
          tower: [],
          debris: [],
          joints: [],
        },
      ],
      activePlayerIndex: 0,
      phase: "build",
      turn: 1,
      outcome: null,
      selectedMaterial: "wood",
      buildGridMode: "advanced",
      editorTool: "member",
      selectedMemberId: null,
      pendingMemberStart: null,
      nextMemberId: 1,
      buildMessage: "",
      buildError: false,
      cannonAngle: 45,
      cannonPower: 50,
      shotType: "normal",
      shotCount: 0,
      passedFirePlayers: [],
      hotseatNotice: null,
      hotseatNoticeId: 0,
    };
  }

  function resetMatch(state) {
    if (state.screen !== "match" && state.screen !== "game-over") {
      return state;
    }

    return startMatch(state.players.map((player) => player.name));
  }

  function setHotseatNotice(state, message) {
    return {
      ...state,
      hotseatNotice: message,
      hotseatNoticeId: (state.hotseatNoticeId || 0) + 1,
    };
  }

  function startNextBuildRound(state) {
    return setHotseatNotice({
      ...state,
      players: addBuildPhaseIncome(state.players),
      activePlayerIndex: 0,
      phase: "build",
      turn: state.turn + 1,
      shotCount: 0,
      passedFirePlayers: [],
      editorTool: "member",
      selectedMemberId: null,
      pendingMemberStart: null,
      buildMessage: `New build phase: each player receives a ${buildPhaseIncomeCoins}-coin base reward plus 50 coins per foot of tower elevation.`,
      buildError: false,
    }, `Hotseat: ${state.players[0].name}'s build turn.`);
  }

  function advanceFireTurn(state, currentPlayerIndex, passedFirePlayers = state.passedFirePlayers) {
    const passed = new Set(passedFirePlayers || []);
    let nextPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    for (let attempt = 0; attempt < state.players.length; attempt += 1) {
      if (!passed.has(nextPlayerIndex) && canAffordAnyShot(state.players[nextPlayerIndex])) {
        return setHotseatNotice({
          ...state,
          activePlayerIndex: nextPlayerIndex,
          phase: "fire",
          editorTool: null,
          selectedMemberId: null,
          pendingMemberStart: null,
          passedFirePlayers: [...passed],
          buildError: false,
        }, `Hotseat: ${state.players[nextPlayerIndex].name}'s firing turn.`);
      }
      passed.add(nextPlayerIndex);
      nextPlayerIndex = nextPlayerIndex === 0 ? 1 : 0;
    }
    return startNextBuildRound({ ...state, passedFirePlayers: [...passed] });
  }

  function reduceMatchState(state, action) {
    switch (action.type) {
      case "START_MATCH":
        return startMatch(action.playerNames);
      case "DONE_BUILDING": {
        if (state.screen !== "match" || state.phase !== "build") {
          return state;
        }
        const player = state.players[state.activePlayerIndex];
        const unsupportedMember = player.tower.find((member) => (
          !hasGroundSupport(
            player.tower.filter((existing) => existing.id !== member.id),
            member,
          )
        ));
        if (unsupportedMember) {
          return {
            ...state,
            buildMessage: "This build has an unsupported member. Set the build on the ground or connect every beam to a grounded member before continuing.",
            buildError: true,
          };
        }
        const nextPlayerIndex = state.activePlayerIndex === 0 ? 1 : 0;
        const nextPhase = state.activePlayerIndex === 0 ? "build" : "fire";
        const nextState = {
          ...state,
          activePlayerIndex: nextPlayerIndex,
          phase: nextPhase,
          editorTool: nextPhase === "build" ? "member" : null,
          selectedMemberId: null,
          pendingMemberStart: null,
          passedFirePlayers: nextPhase === "fire" ? [] : state.passedFirePlayers,
          buildMessage: "",
          buildError: false,
        };
        return setHotseatNotice(
          nextState,
          `Hotseat: ${state.players[nextPlayerIndex].name}'s ${nextPhase === "build" ? "build" : "firing"} turn.`,
        );
      }
      case "CLEAR_HOTSEAT_NOTICE":
        if (state.hotseatNoticeId !== action.noticeId) {
          return state;
        }
        return { ...state, hotseatNotice: null };
      case "SET_BUILD_GRID_MODE":
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !["simple", "advanced"].includes(action.mode)
        ) {
          return state;
        }
        return {
          ...state,
          buildGridMode: action.mode,
          pendingMemberStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "MOVE_TROUBADOUR": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !action.position
          || !Number.isInteger(state.activePlayerIndex)
          || state.activePlayerIndex < 0
          || state.activePlayerIndex >= state.players.length
        ) {
          return state;
        }
        const playerIndex = state.activePlayerIndex;
        const player = state.players[playerIndex];
        if (player.troubadourAlive === false) {
          return state;
        }
        const position = global.MadBardsTroubadourLayout.constrainPosition(
          action.position,
          player.troubadourAngle,
        );
        if (
          !position
          || (
            position.x === player.troubadourPosition.x
            && position.y === player.troubadourPosition.y
          )
        ) {
          return state;
        }
        return {
          ...state,
          players: state.players.map((currentPlayer, index) => (
            index === playerIndex
              ? { ...currentPlayer, troubadourPosition: position }
              : currentPlayer
          )),
        };
      }
      case "END_FIRE_PHASE": {
        if (state.screen !== "match" || state.phase !== "fire") {
          return state;
        }
        return advanceFireTurn(
          state,
          state.activePlayerIndex,
          [...(state.passedFirePlayers || []), state.activePlayerIndex],
        );
      }
      case "SELECT_TOOL":
        if (state.screen !== "match" || state.phase !== "build") {
          return state;
        }
        return {
          ...state,
          editorTool: ["select", "member"].includes(action.tool) ? action.tool : null,
          selectedMemberId: null,
          pendingMemberStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "SELECT_MEMBER": {
        if (state.screen !== "match" || state.phase !== "build" || state.editorTool !== "select") {
          return state;
        }
        const selectedMemberId = state.players[state.activePlayerIndex].tower.some(
          (member) => member.id === action.memberId,
        ) ? action.memberId : null;
        return { ...state, selectedMemberId };
      }
      case "CANCEL_EDITOR":
        if (state.screen !== "match" || state.phase !== "build") {
          return state;
        }
        return {
          ...state,
          editorTool: null,
          selectedMemberId: null,
          pendingMemberStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "SELECT_MATERIAL":
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !["wood", "brick", "iron"].includes(action.material)
        ) {
          return state;
        }
        return {
          ...state,
          selectedMaterial: action.material,
          editorTool: "member",
          selectedMemberId: null,
          pendingMemberStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "SET_MEMBER_START": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "member"
          || !action.point
          || !Number.isFinite(action.point.x)
          || !Number.isFinite(action.point.y)
        ) {
          return state;
        }

        const snapped = {
          x: Math.round(action.point.x / getBuildGridSize(state.buildGridMode)) * getBuildGridSize(state.buildGridMode),
          y: Math.round(action.point.y / getBuildGridSize(state.buildGridMode)) * getBuildGridSize(state.buildGridMode),
        };
        if (
          Math.abs(action.point.x - snapped.x) > geometryEpsilon
          || Math.abs(action.point.y - snapped.y) > geometryEpsilon
        ) {
          return { ...state, buildMessage: "Choose a point on the grid.", buildError: true };
        }
        if (!pointInsideBuildArea(snapped)) {
          return { ...state, buildMessage: "Choose a start point inside the build area.", buildError: true };
        }
        return {
          ...state,
          pendingMemberStart: snapped,
          buildMessage: "Start point set. Choose an end point.",
          buildError: false,
        };
      }
      case "PLACE_MEMBER": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "member"
          || !state.pendingMemberStart
          || !action.end
          || !Number.isFinite(action.end.x)
          || !Number.isFinite(action.end.y)
        ) {
          return state;
        }

        const end = {
          x: Math.round(action.end.x / getBuildGridSize(state.buildGridMode)) * getBuildGridSize(state.buildGridMode),
          y: Math.round(action.end.y / getBuildGridSize(state.buildGridMode)) * getBuildGridSize(state.buildGridMode),
        };
        if (
          Math.abs(action.end.x - end.x) > geometryEpsilon
          || Math.abs(action.end.y - end.y) > geometryEpsilon
        ) {
          return { ...state, buildMessage: "Choose an end point on the grid.", buildError: true };
        }

        const memberId = `built-${state.nextMemberId}`;
        const player = state.players[state.activePlayerIndex];
        const member = createMemberFromEndpoints(
          state.selectedMaterial,
          state.pendingMemberStart,
          end,
          memberId,
          getBuildGridSize(state.buildGridMode),
        );
        const placement = validateMemberEndpoints(
          player,
          state.selectedMaterial,
          state.pendingMemberStart,
          end,
          memberId,
        );
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }
        const cost = getMemberCost(state.selectedMaterial, member.length);
        const affordabilityError = getAffordabilityError(
          player,
          state.selectedMaterial,
          member.length,
        );
        if (affordabilityError) {
          return { ...state, buildMessage: affordabilityError, buildError: true };
        }

        const joints = placement.connections.map((connection, index) => ({
          id: `built-joint-${state.nextMemberId}-${index + 1}`,
          type: "pinned",
          memberIds: [memberId, connection.memberId],
          point: connection.point,
        }));
        const heightRewardedPlayer = awardHeightReward({
          ...recordCoinTransaction(player, -cost, `${state.selectedMaterial} member purchased`, memberId),
          tower: [...player.tower, member],
          joints: [...player.joints, ...joints],
        });
        const players = state.players.map((currentPlayer, index) => {
          return index === state.activePlayerIndex ? heightRewardedPlayer.player : currentPlayer;
        });
        return {
          ...state,
          players,
          nextMemberId: state.nextMemberId + 1,
          pendingMemberStart: null,
          buildMessage: `${state.selectedMaterial} member placed (${member.length.toFixed(2)} ft). Cost: ${cost} coins.${heightRewardedPlayer.awarded ? ` Reached ${heightRewardThreshold} ft: earned ${heightRewardedPlayer.awarded} coins.` : ""}`,
          buildError: false,
        };
      }
      case "MOVE_MEMBER": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "select"
          || state.selectedMemberId !== action.memberId
          || !action.center
          || !Number.isFinite(action.center.x)
          || !Number.isFinite(action.center.y)
        ) {
          return state;
        }
        const player = state.players[state.activePlayerIndex];
        const original = player.tower.find((member) => member.id === action.memberId);
        if (!original) {
          return state;
        }
        const center = {
          x: Math.round(action.center.x / getBuildGridSize(state.buildGridMode)) * getBuildGridSize(state.buildGridMode),
          y: Math.round(action.center.y / getBuildGridSize(state.buildGridMode)) * getBuildGridSize(state.buildGridMode),
        };
        if (center.x === original.center.x && center.y === original.center.y) {
          return state;
        }
        const moved = { ...original, center };
        const otherMembers = player.tower.filter((member) => member.id !== original.id);
        const placement = validatePlacement({ ...player, tower: otherMembers }, moved);
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }
        const movedTower = player.tower.map((member) => (
          member.id === original.id ? moved : member
        ));
        const joints = player.joints.filter((joint) => !joint.memberIds.includes(original.id));
        const addedJoints = placement.connections.map((connection, index) => ({
          id: `moved-joint-${original.id}-${index + 1}`,
          type: "pinned",
          memberIds: [original.id, connection.memberId],
          point: connection.point,
        }));
        const heightRewardedPlayer = awardHeightReward({
          ...player,
          tower: movedTower,
          joints: [...joints, ...addedJoints],
        });
        const players = state.players.map((currentPlayer, index) => {
          return index === state.activePlayerIndex ? heightRewardedPlayer.player : currentPlayer;
        });
        return {
          ...state,
          players,
          buildMessage: heightRewardedPlayer.awarded
            ? `Member moved. Reached ${heightRewardThreshold} ft: earned ${heightRewardedPlayer.awarded} coins.`
            : "Member moved.",
          buildError: false,
        };
      }
      case "DELETE_SELECTED_MEMBER": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "select"
          || !state.selectedMemberId
        ) {
          return state;
        }
        const player = state.players[state.activePlayerIndex];
        const removedId = state.selectedMemberId;
        if (!player.tower.some((member) => member.id === removedId)) {
          return state;
        }
        //find the exact purchase so identical priced pieces dont get mixed up
        const purchase = player.coinHistory.find((entry) => entry.memberId === removedId);
        const refund = purchase ? -purchase.amount : 0;
        const tower = player.tower.filter((member) => member.id !== removedId);
        const joints = player.joints.filter((joint) => !joint.memberIds.includes(removedId));
        const players = state.players.map((currentPlayer, index) => index === state.activePlayerIndex
          ? {
              ...currentPlayer, tower, joints,
              coins: currentPlayer.coins + refund,
              coinHistory: currentPlayer.coinHistory.filter((entry) => entry.memberId !== removedId),
            }
          : currentPlayer);
        return {
          ...state,
          players,
          selectedMemberId: null,
          buildMessage: refund ? `Member removed. Refunded ${refund} coins.` : "Member removed.",
          buildError: false,
        };
      }
      case "SET_CANNON_CONTROL":
        if (
          state.screen !== "match"
          || state.phase !== "fire"
          || !["angle", "power"].includes(action.control)
          || !Number.isFinite(action.value)
        ) {
          return state;
        }
        if (action.control === "angle" && action.value >= 20 && action.value <= 70) {
          return { ...state, cannonAngle: action.value };
        }
        if (action.control === "power" && action.value >= 0 && action.value <= 100) {
          return { ...state, cannonPower: action.value };
        }
        return state;
      case "SET_SHOT_TYPE":
        if (
          state.screen !== "match"
          || state.phase !== "fire"
          || !["normal", "large"].includes(action.shotType)
        ) {
          return state;
        }
        return { ...state, shotType: action.shotType };
      case "FIRE_CANNON": {
        if (state.screen !== "match" || state.phase !== "fire") {
          return state;
        }
        const shooter = state.players[state.activePlayerIndex];
        const cost = cannonShotCostForType(state.cannonPower, state.shotType);
        if (!shooter || shooter.coins < cost) {
          return state;
        }
        const players = state.players.map((player, index) => (
          index === state.activePlayerIndex
            ? recordCoinTransaction(
              player,
              -cost,
              state.shotType === "large" ? "Large Shot fired" : "Cannon fired",
            )
            : player
        ));
        return {
          ...state,
          players,
          phase: "simulation",
          shotCount: (state.shotCount || 0) + 1,
        };
      }
      case "FINISH_SIMULATION": {
        if (state.screen !== "match" || state.phase !== "simulation") {
          return state;
        }
        const shooterIndex = state.activePlayerIndex;
        const defenderIndex = 1 - shooterIndex;
        const killedPlayerIndices = action.killedPlayerIndices === undefined
          ? []
          : action.killedPlayerIndices;
        if (
          !Array.isArray(killedPlayerIndices)
          || killedPlayerIndices.some((index) => (
            !Number.isInteger(index)
            || index < 0
            || index >= state.players.length
          ))
        ) {
          return state;
        }
        const killedPlayers = new Set(killedPlayerIndices);
        if (action.troubadourKilled === true) {
          killedPlayers.add(defenderIndex);
        }
        const defenderHealth = Number.isInteger(action.troubadourHealth)
          ? Math.max(0, Math.min(troubadourMaxHealth, action.troubadourHealth))
          : state.players[defenderIndex].troubadourHealth;
        if (defenderHealth <= 0) {
          killedPlayers.add(defenderIndex);
        }
        const players = state.players.map((player, index) => {
          let updatedPlayer = player;
          if (index === defenderIndex) {
            const troubadourAngle = Number.isFinite(action.troubadourAngle)
              ? action.troubadourAngle
              : player.troubadourAngle;
            const troubadourPosition = action.troubadourPosition
              ? global.MadBardsTroubadourLayout.constrainPosition(
                action.troubadourPosition,
                troubadourAngle,
              ) || player.troubadourPosition
              : player.troubadourPosition;
            updatedPlayer = {
              ...updatedPlayer,
              tower: Array.isArray(action.tower) ? action.tower : player.tower,
              joints: Array.isArray(action.joints) ? action.joints : player.joints,
              debris: [
                ...(player.debris || []),
                ...(Array.isArray(action.debris) ? action.debris : []),
              ],
              troubadourHealth: defenderHealth,
              troubadourPosition,
              troubadourAngle,
            };
          }
          if (killedPlayers.has(index)) {
            updatedPlayer = {
              ...updatedPlayer,
              troubadourAlive: false,
              troubadourHealth: 0,
            };
          }
          return updatedPlayer;
        });
        const survivorIndices = players.reduce((survivors, player, index) => {
          if (player.troubadourAlive !== false) {
            survivors.push(index);
          }
          return survivors;
        }, []);
        if (survivorIndices.length < players.length) {
          const isDraw = survivorIndices.length === 0;
          const winnerIndex = isDraw ? null : survivorIndices[0];
          return {
            ...state,
            players,
            screen: "game-over",
            phase: null,
            pendingMemberStart: null,
            outcome: isDraw
              ? { type: "draw", winnerIndex: null }
              : {
                type: "winner",
                winnerIndex,
              },
          };
        }
        return advanceFireTurn({
          ...state,
          players,
          buildMessage: [
            action.towerCollapsed ? "The tower collapsed, but the troubadour survived." : "",
            action.fracturedMembers
              ? `${action.fracturedMembers} member${action.fracturedMembers === 1 ? "" : "s"} fractured.`
              : "",
            action.brokenJoints
              ? `${action.brokenJoints} structural connection${action.brokenJoints === 1 ? "" : "s"} failed.`
              : "",
          ].filter(Boolean).join(" "),
          buildError: false,
        }, shooterIndex);
      }
      case "RESTART_MATCH":
      case "REMATCH":
        return resetMatch(state);
      case "MAIN_MENU":
        return createInitialState();
      case "FINISH_MATCH": {
        if (state.screen !== "match") {
          return state;
        }
        const survivingPlayers = state.players
          .map((player, index) => player.troubadourAlive !== false ? index : -1)
          .filter((index) => index >= 0);
        if (survivingPlayers.length === state.players.length) {
          return state;
        }
        const winnerIndex = survivingPlayers.length === 1 ? survivingPlayers[0] : null;
        if (action.winnerIndex !== winnerIndex) {
          return state;
        }
        return {
          ...state,
          screen: "game-over",
          phase: null,
          outcome: winnerIndex === null
            ? { type: "draw", winnerIndex: null }
            : {
              type: "winner",
              winnerIndex,
            },
        };
      }
      default:
        return state;
    }
  }

  global.TowerSiege = global.TowerSiege || {};
  Object.assign(global.TowerSiege, {
    buildPhaseIncomeCoins,
    buildPhaseIncomePerFoot,
    cannonShotCost,
    cannonShotCostForType,
    cannonShotMassMultiplierForType,
    buildGridSize,
    buildAreaBounds: buildArea,
    createInitialState,
    heightRewardCoins,
    heightRewardThreshold,
    getBuildGridSize,
    getHighestMemberElevation,
    getMemberCost,
    getBuildPhaseIncome,
    materialCostsPerFoot,
    pointInsideBuildArea,
    previewPlacement,
    reduceMatchState,
    startingCoins,
    troubadourMaxHealth,
  });
})(window);
