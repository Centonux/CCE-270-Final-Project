(function (global) {
  const app = document.getElementById("app");
  const game = global.TowerSiege;
  const physics = global.MadBardsPhysics;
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
      x: Math.round(((local.x - 120) / 36) / gridSize) * gridSize,
      y: Math.round(((160 - local.y) / 36) / gridSize) * gridSize,
    };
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
      if (member.type === "brace") {
        const start = dragState.endpoint === "start" ? point : member.start;
        const end = dragState.endpoint === "end" ? point : member.end;
        ghost.querySelector(".build-ghost-member").style.display = "none";
        const line = ghost.querySelector(".build-ghost-brace");
        line.style.display = "";
        line.setAttribute("x1", 120 + start.x * 36);
        line.setAttribute("y1", 160 - start.y * 36);
        line.setAttribute("x2", 120 + end.x * 36);
        line.setAttribute("y2", 160 - end.y * 36);
        return;
      }
      const center = {
        x: point.x - dragState.offset.x,
        y: point.y - dragState.offset.y,
      };
      const rect = ghost.querySelector(".build-ghost-member");
      ghost.querySelector(".build-ghost-brace").style.display = "none";
      rect.removeAttribute("transform");
      ghost.querySelectorAll(".build-ghost-endpoint, .build-ghost-length").forEach((item) => {
        item.style.display = "none";
      });
      rect.style.display = "";
      rect.setAttribute("x", -member.length * 18);
      rect.setAttribute("y", -member.thickness * 18);
      rect.setAttribute("width", member.length * 36);
      rect.setAttribute("height", member.thickness * 36);
      ghost.setAttribute("transform", `translate(${120 + center.x * 36} ${160 - center.y * 36}) rotate(${-member.angle * 180 / Math.PI})`);
      return;
    }

    const tool = state.editorTool;
    if (!tool || tool === "select") {
      return;
    }
    ghost.style.display = "";
    if (tool === "brace") {
      ghost.querySelector(".build-ghost-member").style.display = "none";
      const line = ghost.querySelector(".build-ghost-brace");
      line.style.display = "";
      const start = state.pendingBraceStart || point;
      line.setAttribute("x1", 120 + start.x * 36);
      line.setAttribute("y1", 160 - start.y * 36);
      line.setAttribute("x2", 120 + point.x * 36);
      line.setAttribute("y2", 160 - point.y * 36);
      ghost.querySelector(".build-ghost-anchor").style.display = state.pendingBraceStart ? "none" : "";
      ghost.setAttribute("transform", "");
      return;
    }

    ghost.setAttribute("transform", "");
    const rect = ghost.querySelector(".build-ghost-member");
    ghost.querySelector(".build-ghost-brace").style.display = "none";
    ghost.querySelector(".build-ghost-anchor").style.display = "none";
    const start = state.pendingMemberStart || point;
    const length = Math.hypot(point.x - start.x, point.y - start.y);
    const angle = Math.atan2(point.y - start.y, point.x - start.x);
    const center = { x: (start.x + point.x) / 2, y: (start.y + point.y) / 2 };
    rect.style.display = length > 0 ? "" : "none";
    rect.setAttribute("x", -length * 18);
    rect.setAttribute("y", -0.22 * 18);
    rect.setAttribute("width", length * 36);
    rect.setAttribute("height", 0.22 * 36);
    rect.setAttribute(
      "transform",
      `translate(${120 + center.x * 36} ${160 - center.y * 36}) rotate(${-angle * 180 / Math.PI})`,
    );

    const startMarker = ghost.querySelector(".build-ghost-start");
    const endMarker = ghost.querySelector(".build-ghost-end");
    const lengthLabel = ghost.querySelector(".build-ghost-length");
    startMarker.style.display = "";
    endMarker.style.display = state.pendingMemberStart ? "" : "none";
    startMarker.setAttribute("cx", 120 + start.x * 36);
    startMarker.setAttribute("cy", 160 - start.y * 36);
    endMarker.setAttribute("cx", 120 + point.x * 36);
    endMarker.setAttribute("cy", 160 - point.y * 36);
    lengthLabel.style.display = state.pendingMemberStart && length > 0 ? "" : "none";
    lengthLabel.setAttribute("x", 120 + center.x * 36);
    lengthLabel.setAttribute("y", 160 - center.y * 36 - 8);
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
          `translate(${120 + member.center.x * 36} ${160 - member.center.y * 36}) rotate(${-member.angle * 180 / Math.PI})`,
        );
      }
    }
    for (const brace of frame.braces) {
      const element = svg.querySelector(`[data-brace-id="${brace.id}"]`);
      if (element) {
        element.style.display = "";
        element.setAttribute("x1", 120 + brace.start.x * 36);
        element.setAttribute("y1", 160 - brace.start.y * 36);
        element.setAttribute("x2", 120 + brace.end.x * 36);
        element.setAttribute("y2", 160 - brace.end.y * 36);
      }
    }
    const activeBraceIds = new Set(frame.braces.map((brace) => brace.id));
    for (const brace of svg.querySelectorAll("[data-brace-id]")) {
      brace.style.display = activeBraceIds.has(brace.dataset.braceId) ? "" : "none";
    }
    const activeJointIds = new Set(frame.joints.map((joint) => joint.id));
    for (const joint of svg.querySelectorAll(".member-joint")) {
      joint.style.display = activeJointIds.has(joint.dataset.jointId) ? "" : "none";
    }
    for (const joint of frame.joints) {
      const element = svg.querySelector(`[data-joint-id="${joint.id}"]`);
      if (element) {
        element.setAttribute("cx", 120 + joint.point.x * 36);
        element.setAttribute("cy", 160 - joint.point.y * 36);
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
    if (target.dataset.braceHandle) {
      drag = { kind: "brace-endpoint", memberId, endpoint: target.dataset.braceHandle };
    } else if (member.type !== "brace") {
      drag = {
        kind: "member",
        memberId,
        offset: { x: point.x - member.center.x, y: point.y - member.center.y },
      };
    }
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
    const preview = game.previewPlacement(state, point);
    setGhost(svg, point, preview.valid);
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
    if (currentDrag.kind === "member") {
      dispatch({
        type: "MOVE_MEMBER",
        memberId: currentDrag.memberId,
        center: {
          x: point.x - currentDrag.offset.x,
          y: point.y - currentDrag.offset.y,
        },
      });
    } else {
      dispatch({
        type: "MOVE_BRACE_ENDPOINT",
        memberId: currentDrag.memberId,
        endpoint: currentDrag.endpoint,
        point,
      });
    }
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
      } else if (state.editorTool === "beam" || state.editorTool === "column") {
        dispatch({
          type: state.pendingMemberStart ? "PLACE_MEMBER" : "SET_MEMBER_START",
          [state.pendingMemberStart ? "end" : "point"]: point,
        });
      } else if (state.editorTool === "brace") {
        dispatch({
          type: state.pendingBraceStart ? "PLACE_BRACE" : "SET_BRACE_START",
          center: point,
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
      "select-member-type": "SELECT_MEMBER_TYPE",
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
    if (action === "SELECT_MEMBER_TYPE") {
      dispatch({ type: action, memberType: control.dataset.memberType });
    } else if (action === "SELECT_MATERIAL") {
      dispatch({ type: action, material: control.dataset.material });
    } else if (action === "SELECT_TOOL") {
      dispatch({ type: action, tool: control.dataset.tool });
    } else {
      dispatch({ type: action });
    }
  });

  render();
})(window);
