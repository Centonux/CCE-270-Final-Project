(function (global) {
  const app = document.getElementById("app");
  const game = global.TowerSiege;
  const physics = global.MadBardsPhysics;
  const SCALE = 36;
  const PREVIEW_THICKNESS = 0.32;
  const ORIGIN_X = 360;
  const GROUND_Y = 730;
  let state = game.createInitialState();
  let simulation = null;
  let drag = null;

  function render() {
    app.innerHTML = game.renderApp(state);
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

  function pointerGridPoint(svg, event) {
    const matrix = svg.getScreenCTM();
    if (!matrix) {
      return null;
    }
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    const gridSize = game.buildGridSize;
    return {
      x: Math.round(((local.x - ORIGIN_X) / SCALE) / gridSize) * gridSize,
      y: Math.round(((GROUND_Y - local.y) / SCALE) / gridSize) * gridSize,
    };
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
      ghost.style.display = "";
      const center = {
        x: point.x - dragState.offset.x,
        y: point.y - dragState.offset.y,
      };
      const rect = ghost.querySelector(".build-ghost-member");
      rect.removeAttribute("transform");
      ghost.querySelectorAll(".build-ghost-endpoint, .build-ghost-length").forEach((item) => {
        item.style.display = "none";
      });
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
    rect.setAttribute(
      "transform",
      `translate(${ORIGIN_X + center.x * SCALE} ${GROUND_Y - center.y * SCALE}) rotate(${-angle * 180 / Math.PI})`,
    );

    const startMarker = ghost.querySelector(".build-ghost-start");
    const endMarker = ghost.querySelector(".build-ghost-end");
    const lengthLabel = ghost.querySelector(".build-ghost-length");
    startMarker.style.display = "";
    endMarker.style.display = state.pendingMemberStart ? "" : "none";
    startMarker.setAttribute("cx", ORIGIN_X + start.x * SCALE);
    startMarker.setAttribute("cy", GROUND_Y - start.y * SCALE);
    endMarker.setAttribute("cx", ORIGIN_X + point.x * SCALE);
    endMarker.setAttribute("cy", GROUND_Y - point.y * SCALE);
    lengthLabel.style.display = state.pendingMemberStart && length > 0 ? "" : "none";
    lengthLabel.setAttribute("x", ORIGIN_X + center.x * SCALE);
    lengthLabel.setAttribute("y", GROUND_Y - center.y * SCALE - 8);
    lengthLabel.textContent = `${length.toFixed(2)} ft`;
  }

  function updatePhysicsFrame(playerIndex, frame) {
    const svg = app.querySelector(`.tower-structure[data-player-index="${playerIndex}"]`);
    if (!svg) {
      return;
    }
    for (const member of frame.members) {
      const element = svg.querySelector(`[data-member-id="${member.id}"]`);
      if (element && element.matches(".structural-member")) {
        element.setAttribute(
          "transform",
          `translate(${ORIGIN_X + member.center.x * SCALE} ${GROUND_Y - member.center.y * SCALE}) rotate(${-member.angle * 180 / Math.PI})`,
        );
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
    const ball = svg.querySelector(".cannonball");
    if (ball) {
      if (frame.projectile) {
        ball.style.display = "";
        ball.setAttribute("cx", frame.projectile.x);
        ball.setAttribute("cy", frame.projectile.y);
      } else {
        ball.style.display = "none";
      }
    }
  }

  function startCannonShot() {
    if (state.screen !== "match" || state.phase !== "fire") {
      return;
    }
    const shooterIndex = state.activePlayerIndex;
    const defenderIndex = 1 - shooterIndex;
    const defender = state.players[defenderIndex];
    const angle = state.cannonAngle;
    const power = state.cannonPower;
    dispatch({ type: "FIRE_CANNON" });
    simulation = physics.createShot(
      defender,
      shooterIndex,
      angle,
      power,
      (frame) => updatePhysicsFrame(defenderIndex, frame),
      (result) => {
        simulation = null;
        dispatch({
          type: "FINISH_SIMULATION",
          tower: result.tower,
          joints: result.joints,
          defeated: result.defeated,
          brokenJoints: result.brokenJoints,
        });
      },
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
    }
  });

  app.addEventListener("pointerdown", (event) => {
    const svg = event.target.closest("[data-build-area='true']");
    if (!svg || state.editorTool !== "select") {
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
      memberId,
      offset: { x: point.x - member.center.x, y: point.y - member.center.y },
    };
  });

  document.addEventListener("pointermove", (event) => {
    const svg = app.querySelector("[data-build-area='true']");
    if (!svg || state.phase !== "build") {
      return;
    }
    const point = pointerGridPoint(svg, event);
    if (!point) {
      return;
    }
    if (drag) {
      setGhost(svg, point, null, drag);
      return;
    }
    const ghostPoint = constrainBrickEndpoint(point);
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
    const point = svg ? pointerGridPoint(svg, event) : null;
    if (!point) {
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
    drag = null;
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
    const buildArea = event.target.closest("[data-build-area='true']");
    if (buildArea) {
      const point = pointerGridPoint(buildArea, event);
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
      restart: "RESTART_MATCH",
      rematch: "REMATCH",
      "main-menu": "MAIN_MENU",
      "select-material": "SELECT_MATERIAL",
      "select-tool": "SELECT_TOOL",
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
    } else {
      dispatch({ type: action });
    }
  });

  render();
})(window);
