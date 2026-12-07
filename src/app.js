(function (global) {
  const app = document.getElementById("app");
  const game = global.TowerSiege;
  const physics = global.MadBardsPhysics;
  const cannonLayout = global.MadBardsCannonLayout;
  const troubadourLayout = global.MadBardsTroubadourLayout;
  const SCALE = 36;
  const PREVIEW_THICKNESS = 0.32;
  const ORIGIN_X = 360;
  const GROUND_Y = 730;
  const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
  let state = game.createInitialState();
  let simulation = null;
  let drag = null;
  let hotseatNoticeTimer = null;
  let scheduledHotseatNoticeId = 0;
  let hotseatNoticeStartedAt = 0;

  function render() {
    app.innerHTML = game.renderApp(state);
    if (state.hotseatNotice && state.hotseatNoticeId !== scheduledHotseatNoticeId) {
      scheduledHotseatNoticeId = state.hotseatNoticeId;
      hotseatNoticeStartedAt = Date.now();
      if (hotseatNoticeTimer) {
        clearTimeout(hotseatNoticeTimer);
      }
      hotseatNoticeTimer = setTimeout(() => {
        if (state.hotseatNoticeId === scheduledHotseatNoticeId) {
          dispatch({ type: "CLEAR_HOTSEAT_NOTICE", noticeId: scheduledHotseatNoticeId });
        }
      }, 5000);
    }
    const notice = app.querySelector("[data-hotseat-notice]");
    if (notice && hotseatNoticeStartedAt) {
      const elapsed = Math.min(Date.now() - hotseatNoticeStartedAt, 5000);
      notice.style.animationDelay = `-${elapsed}ms`;
    }
  }

  function updateShotPrice() {
    const cost = game.cannonShotCostForType(state.cannonPower, state.shotType);
    for (const element of app.querySelectorAll("[data-shot-cost]")) {
      element.textContent = cost.toLocaleString("en-US");
    }
    const shooter = state.players[state.activePlayerIndex];
    const canAfford = shooter.coins >= cost;
    const fireButton = app.querySelector("[data-action='fire-cannon']");
    if (fireButton) {
      fireButton.disabled = !canAfford;
    }
    const feedback = app.querySelector("[data-shot-feedback]");
    if (feedback) {
      feedback.textContent = canAfford
        ? `${state.shotCount ? `${state.shotCount} shot${state.shotCount === 1 ? "" : "s"} fired. ` : ""}Higher power costs more coins.`
        : `Not enough coins to fire. You need ${(cost - shooter.coins).toLocaleString("en-US")} coins more.`;
    }
  }

  function createSplinterElement(fragment) {
    const material = ["wood", "brick", "iron"].includes(fragment.material)
      ? fragment.material
      : "wood";
    const length = fragment.length * SCALE;
    const thickness = fragment.thickness * SCALE;
    const group = document.createElementNS(SVG_NAMESPACE, "g");
    group.setAttribute("class", `fracture-debris material-${material}`);
    group.setAttribute("data-debris-id", fragment.id);

    const shape = document.createElementNS(SVG_NAMESPACE, "path");
    shape.setAttribute("class", "fracture-debris-shape");
    shape.setAttribute(
      "d",
      `M ${-length / 2} ${-thickness / 2} L ${length * 0.28} ${-thickness / 2} L ${length / 2} 0 L ${length * 0.12} ${thickness / 2} L ${-length / 2} ${thickness / 2} Z`,
    );
    const grain = document.createElementNS(SVG_NAMESPACE, "path");
    grain.setAttribute("class", "fracture-debris-grain");
    grain.setAttribute("d", `M ${-length * 0.35} 0 L ${length * 0.18} 0`);
    group.append(shape, grain);
    return group;
  }

  function dispatch(action) {
    state = game.reduceMatchState(state, action);
    render();
  }

  function stopSimulation() {
    if (simulation) {
      simulation.stop();
      simulation = null;
    }
  }

  function pointerWorldPoint(svg, event) {
    const matrix = svg.getScreenCTM();
    if (!matrix) {
      return null;
    }
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    return {
      x: (local.x - ORIGIN_X) / SCALE,
      y: (GROUND_Y - local.y) / SCALE,
    };
  }

  function snapWorldPoint(worldPoint) {
    const gridSize = game.getBuildGridSize(state.buildGridMode);
    return {
      x: Math.round(worldPoint.x / gridSize) * gridSize,
      y: Math.round(worldPoint.y / gridSize) * gridSize,
    };
  }

  function pointerGridPoint(svg, event) {
    const worldPoint = pointerWorldPoint(svg, event);
    return worldPoint ? snapWorldPoint(worldPoint) : null;
  }

  function pointerBuildGridPoint(svg, event) {
    const point = pointerWorldPoint(svg, event);
    if (!point) {
      return null;
    }
    const bounds = game.buildAreaBounds;
    const tolerance = game.getBuildGridSize(state.buildGridMode);
    const bottomEdge = 0;
    const bottomTolerance = 1;
    if (
      point.x < bounds.left - tolerance
      || point.x > bounds.right + tolerance
      || point.y < bottomEdge - bottomTolerance
      || point.y > bounds.top + tolerance
    ) {
      return null;
    }
    return snapWorldPoint({
      x: Math.max(bounds.left, Math.min(bounds.right, point.x)),
      y: Math.max(bottomEdge, Math.min(bounds.top, point.y)),
    });
  }

  function setTroubadourPosition(svg, playerIndex, position, angle = 0) {
    const troubadour = svg.querySelector("[data-troubadour]");
    if (!troubadour) {
      return;
    }
    const pose = troubadourLayout.getPose(playerIndex, position, angle);
    troubadour.setAttribute(
      "transform",
      `translate(${pose.feet.x} ${pose.feet.y}) rotate(${-pose.angle * 180 / Math.PI}) scale(${pose.facing} 1)`,
    );
  }

  function constrainBrickEndpoint(point) {
    if (state.selectedMaterial !== "brick" || !state.pendingMemberStart) {
      return point;
    }
    return { x: state.pendingMemberStart.x, y: point.y };
  }

  function setGhost(svg, point, isValid, dragState = null) {
    const ghost = svg.querySelector("[data-build-ghost]");
    if (!ghost) {
      return;
    }
    ghost.classList.toggle("is-valid", Boolean(isValid));
    ghost.classList.toggle("is-invalid", isValid === false);
    ghost.style.display = "none";

    if (dragState) {
      const member = state.players[state.activePlayerIndex].tower.find(
        (item) => item.id === dragState.memberId,
      );
      if (!member) {
        return;
      }
      ghost.classList.remove("material-wood", "material-brick", "material-iron");
      ghost.classList.add(`material-${member.material}`);
      ghost.style.display = "";
      const center = {
        x: point.x - dragState.offset.x,
        y: point.y - dragState.offset.y,
      };
      const rect = ghost.querySelector(".build-ghost-member");
      rect.removeAttribute("transform");
      if (member.material === "brick") {
        rect.setAttribute("transform", "scale(1 1.75)");
      }
      ghost.querySelectorAll(".build-ghost-endpoint, .build-ghost-price").forEach((item) => {
        item.style.display = "none";
      });
      const cursor = ghost.querySelector("[data-build-ghost-cursor]");
      if (cursor) {
        cursor.style.display = "none";
      }
      rect.style.display = "";
      rect.setAttribute("x", -member.length * SCALE / 2);
      rect.setAttribute("y", -member.thickness * SCALE / 2);
      rect.setAttribute("width", member.length * SCALE);
      rect.setAttribute("height", member.thickness * SCALE);
      ghost.setAttribute("transform", `translate(${ORIGIN_X + center.x * SCALE} ${GROUND_Y - center.y * SCALE}) rotate(${-member.angle * 180 / Math.PI})`);
      return;
    }

    const tool = state.editorTool;
    if (!tool || tool === "select") {
      return;
    }
    ghost.classList.remove("material-wood", "material-brick", "material-iron");
    ghost.classList.add(`material-${state.selectedMaterial}`);
    ghost.style.display = "";
    ghost.setAttribute("transform", "");
    const rect = ghost.querySelector(".build-ghost-member");
    const start = state.pendingMemberStart || point;
    const length = Math.hypot(point.x - start.x, point.y - start.y);
    const angle = Math.atan2(point.y - start.y, point.x - start.x);
    const center = { x: (start.x + point.x) / 2, y: (start.y + point.y) / 2 };
    rect.style.display = length > 0 ? "" : "none";
    rect.setAttribute("x", -length * SCALE / 2);
    rect.setAttribute("y", -PREVIEW_THICKNESS * SCALE / 2);
    rect.setAttribute("width", length * SCALE);
    rect.setAttribute("height", PREVIEW_THICKNESS * SCALE);
    const materialScale = state.selectedMaterial === "brick" ? " scale(1 1.75)" : "";
    rect.setAttribute(
      "transform",
      `translate(${ORIGIN_X + center.x * SCALE} ${GROUND_Y - center.y * SCALE}) rotate(${-angle * 180 / Math.PI})${materialScale}`,
    );

    const startMarker = ghost.querySelector(".build-ghost-start");
    const endMarker = ghost.querySelector(".build-ghost-end");
    const cursor = ghost.querySelector("[data-build-ghost-cursor]");
    const priceLabel = ghost.querySelector(".build-ghost-price");
    startMarker.style.display = "";
    endMarker.style.display = state.pendingMemberStart ? "" : "none";
    startMarker.setAttribute("cx", ORIGIN_X + start.x * SCALE);
    startMarker.setAttribute("cy", GROUND_Y - start.y * SCALE);
    endMarker.setAttribute("cx", ORIGIN_X + point.x * SCALE);
    endMarker.setAttribute("cy", GROUND_Y - point.y * SCALE);
    if (cursor) {
      cursor.style.display = "";
      cursor.setAttribute("cx", ORIGIN_X + point.x * SCALE);
      cursor.setAttribute("cy", GROUND_Y - point.y * SCALE);
    }
    priceLabel.style.display = state.pendingMemberStart && length > 0 ? "" : "none";
    priceLabel.textContent = `${game.getMemberCost(state.selectedMaterial, length)} coins`;
    let labelX = ORIGIN_X + center.x * SCALE;
    let labelY = GROUND_Y - center.y * SCALE - 8;
    const screenMatrix = svg.getScreenCTM();
    if (!screenMatrix) {
      throw new Error("Cannot determine the build preview's display scale.");
    }
    const screenScale = Math.hypot(screenMatrix.a, screenMatrix.b);
    if (!Number.isFinite(screenScale) || screenScale <= 0) {
      throw new Error("The build preview's display scale must be positive.");
    }
    const labelWidth = priceLabel.getComputedTextLength() / screenScale;
    let textAnchor = "middle";
    if (labelX - labelWidth / 2 < 0) {
      labelX = 0;
      textAnchor = "start";
    } else if (labelX + labelWidth / 2 > 720) {
      labelX = 720;
      textAnchor = "end";
    }
    labelY = Math.max(labelY, 10 + 16 / screenScale);
    priceLabel.setAttribute("text-anchor", textAnchor);
    priceLabel.setAttribute("x", labelX);
    priceLabel.setAttribute("y", labelY);
    priceLabel.setAttribute(
      "transform",
      `translate(${labelX} ${labelY}) scale(${1 / screenScale}) translate(${-labelX} ${-labelY})`,
    );
  }

  function svgPointToClient(svg, point) {
    const matrix = svg.getScreenCTM();
    if (!matrix) {
      throw new Error("Cannot map the cannonball into the arena.");
    }
    const svgPoint = svg.createSVGPoint();
    svgPoint.x = point.x;
    svgPoint.y = point.y;
    return svgPoint.matrixTransform(matrix);
  }

  function updatePhysicsFrame(playerIndex, shooterIndex, frame) {
    const svg = app.querySelector(`.tower-structure[data-player-index="${playerIndex}"]`);
    if (!svg) {
      return;
    }
    const troubadour = svg.querySelector("[data-troubadour]");
    if (troubadour) {
      if (frame.troubadourPosition) {
        setTroubadourPosition(
          svg,
          playerIndex,
          frame.troubadourPosition,
          frame.troubadourAngle,
        );
      }
      const isDead = frame.troubadourKilled === true;
      troubadour.classList.toggle("is-dead", isDead);
      const status = isDead ? "fallen" : "alive";
      const name = troubadour.dataset.troubadourName;
      troubadour.setAttribute("aria-label", `${name}'s troubadour, ${status}`);
      const title = troubadour.querySelector("title");
      if (title) {
        title.textContent = `${name}'s troubadour, ${status}`;
      }
    }
    const healthMeter = svg.closest(".player-panel")
      ?.querySelector("[data-bard-health]");
    if (healthMeter && Number.isInteger(frame.troubadourHealth)) {
      const previousHealth = Number(healthMeter.getAttribute("aria-valuenow"));
      const health = Math.max(
        0,
        Math.min(game.troubadourMaxHealth, frame.troubadourHealth),
      );
      if (health < previousHealth && troubadour) {
        const artwork = troubadour.querySelector("image");
        if (
          artwork
          && !(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)
        ) {
          artwork.classList.remove("is-flinching");
          void artwork.getBoundingClientRect();
          artwork.classList.add("is-flinching");
        }
      }
      const fill = healthMeter.querySelector("[data-bard-health-fill]");
      const value = healthMeter.querySelector("[data-bard-health-value]");
      healthMeter.setAttribute("aria-valuenow", String(health));
      healthMeter.setAttribute(
        "aria-valuetext",
        `${health} of ${game.troubadourMaxHealth} HP${health === 0 ? ", fallen" : ""}`,
      );
      healthMeter.classList.toggle("is-critical", health > 0 && health <= 2);
      healthMeter.classList.toggle("is-dead", health === 0);
      if (fill) {
        fill.style.width = `${health / game.troubadourMaxHealth * 100}%`;
      }
      if (value) {
        value.textContent = `${health}/${game.troubadourMaxHealth} HP`;
      }
    }
    const activeMembers = new Map(frame.members.map((member) => [member.id, member]));
    for (const element of svg.querySelectorAll(".structural-member")) {
      const member = activeMembers.get(element.dataset.memberId);
      if (!member) {
        element.style.display = "none";
        continue;
      }
      element.style.display = "";
      element.classList.toggle("is-damaged", member.damage >= 0.25);
      element.classList.toggle("is-fracturing", member.damage >= 0.65);
      element.setAttribute(
        "transform",
        `translate(${ORIGIN_X + member.center.x * SCALE} ${GROUND_Y - member.center.y * SCALE}) rotate(${-member.angle * 180 / Math.PI})`,
      );
    }
    const debrisLayer = svg.querySelector("[data-active-debris-layer]");
    if (debrisLayer) {
      const currentDebris = new Map(
        [...debrisLayer.children].map((element) => [element.dataset.debrisId, element]),
      );
      const activeDebrisIds = new Set();
      for (const fragment of frame.debris || []) {
        let element = currentDebris.get(fragment.id);
        if (!element) {
          element = createSplinterElement(fragment);
          debrisLayer.appendChild(element);
        }
        activeDebrisIds.add(fragment.id);
        element.setAttribute(
          "transform",
          `translate(${ORIGIN_X + fragment.center.x * SCALE} ${GROUND_Y - fragment.center.y * SCALE}) rotate(${-fragment.angle * 180 / Math.PI})`,
        );
      }
      for (const [id, element] of currentDebris) {
        if (!activeDebrisIds.has(id)) {
          element.remove();
        }
      }
    }
    const activeJointIds = new Set(frame.joints.map((joint) => joint.id));
    for (const joint of svg.querySelectorAll(".member-joint")) {
      joint.style.display = activeJointIds.has(joint.dataset.jointId) ? "" : "none";
    }
    for (const joint of frame.joints) {
      const element = svg.querySelector(`[data-joint-id="${joint.id}"]`);
      if (element) {
        element.setAttribute("cx", ORIGIN_X + joint.point.x * SCALE);
        element.setAttribute("cy", GROUND_Y - joint.point.y * SCALE);
      }
    }
    const overlay = app.querySelector(".arena-projectile-overlay");
    const ball = overlay && overlay.querySelector(".cannonball");
    if (!ball) {
      return;
    }
    if (!frame.projectile) {
      ball.style.display = "none";
      return;
    }

    const arena = app.querySelector(".arena");
    const shooterSvg = app.querySelector(
      `.tower-structure[data-player-index="${shooterIndex}"]`,
    );
    if (!arena || !shooterSvg) {
      throw new Error("Cannot find both arenas to render the cannonball flight.");
    }
    const projectileScreen = svgPointToClient(shooterSvg, frame.projectile);
    const arenaBounds = arena.getBoundingClientRect();
    const transform = shooterSvg.getScreenCTM();
    if (!transform) {
      throw new Error("Cannot size the cannonball in the target arena.");
    }
    overlay.setAttribute("viewBox", `0 0 ${arenaBounds.width} ${arenaBounds.height}`);
    ball.setAttribute("cx", projectileScreen.x - arenaBounds.left);
    ball.setAttribute("cy", projectileScreen.y - arenaBounds.top);
    ball.setAttribute(
      "r",
      Math.max(4.5, Math.hypot(transform.a, transform.b) * cannonLayout.projectileRadius * 1.5),
    );
    ball.style.display = "";
  }

  function startCannonShot() {
    if (state.screen !== "match" || state.phase !== "fire") {
      return;
    }
    const shooterIndex = state.activePlayerIndex;
    const defenderIndex = 1 - shooterIndex;
    const shooter = state.players[shooterIndex];
    const defender = state.players[defenderIndex];
    const angle = state.cannonAngle;
    const power = state.cannonPower;
    if (!shooter || shooter.coins < game.cannonShotCostForType(power, state.shotType)) {
      return;
    }
    dispatch({ type: "FIRE_CANNON" });
    const shooterSvg = app.querySelector(
      `.tower-structure[data-player-index="${shooterIndex}"]`,
    );
    const defenderSvg = app.querySelector(
      `.tower-structure[data-player-index="${defenderIndex}"]`,
    );
    if (!shooterSvg || !defenderSvg) {
      throw new Error("Cannot find both arenas to simulate the cannonball flight.");
    }
    const shooterTransform = shooterSvg.getScreenCTM();
    if (!shooterTransform) {
      throw new Error("Cannot measure the active player's arena.");
    }
    const scaleX = Math.hypot(shooterTransform.a, shooterTransform.b);
    const scaleY = Math.hypot(shooterTransform.c, shooterTransform.d);
    if (scaleX <= 0 || scaleY <= 0) {
      throw new Error("The active player's arena has an invalid scale.");
    }
    const shooterOrigin = svgPointToClient(shooterSvg, { x: 0, y: 0 });
    const defenderOrigin = svgPointToClient(defenderSvg, { x: 0, y: 0 });
    const targetOffset = {
      x: (defenderOrigin.x - shooterOrigin.x) / scaleX,
      y: (defenderOrigin.y - shooterOrigin.y) / scaleY,
    };
    simulation = physics.createShot(
      defender,
      shooterIndex,
      angle,
      power,
      game.cannonShotMassMultiplierForType(state.shotType),
      (frame) => updatePhysicsFrame(defenderIndex, shooterIndex, frame),
      (result) => {
        simulation = null;
        dispatch({
          type: "FINISH_SIMULATION",
          tower: result.tower,
          joints: result.joints,
          debris: result.debris,
          towerCollapsed: result.towerCollapsed,
          troubadourPosition: result.troubadourPosition,
          troubadourAngle: result.troubadourAngle,
          troubadourHealth: result.troubadourHealth,
          troubadourKilled: result.troubadourKilled,
          killedPlayerIndices: result.killedPlayerIndices,
          brokenJoints: result.brokenJoints,
          fracturedMembers: result.fracturedMembers,
        });
      },
      targetOffset,
    );
  }

  app.addEventListener("submit", (event) => {
    if (!event.target.matches("#start-form")) {
      return;
    }
    event.preventDefault();
    stopSimulation();
    const formData = new FormData(event.target);
    dispatch({
      type: "START_MATCH",
      playerNames: [formData.get("playerOne"), formData.get("playerTwo")],
    });
  });

  app.addEventListener("input", (event) => {
    const control = event.target.closest("[data-action='set-cannon']");
    if (!control) {
      return;
    }
    const value = Number(control.value);
    state = game.reduceMatchState(state, {
      type: "SET_CANNON_CONTROL",
      control: control.dataset.control,
      value,
    });
    const output = control.previousElementSibling.querySelector("output");
    if (output) {
      output.textContent = control.dataset.control === "angle" ? `${value}°` : `${value}%`;
    }
    if (control.dataset.control === "angle") {
      const cannon = app.querySelector(
        `.medieval-cannon[data-cannon-owner="${state.activePlayerIndex}"] .cannon-barrel-aim`,
      );
      if (cannon) {
        cannon.setAttribute("transform", `rotate(${-value})`);
      }
    } else {
      updateShotPrice();
    }
  });

  app.addEventListener("pointerdown", (event) => {
    const svg = event.target.closest("[data-build-area='true']");
    if (!svg) {
      return;
    }
    const playerIndex = Number(svg.dataset.playerIndex);
    const troubadour = event.target.closest("[data-troubadour-movable='true']");
    if (
      troubadour
      && state.phase === "build"
      && playerIndex === state.activePlayerIndex
    ) {
      const point = pointerWorldPoint(svg, event);
      const player = state.players[playerIndex];
      if (!point || !player || !player.troubadourPosition) {
        return;
      }
      event.preventDefault();
      drag = {
        type: "troubadour",
        playerIndex,
        offset: {
          x: point.x - player.troubadourPosition.x,
          y: point.y - player.troubadourPosition.y,
        },
      };
      svg.setPointerCapture(event.pointerId);
      return;
    }
    if (state.editorTool !== "select") {
      return;
    }
    const target = event.target.closest("[data-member-id]");
    if (!target) {
      return;
    }
    const point = pointerGridPoint(svg, event);
    if (!point) {
      return;
    }
    const memberId = target.dataset.memberId;
    const member = state.players[state.activePlayerIndex].tower.find((item) => item.id === memberId);
    if (!member) {
      return;
    }
    event.preventDefault();
    dispatch({ type: "SELECT_MEMBER", memberId });
    drag = {
      type: "member",
      memberId,
      offset: { x: point.x - member.center.x, y: point.y - member.center.y },
    };
  });

  document.addEventListener("pointermove", (event) => {
    const svg = app.querySelector("[data-build-area='true']");
    if (!svg || state.phase !== "build") {
      return;
    }
    if (drag && drag.type === "troubadour") {
      const worldPoint = pointerWorldPoint(svg, event);
      const player = state.players[drag.playerIndex];
      const position = worldPoint && troubadourLayout.constrainPosition({
        x: worldPoint.x - drag.offset.x,
        y: worldPoint.y - drag.offset.y,
      }, player.troubadourAngle);
      if (position) {
        setTroubadourPosition(svg, drag.playerIndex, position, player.troubadourAngle);
      }
      return;
    }
    if (drag) {
      const point = pointerGridPoint(svg, event);
      if (point) {
        setGhost(svg, point, null, drag);
      } else {
        const ghost = svg.querySelector("[data-build-ghost]");
        if (ghost) {
          ghost.style.display = "none";
        }
      }
      return;
    }
    const point = pointerBuildGridPoint(svg, event);
    if (!point) {
      const ghost = svg.querySelector("[data-build-ghost]");
      if (ghost) {
        ghost.style.display = "none";
      }
      return;
    }
    const ghostPoint = constrainBrickEndpoint(point);
    if (!game.pointInsideBuildArea(ghostPoint)) {
      const ghost = svg.querySelector("[data-build-ghost]");
      if (ghost) {
        ghost.style.display = "none";
      }
      return;
    }
    const preview = game.previewPlacement(state, ghostPoint);
    setGhost(svg, ghostPoint, preview.valid);
  });

  document.addEventListener("pointerup", (event) => {
    if (!drag) {
      return;
    }
    const currentDrag = drag;
    drag = null;
    const svg = app.querySelector("[data-build-area='true']");
    const point = svg
      ? currentDrag.type === "troubadour"
        ? pointerWorldPoint(svg, event)
        : pointerGridPoint(svg, event)
      : null;
    if (!point) {
      if (currentDrag.type === "troubadour") {
        render();
      }
      return;
    }
    if (currentDrag.type === "troubadour") {
      const position = troubadourLayout.constrainPosition({
        x: point.x - currentDrag.offset.x,
        y: point.y - currentDrag.offset.y,
      }, state.players[currentDrag.playerIndex].troubadourAngle);
      dispatch({ type: "MOVE_TROUBADOUR", position });
      return;
    }
    dispatch({
      type: "MOVE_MEMBER",
      memberId: currentDrag.memberId,
      center: {
        x: point.x - currentDrag.offset.x,
        y: point.y - currentDrag.offset.y,
      },
    });
  });

  document.addEventListener("pointercancel", () => {
    const canceledDrag = drag;
    drag = null;
    if (canceledDrag && canceledDrag.type === "troubadour") {
      render();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (state.screen !== "match" || state.phase !== "build") {
      return;
    }
    if (event.key === "Escape") {
      drag = null;
      dispatch({ type: "CANCEL_EDITOR" });
      return;
    }
    if (
      (event.key === "Delete" || event.key === "Backspace")
      && !event.target.matches("input, textarea, select")
      && state.selectedMemberId
    ) {
      event.preventDefault();
      dispatch({ type: "DELETE_SELECTED_MEMBER" });
    }
  });

  app.addEventListener("click", (event) => {
    if (event.target.closest("[data-troubadour]")) {
      return;
    }
    let buildArea = event.target.closest("[data-build-area='true']");
    if (!buildArea && state.phase === "build" && state.editorTool === "member") {
      const activeArea = app.querySelector(
        `.tower-structure.is-buildable[data-player-index="${state.activePlayerIndex}"]`,
      );
      const panel = event.target.closest(".player-panel");
      const outsideBuildControls = event.target.closest(
        ".player-panel-top, .tower-caption, .build-area-label, button, input, select, textarea, [data-action]",
      );
      if (
        activeArea
        && panel
        && panel.contains(activeArea)
        && !outsideBuildControls
      ) {
        const nearEdgePoint = pointerBuildGridPoint(activeArea, event);
        if (nearEdgePoint) {
          buildArea = activeArea;
        }
      }
    }
    if (buildArea) {
      const point = pointerBuildGridPoint(buildArea, event);
      if (!point) {
        return;
      }
      if (state.editorTool === "select") {
        const target = event.target.closest("[data-member-id]");
        dispatch({ type: "SELECT_MEMBER", memberId: target ? target.dataset.memberId : null });
      } else if (state.editorTool === "member") {
        const hasPendingStart = Boolean(state.pendingMemberStart);
        dispatch({
          type: hasPendingStart ? "PLACE_MEMBER" : "SET_MEMBER_START",
          [hasPendingStart ? "end" : "point"]: hasPendingStart
            ? constrainBrickEndpoint(point)
            : point,
        });
      }
      return;
    }

    const control = event.target.closest("[data-action]");
    if (!control) {
      return;
    }
    event.preventDefault();
    const actions = {
      "done-building": "DONE_BUILDING",
      "end-fire-phase": "END_FIRE_PHASE",
      restart: "RESTART_MATCH",
      rematch: "REMATCH",
      "main-menu": "MAIN_MENU",
      "select-material": "SELECT_MATERIAL",
      "select-tool": "SELECT_TOOL",
      "select-grid-mode": "SET_BUILD_GRID_MODE",
      "select-shot-type": "SET_SHOT_TYPE",
    };
    if (control.dataset.action === "fire-cannon") {
      stopSimulation();
      startCannonShot();
      return;
    }
    const action = actions[control.dataset.action];
    if (!action) {
      return;
    }
    if (action === "RESTART_MATCH" || action === "REMATCH" || action === "MAIN_MENU") {
      stopSimulation();
    }
    if (action === "SELECT_MATERIAL") {
      dispatch({ type: action, material: control.dataset.material });
    } else if (action === "SELECT_TOOL") {
      dispatch({ type: action, tool: control.dataset.tool });
    } else if (action === "SET_BUILD_GRID_MODE") {
      dispatch({ type: action, mode: control.dataset.mode });
    } else if (action === "SET_SHOT_TYPE") {
      dispatch({ type: action, shotType: control.dataset.shotType });
    } else {
      dispatch({ type: action });
    }
  });

  render();
})(window);
