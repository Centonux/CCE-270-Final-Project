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
    };
    const action = actions[control.dataset.action];
    if (action) {
      dispatch({ type: action });
    }
  });

  render();
})(window);
