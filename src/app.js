(function (global) {
  const app = document.getElementById("app");
  const game = global.TowerSiege;
  let state = game.createInitialState();

  function render() {
    app.innerHTML = game.renderApp(state);
  }

  function dispatch(action) {
    state = game.reduceMatchState(state, action);
    render();
  }

  app.addEventListener("submit", (event) => {
    if (!event.target.matches("#start-form")) {
      return;
    }

    event.preventDefault();
    const formData = new FormData(event.target);
    dispatch({
      type: "START_MATCH",
      playerNames: [formData.get("playerOne"), formData.get("playerTwo")],
    });
  });

  app.addEventListener("click", (event) => {
    const buildArea = event.target.closest("[data-build-area='true']");
    if (buildArea) {
      const screenPoint = buildArea.createSVGPoint();
      screenPoint.x = event.clientX;
      screenPoint.y = event.clientY;
      const point = screenPoint.matrixTransform(buildArea.getScreenCTM().inverse());
      const gridSize = game.buildGridSize;
      dispatch({
        type: "PLACE_MEMBER",
        center: {
          x: Math.round(((point.x - 120) / 36) / gridSize) * gridSize,
          y: Math.round(((160 - point.y) / 36) / gridSize) * gridSize,
        },
      });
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
      "select-member-type": "SELECT_MEMBER_TYPE",
      "select-material": "SELECT_MATERIAL",
    };
    const action = actions[control.dataset.action];
    if (!action) {
      return;
    }
    if (action === "SELECT_MEMBER_TYPE") {
      dispatch({ type: action, memberType: control.dataset.memberType });
    } else if (action === "SELECT_MATERIAL") {
      dispatch({ type: action, material: control.dataset.material });
    } else {
      dispatch({ type: action });
    }
  });

  render();
})(window);
