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
    Object.freeze({
      id: "left-to-right-brace",
      type: "brace",
      material: "wood",
      start: Object.freeze({ x: -1, y: 0.22 }),
      end: Object.freeze({ x: 1, y: 3 }),
      startMemberId: "left-column",
      endMemberId: "right-column",
      center: Object.freeze({ x: 0, y: 1.61 }),
      length: Math.hypot(2, 2.78),
      thickness: 0.1,
      angle: Math.atan2(2.78, 2),
    }),
    Object.freeze({
      id: "right-to-left-brace",
      type: "brace",
      material: "wood",
      start: Object.freeze({ x: 1, y: 0.22 }),
      end: Object.freeze({ x: -1, y: 3 }),
      startMemberId: "right-column",
      endMemberId: "left-column",
      center: Object.freeze({ x: 0, y: 1.61 }),
      length: Math.hypot(2, 2.78),
      thickness: 0.1,
      angle: Math.atan2(2.78, -2),
    }),
  ]);
  const starterJoints = Object.freeze([
    Object.freeze({
      id: "left-base-joint",
      type: "pinned",
      memberIds: Object.freeze(["left-column", "base-beam"]),
      point: Object.freeze({ x: -0.99, y: 0.22 }),
    }),
    Object.freeze({
      id: "right-base-joint",
      type: "pinned",
      memberIds: Object.freeze(["right-column", "base-beam"]),
      point: Object.freeze({ x: 0.99, y: 0.22 }),
    }),
    Object.freeze({
      id: "left-top-joint",
      type: "pinned",
      memberIds: Object.freeze(["left-column", "top-beam"]),
      point: Object.freeze({ x: -0.99, y: 3 }),
    }),
    Object.freeze({
      id: "right-top-joint",
      type: "pinned",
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
    beam: Object.freeze({ thickness: 0.22 }),
    column: Object.freeze({ thickness: 0.22 }),
  });
  const braceThickness = 0.1;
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
      editorTool: "beam",
      selectedMemberId: null,
      pendingMemberStart: null,
      pendingBraceStart: null,
      nextMemberId: 1,
      buildMessage: "",
      buildError: false,
      cannonAngle: 45,
      cannonPower: 50,
      shotCount: 0,
    };
  }

  function normalizeName(value, defaultName) {
    const name = typeof value === "string" ? value.trim() : "";
    return name || defaultName;
  }

  function getMemberBounds(member) {
    if (member.type === "brace") {
      const halfThickness = braceThickness / 2;
      return {
        left: Math.min(member.start.x, member.end.x) - halfThickness,
        right: Math.max(member.start.x, member.end.x) + halfThickness,
        bottom: Math.min(member.start.y, member.end.y) - halfThickness,
        top: Math.max(member.start.y, member.end.y) + halfThickness,
      };
    }

    const vertices = getMemberVertices(member);
    return {
      left: Math.min(...vertices.map((point) => point.x)),
      right: Math.max(...vertices.map((point) => point.x)),
      bottom: Math.min(...vertices.map((point) => point.y)),
      top: Math.max(...vertices.map((point) => point.y)),
    };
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
      if (existing.type === "brace") {
        continue;
      }
      const overlap = getPolygonOverlap(member, existing);
      const connected = getConnectionPoint(member, existing);
      if (
        overlap.overlaps
        && overlap.depth > overlapTolerance
        && !getCenterlineIntersection(member, existing)
      ) {
        return { error: "Members may cross at a joint, but cannot occupy the same space." };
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

  function pointInsideBuildArea(point) {
    return point.x >= buildArea.left - geometryEpsilon
      && point.x <= buildArea.right + geometryEpsilon
      && point.y >= buildArea.bottom - geometryEpsilon
      && point.y <= buildArea.top + geometryEpsilon;
  }

  function createMemberFromEndpoints(type, material, start, end, id) {
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    return {
      id,
      type,
      shape: "rectangle",
      material,
      center: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      length,
      thickness: memberDimensions[type].thickness,
      angle: Math.atan2(end.y - start.y, end.x - start.x),
    };
  }

  function validateMemberEndpoints(player, type, material, start, end, id = "preview") {
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    if (length < buildGridSize - geometryEpsilon) {
      return { error: "A member must be at least one grid interval (0.5 ft) long." };
    }
    return validatePlacement(player, createMemberFromEndpoints(type, material, start, end, id));
  }

  function isMemberAnchor(member, point) {
    if (member.type === "brace") {
      return false;
    }
    const dx = point.x - member.center.x;
    const dy = point.y - member.center.y;
    const along = dx * Math.cos(member.angle) + dy * Math.sin(member.angle);
    const across = -dx * Math.sin(member.angle) + dy * Math.cos(member.angle);
    return Math.abs(along) <= member.length / 2 + geometryEpsilon
      && Math.abs(across) <= member.thickness / 2 + geometryEpsilon;
  }

  function getBraceHost(player, point) {
    return player.tower.find((member) => isMemberAnchor(member, point)) || null;
  }

  function validateBrace(player, start, end, excludedBraceId = null) {
    const points = [start, end];
    if (points.some((point) => (
      point.x < buildArea.left
      || point.x > buildArea.right
      || point.y < buildArea.bottom
      || point.y > buildArea.top
    ))) {
      return { error: "Both brace anchors must be inside the build area." };
    }

    const length = Math.hypot(end.x - start.x, end.y - start.y);
    if (length < buildGridSize) {
      return { error: "A brace must span at least one grid step." };
    }

    const startHost = getBraceHost(player, start);
    const endHost = getBraceHost(player, end);
    if (!startHost || !endHost) {
      return { error: "Both brace anchors must touch a beam or column." };
    }
    if (startHost.id === endHost.id) {
      return { error: "Brace anchors must connect two different members." };
    }
    if (player.tower.some((member) => (
      member.type === "brace"
      && member.id !== excludedBraceId
      && (
        (member.start.x === start.x && member.start.y === start.y
          && member.end.x === end.x && member.end.y === end.y)
        || (member.start.x === end.x && member.start.y === end.y
          && member.end.x === start.x && member.end.y === start.y)
      )
    ))) {
      return { error: "A brace already connects those anchors." };
    }
    return { startMemberId: startHost.id, endMemberId: endHost.id };
  }

  function previewPlacement(state, center) {
    if (state.screen !== "match" || state.phase !== "build") {
      return { valid: false };
    }
    const player = state.players[state.activePlayerIndex];
    if (state.editorTool === "brace") {
      if (!state.pendingBraceStart) {
        return { valid: pointInsideBuildArea(center) };
      }
      const brace = validateBrace(player, state.pendingBraceStart, center);
      return { valid: !brace.error, error: brace.error };
    }
    if (state.editorTool !== "beam" && state.editorTool !== "column") {
      return { valid: false };
    }
    if (!state.pendingMemberStart) {
      return { valid: pointInsideBuildArea(center) };
    }
    const result = validateMemberEndpoints(
      player,
      state.editorTool,
      state.selectedMaterial,
      state.pendingMemberStart,
      center,
    );
    return { valid: !result.error, error: result.error };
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
            ...(member.start ? { start: { ...member.start } } : {}),
            ...(member.end ? { end: { ...member.end } } : {}),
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
      editorTool: "beam",
      selectedMemberId: null,
      pendingMemberStart: null,
      pendingBraceStart: null,
      nextMemberId: 1,
      buildMessage: "",
      buildError: false,
      cannonAngle: 45,
      cannonPower: 50,
      shotCount: 0,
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
        return {
          ...state,
          phase: "fire",
          editorTool: null,
          selectedMemberId: null,
          pendingMemberStart: null,
          pendingBraceStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "END_FIRE_PHASE":
        if (state.screen !== "match" || state.phase !== "fire") {
          return state;
        }
        return {
          ...state,
          activePlayerIndex: (state.activePlayerIndex + 1) % state.players.length,
          phase: "build",
          turn: state.turn + 1,
          shotCount: 0,
          editorTool: "beam",
          selectedMemberId: null,
          pendingMemberStart: null,
          pendingBraceStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "SELECT_MEMBER_TYPE":
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !["beam", "column", "brace"].includes(action.memberType)
        ) {
          return state;
        }
        return {
          ...state,
          selectedMemberType: action.memberType,
          editorTool: action.memberType,
          selectedMemberId: null,
          pendingMemberStart: null,
          pendingBraceStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "SELECT_TOOL":
        if (state.screen !== "match" || state.phase !== "build") {
          return state;
        }
        return {
          ...state,
          editorTool: action.tool === "select" ? "select" : null,
          pendingMemberStart: null,
          pendingBraceStart: null,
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
          pendingBraceStart: null,
          buildMessage: "",
          buildError: false,
        };
      case "SELECT_MATERIAL":
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || !["wood", "brick", "steel"].includes(action.material)
        ) {
          return state;
        }
        return { ...state, selectedMaterial: action.material, buildMessage: "", buildError: false };
      case "SET_MEMBER_START": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || (state.editorTool !== "beam" && state.editorTool !== "column")
          || !action.point
          || !Number.isFinite(action.point.x)
          || !Number.isFinite(action.point.y)
        ) {
          return state;
        }

        const snapped = {
          x: Math.round(action.point.x / buildGridSize) * buildGridSize,
          y: Math.round(action.point.y / buildGridSize) * buildGridSize,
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
          || (state.editorTool !== "beam" && state.editorTool !== "column")
          || !state.pendingMemberStart
          || !action.end
          || !Number.isFinite(action.end.x)
          || !Number.isFinite(action.end.y)
        ) {
          return state;
        }

        const end = {
          x: Math.round(action.end.x / buildGridSize) * buildGridSize,
          y: Math.round(action.end.y / buildGridSize) * buildGridSize,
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
          state.editorTool,
          state.selectedMaterial,
          state.pendingMemberStart,
          end,
          memberId,
        );
        const placement = validateMemberEndpoints(
          player,
          state.editorTool,
          state.selectedMaterial,
          state.pendingMemberStart,
          end,
          memberId,
        );
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }

        const joints = placement.connections.map((connection, index) => ({
          id: `built-joint-${state.nextMemberId}-${index + 1}`,
          type: "pinned",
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
          pendingMemberStart: null,
          buildMessage: `${state.selectedMaterial} ${state.editorTool} placed (${member.length.toFixed(2)} ft). No budget is charged in Stage 2.`,
          buildError: false,
        };
      }
      case "SET_BRACE_START": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "brace"
          || !action.center
          || !Number.isFinite(action.center.x)
          || !Number.isFinite(action.center.y)
        ) {
          return state;
        }
        const snapped = {
          x: Math.round(action.center.x / buildGridSize) * buildGridSize,
          y: Math.round(action.center.y / buildGridSize) * buildGridSize,
        };
        if (
          Math.abs(action.center.x - snapped.x) > geometryEpsilon
          || Math.abs(action.center.y - snapped.y) > geometryEpsilon
          || !getBraceHost(state.players[state.activePlayerIndex], snapped)
        ) {
          return {
            ...state,
            buildMessage: "Choose a snapped point on a beam or column.",
            buildError: true,
          };
        }
        return { ...state, pendingBraceStart: snapped, buildMessage: "", buildError: false };
      }
      case "PLACE_BRACE": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "brace"
          || !state.pendingBraceStart
          || !action.center
          || !Number.isFinite(action.center.x)
          || !Number.isFinite(action.center.y)
        ) {
          return state;
        }
        const end = {
          x: Math.round(action.center.x / buildGridSize) * buildGridSize,
          y: Math.round(action.center.y / buildGridSize) * buildGridSize,
        };
        if (
          Math.abs(action.center.x - end.x) > geometryEpsilon
          || Math.abs(action.center.y - end.y) > geometryEpsilon
        ) {
          return { ...state, buildMessage: "Choose a snapped point on the grid.", buildError: true };
        }
        const player = state.players[state.activePlayerIndex];
        const placement = validateBrace(player, state.pendingBraceStart, end);
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }
        const length = Math.hypot(end.x - state.pendingBraceStart.x, end.y - state.pendingBraceStart.y);
        const brace = {
          id: `built-${state.nextMemberId}`,
          type: "brace",
          material: state.selectedMaterial,
          start: state.pendingBraceStart,
          end,
          startMemberId: placement.startMemberId,
          endMemberId: placement.endMemberId,
          length,
          angle: Math.atan2(end.y - state.pendingBraceStart.y, end.x - state.pendingBraceStart.x),
          center: {
            x: (state.pendingBraceStart.x + end.x) / 2,
            y: (state.pendingBraceStart.y + end.y) / 2,
          },
          thickness: braceThickness,
        };
        const players = state.players.map((currentPlayer, index) => index === state.activePlayerIndex
          ? { ...currentPlayer, tower: [...currentPlayer.tower, brace] }
          : currentPlayer);
        return {
          ...state,
          players,
          nextMemberId: state.nextMemberId + 1,
          pendingBraceStart: null,
          buildMessage: `${state.selectedMaterial} brace placed. No budget is charged in Stage 2.`,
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
        if (!original || original.type === "brace") {
          return state;
        }
        const center = {
          x: Math.round(action.center.x / buildGridSize) * buildGridSize,
          y: Math.round(action.center.y / buildGridSize) * buildGridSize,
        };
        if (center.x === original.center.x && center.y === original.center.y) {
          return state;
        }
        const moved = { ...original, center };
        const otherMembers = player.tower.filter(
          (member) => member.id !== original.id && member.type !== "brace",
        );
        const placement = validatePlacement({ ...player, tower: otherMembers }, moved);
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }
        const delta = { x: center.x - original.center.x, y: center.y - original.center.y };
        const movedTower = player.tower.map((member) => {
          if (member.id === original.id) {
            return moved;
          }
          if (member.type !== "brace") {
            return member;
          }
          const start = member.startMemberId === original.id
            ? { x: member.start.x + delta.x, y: member.start.y + delta.y }
            : member.start;
          const end = member.endMemberId === original.id
            ? { x: member.end.x + delta.x, y: member.end.y + delta.y }
            : member.end;
          return {
            ...member,
            start,
            end,
            center: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
            length: Math.hypot(end.x - start.x, end.y - start.y),
            angle: Math.atan2(end.y - start.y, end.x - start.x),
          };
        });
        for (const brace of movedTower.filter((member) => (
          member.type === "brace"
          && (member.startMemberId === original.id || member.endMemberId === original.id)
        ))) {
          if (
            !isMemberAnchor(
              movedTower.find((member) => member.id === brace.startMemberId),
              brace.start,
            )
            || !isMemberAnchor(
              movedTower.find((member) => member.id === brace.endMemberId),
              brace.end,
            )
          ) {
            return {
              ...state,
              buildMessage: "Remove or reposition attached braces before moving that member.",
              buildError: true,
            };
          }
          const braceBounds = getMemberBounds(brace);
          if (
            braceBounds.left < buildArea.left
            || braceBounds.right > buildArea.right
            || braceBounds.bottom < buildArea.bottom
            || braceBounds.top > buildArea.top
          ) {
            return {
              ...state,
              buildMessage: "That move would push an attached brace outside the build area.",
              buildError: true,
            };
          }
        }
        const joints = player.joints.filter((joint) => !joint.memberIds.includes(original.id));
        const addedJoints = placement.connections.map((connection, index) => ({
          id: `moved-joint-${original.id}-${index + 1}`,
          type: "pinned",
          memberIds: [original.id, connection.memberId],
          point: connection.point,
        }));
        const players = state.players.map((currentPlayer, index) => index === state.activePlayerIndex
          ? { ...currentPlayer, tower: movedTower, joints: [...joints, ...addedJoints] }
          : currentPlayer);
        return { ...state, players, buildMessage: "Member moved.", buildError: false };
      }
      case "MOVE_BRACE_ENDPOINT": {
        if (
          state.screen !== "match"
          || state.phase !== "build"
          || state.editorTool !== "select"
          || state.selectedMemberId !== action.memberId
          || !["start", "end"].includes(action.endpoint)
          || !action.point
          || !Number.isFinite(action.point.x)
          || !Number.isFinite(action.point.y)
        ) {
          return state;
        }
        const player = state.players[state.activePlayerIndex];
        const original = player.tower.find((member) => member.id === action.memberId);
        if (!original || original.type !== "brace") {
          return state;
        }
        const point = {
          x: Math.round(action.point.x / buildGridSize) * buildGridSize,
          y: Math.round(action.point.y / buildGridSize) * buildGridSize,
        };
        const start = action.endpoint === "start" ? point : original.start;
        const end = action.endpoint === "end" ? point : original.end;
        const placement = validateBrace(player, start, end, original.id);
        if (placement.error) {
          return { ...state, buildMessage: placement.error, buildError: true };
        }
        const moved = {
          ...original,
          start,
          end,
          startMemberId: placement.startMemberId,
          endMemberId: placement.endMemberId,
          center: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
          length: Math.hypot(end.x - start.x, end.y - start.y),
          angle: Math.atan2(end.y - start.y, end.x - start.x),
        };
        const players = state.players.map((currentPlayer, index) => index === state.activePlayerIndex
          ? {
            ...currentPlayer,
            tower: currentPlayer.tower.map((member) => member.id === original.id ? moved : member),
          }
          : currentPlayer);
        return { ...state, players, buildMessage: "Brace anchor moved.", buildError: false };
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
        const tower = player.tower.filter((member) => (
          member.id !== removedId
          && !(member.type === "brace"
            && (member.startMemberId === removedId || member.endMemberId === removedId))
        ));
        const joints = player.joints.filter((joint) => !joint.memberIds.includes(removedId));
        const players = state.players.map((currentPlayer, index) => index === state.activePlayerIndex
          ? { ...currentPlayer, tower, joints }
          : currentPlayer);
        return {
          ...state,
          players,
          selectedMemberId: null,
          buildMessage: "Member removed.",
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
      case "FIRE_CANNON":
        if (state.screen !== "match" || state.phase !== "fire") {
          return state;
        }
        return { ...state, phase: "simulation", shotCount: (state.shotCount || 0) + 1 };
      case "FINISH_SIMULATION": {
        if (state.screen !== "match" || state.phase !== "simulation") {
          return state;
        }
        const shooterIndex = state.activePlayerIndex;
        const defenderIndex = 1 - shooterIndex;
        const players = state.players.map((player, index) => index === defenderIndex
          ? {
            ...player,
            tower: Array.isArray(action.tower) ? action.tower : player.tower,
            joints: Array.isArray(action.joints) ? action.joints : player.joints,
          }
          : player);
        if (action.defeated) {
          return {
            ...state,
            players,
            screen: "game-over",
            phase: null,
            pendingMemberStart: null,
            pendingBraceStart: null,
            outcome: { type: "winner", winnerIndex: shooterIndex },
          };
        }
        return {
          ...state,
          players,
          activePlayerIndex: defenderIndex,
          phase: "build",
          turn: state.turn + 1,
          shotCount: 0,
          editorTool: "beam",
          selectedMemberId: null,
          pendingMemberStart: null,
          pendingBraceStart: null,
          buildMessage: action.brokenJoints
            ? `${action.brokenJoints} structural connection${action.brokenJoints === 1 ? "" : "s"} failed.`
            : "",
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
    previewPlacement,
    reduceMatchState,
    starterJoints,
    starterTower,
  });
})(window);
