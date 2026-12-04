(function (global) {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderBuildGrid() {
    const verticalLines = Array.from({ length: 13 }, (_, index) => {
      const x = 12 + index * 18;
      return `<line class="build-grid-line" x1="${x}" y1="16" x2="${x}" y2="160"></line>`;
    }).join("");
    const horizontalLines = Array.from({ length: 9 }, (_, index) => {
      const y = 16 + index * 18;
      return `<line class="build-grid-line" x1="12" y1="${y}" x2="228" y2="${y}"></line>`;
    }).join("");
    return `
      <g class="build-grid" aria-hidden="true">
        <rect class="build-grid-background" x="12" y="16" width="216" height="144" rx="3"></rect>
        ${verticalLines}${horizontalLines}
      </g>
    `;
  }

  function renderBuildGhost(buildState) {
    if (!buildState || !buildState.editorTool || buildState.editorTool === "select") {
      return "";
    }
    return `
      <g class="build-ghost" data-build-ghost aria-hidden="true">
        <rect class="build-ghost-member" x="-36" y="-4" width="72" height="8" rx="3"></rect>
        <line class="build-ghost-brace" x1="0" y1="0" x2="0" y2="0"></line>
        <circle class="build-ghost-anchor" cx="0" cy="0" r="3"></circle>
        <circle class="build-ghost-endpoint build-ghost-start" cx="0" cy="0" r="3"></circle>
        <circle class="build-ghost-endpoint build-ghost-end" cx="0" cy="0" r="3"></circle>
        <text class="build-ghost-length" x="0" y="0" text-anchor="middle"></text>
      </g>
    `;
  }

  function renderTower(tower, joints, playerName, playerIndex, buildState = null) {
    const scale = 36;
    const groundY = 160;
    const buildable = Boolean(buildState);
    const grid = buildable ? renderBuildGrid() : "";
    const members = tower
      .map((member) => {
        const selected = buildable && buildState.editorTool === "select"
          && buildState.selectedMemberId === member.id;
        if (member.type === "brace") {
          return `
            <line class="structural-brace material-${member.material}${selected ? " is-selected" : ""}"
              data-member-id="${escapeHtml(member.id)}"
              data-member-type="brace"
              data-brace-id="${escapeHtml(member.id)}"
              x1="${120 + member.start.x * scale}" y1="${groundY - member.start.y * scale}"
              x2="${120 + member.end.x * scale}" y2="${groundY - member.end.y * scale}"></line>
          `;
        }
        const type = member.type === "column" ? "column" : "beam";
        const x = 120 + member.center.x * scale;
        const y = groundY - member.center.y * scale;
        const length = member.length * scale;
        const thickness = member.thickness * scale;
        const rotation = -member.angle * 180 / Math.PI;
        const material = ["wood", "brick", "steel"].includes(member.material)
          ? member.material
          : "wood";
        return `
          <g class="structural-member member-${type} material-${material}${selected ? " is-selected" : ""}"
            data-member-id="${escapeHtml(member.id)}"
            data-member-type="${type}"
            data-collision-shape="rectangle"
            transform="translate(${x} ${y}) rotate(${rotation})">
            <title>${material} ${type}</title>
            <rect x="${-length / 2}" y="${-thickness / 2}" width="${length}" height="${thickness}" rx="3"></rect>
            <path class="member-grain" d="M ${-length / 2 + 5} 0 H ${length / 2 - 5}"></path>
          </g>
        `;
      })
      .join("");
    const braceHandles = buildable && buildState.editorTool === "select"
      ? tower
        .filter((member) => member.type === "brace" && member.id === buildState.selectedMemberId)
        .map((brace) => `
          <circle class="brace-edit-handle" data-member-id="${escapeHtml(brace.id)}" data-brace-handle="start"
            cx="${120 + brace.start.x * scale}" cy="${groundY - brace.start.y * scale}" r="5"></circle>
          <circle class="brace-edit-handle" data-member-id="${escapeHtml(brace.id)}" data-brace-handle="end"
            cx="${120 + brace.end.x * scale}" cy="${groundY - brace.end.y * scale}" r="5"></circle>
        `)
        .join("")
      : "";
    const connectionPoints = joints
      .map((joint) => `
        <circle class="member-joint" data-joint-id="${escapeHtml(joint.id)}"
          data-joint-type="${joint.type}"
          cx="${120 + joint.point.x * scale}"
          cy="${groundY - joint.point.y * scale}"
          r="3.2"></circle>
      `)
      .join("");
    const columns = tower.filter((member) => member.type === "column").length;
    const beams = tower.filter((member) => member.type === "beam").length;

    return `
      <div class="tower-scene">
        <svg class="tower-structure${buildable ? " is-buildable" : ""}" viewBox="0 0 240 180"
          ${buildable ? `data-build-area="true" data-editor-tool="${buildState.editorTool || ""}"` : ""}
          data-player-index="${playerIndex}"
          role="img"
          aria-label="${escapeHtml(playerName)}'s tower with ${columns} columns and ${beams} beams${buildable ? ". Use the build tools to place or edit members." : ""}">
          <title>${escapeHtml(playerName)}'s tower</title>
          ${grid}
          ${renderBuildGhost(buildState)}
          <line class="tower-ground" x1="12" y1="${groundY + 1}" x2="228" y2="${groundY + 1}"></line>
          ${members}${connectionPoints}${braceHandles}
          <circle class="cannonball" data-projectile-player="${playerIndex}" cx="0" cy="0" r="6" style="display:none"></circle>
        </svg>
      </div>
    `;
  }

  function renderBardsTitleArt(compact = false) {
    return `
      <div class="bards-title-art${compact ? " compact-title-art" : ""}" role="img" aria-label="Two angry cartoon troubadours face one another">
        <img class="bard-cartoon bard-purple" src="assets/troubadour-cartoon-purple.png" alt="">
        <img class="bard-cartoon bard-green" src="assets/troubadour-cartoon-green.png" alt="">
      </div>
    `;
  }

  function renderGameTitleLockup() {
    return `
      <div class="game-title-lockup">
        ${renderBardsTitleArt(true)}
        <span class="game-title">Angry Bards</span>
      </div>
    `;
  }

  function renderMenu() {
    return `
      <main class="menu-screen">
        <div class="menu-copy">
          <p class="eyebrow menu-eyebrow">A TWO-PLAYER TOWER SMASHER</p>
          <div class="menu-hero">
            <div class="menu-title-stack">
              ${renderBardsTitleArt()}
              <svg class="menu-scrollwork" viewBox="0 0 360 44" aria-hidden="true" focusable="false">
                <g class="scrollwork-half">
                  <path class="scrollwork-line" d="M7 25 H54 C72 25 73 9 91 9 C106 9 109 23 98 28 C87 33 81 20 90 17 C98 15 102 21 97 24"></path>
                  <path class="scrollwork-leaf" d="M55 25 C42 10 31 12 29 18 C35 26 47 28 55 25Z"></path>
                  <path class="scrollwork-leaf" d="M76 22 C68 13 68 6 76 3 C83 9 84 16 76 22Z"></path>
                </g>
                <g transform="translate(360 0) scale(-1 1)">
                  <path class="scrollwork-line" d="M7 25 H54 C72 25 73 9 91 9 C106 9 109 23 98 28 C87 33 81 20 90 17 C98 15 102 21 97 24"></path>
                  <path class="scrollwork-leaf" d="M55 25 C42 10 31 12 29 18 C35 26 47 28 55 25Z"></path>
                  <path class="scrollwork-leaf" d="M76 22 C68 13 68 6 76 3 C83 9 84 16 76 22Z"></path>
                </g>
                <path class="scrollwork-line" d="M100 25 H168 M192 25 H260"></path>
                <path class="scrollwork-center" d="M180 16 L188 24 L180 32 L172 24Z"></path>
                <circle class="scrollwork-dot" cx="164" cy="25" r="2"></circle>
                <circle class="scrollwork-dot" cx="196" cy="25" r="2"></circle>
              </svg>
              <h1>Angry<br>Bards</h1>
            </div>
            <figure class="menu-historical-art">
              <img src="assets/troubadour-public-domain.png" alt="Historical illustration of a troubadour holding a mandolin">
            </figure>
          </div>
          <div class="menu-notes">
            <span><b>01</b> Build your tower</span>
            <span><b>02</b> Take turns</span>
            <span><b>03</b> Stand your ground</span>
          </div>
        </div>
        <section class="setup-card" aria-labelledby="setup-title">
          <div class="card-heading">
            <span class="card-index">MATCH SETUP / 01</span>
            <span class="status-dot">LOCAL PLAY</span>
          </div>
          <h2 id="setup-title">Choose your builders</h2>
          <p class="card-copy">Share one screen. No accounts, downloads, or connection needed.</p>
          <form id="start-form">
            <label for="player-one">Player one <span>OPTIONAL</span></label>
            <input id="player-one" name="playerOne" type="text" maxlength="24" autocomplete="off" placeholder="Player 1">
            <label for="player-two">Player two <span>OPTIONAL</span></label>
            <input id="player-two" name="playerTwo" type="text" maxlength="24" autocomplete="off" placeholder="Player 2">
            <button class="button button-primary button-wide" type="submit">
              <span>Start a match</span><span class="button-arrow" aria-hidden="true">→</span>
            </button>
          </form>
          <p class="offline-note"><span aria-hidden="true">●</span> Ready to play offline</p>
        </section>
        <div class="menu-landscape" aria-hidden="true">
          <span class="landscape-sun"></span><span class="landscape-hill hill-back"></span><span class="landscape-hill hill-front"></span>
        </div>
      </main>
    `;
  }

  function renderPlayer(player, index, state) {
    const active = index === state.activePlayerIndex;
    const buildState = active && state.phase === "build"
      ? {
        editorTool: state.editorTool,
        selectedMemberId: state.selectedMemberId,
        pendingMemberStart: state.pendingMemberStart,
        pendingBraceStart: state.pendingBraceStart,
      }
      : null;
    const columns = player.tower.filter((member) => member.type === "column").length;
    const beams = player.tower.filter((member) => member.type === "beam").length;
    const braces = player.tower.filter((member) => member.type === "brace").length;
    return `
      <article class="player-panel${active ? " is-active" : ""}">
        <div class="player-panel-top">
          <span class="player-number">PLAYER 0${index + 1}</span>
          ${active ? '<span class="active-pill"><i></i> UP NOW</span>' : '<span class="waiting-label">ON DECK</span>'}
        </div>
        <h2>${escapeHtml(player.name)}</h2>
        <div class="tower-wrap">
          ${renderTower(player.tower, player.joints, player.name, index, buildState)}
          <span class="tower-caption">${columns} COLUMNS <span>·</span> ${beams} BEAMS <span>·</span> ${braces} BRACES</span>
        </div>
        <div class="build-area-label"><span></span> BUILD AREA <span></span></div>
      </article>
    `;
  }

  function renderPhasePanel(state) {
    if (state.phase === "build") {
      const memberTypeButton = (memberType, label) => `
        <button class="build-choice${state.editorTool === memberType ? " is-selected" : ""}"
          type="button" data-action="select-member-type" data-member-type="${memberType}"
          aria-pressed="${state.editorTool === memberType}">${label}</button>
      `;
      const toolButton = (tool, label) => `
        <button class="build-choice${state.editorTool === tool ? " is-selected" : ""}"
          type="button" data-action="select-tool" data-tool="${tool}"
          aria-pressed="${state.editorTool === tool}">${label}</button>
      `;
      const materialButton = (material) => `
        <button class="build-choice${state.selectedMaterial === material ? " is-selected" : ""}"
          type="button" data-action="select-material" data-material="${material}"
          aria-pressed="${state.selectedMaterial === material}">${material[0].toUpperCase()}${material.slice(1)}</button>
      `;
      const instruction = state.editorTool === "select"
        ? "Drag a member to move it. Select a brace endpoint to reshape it; Delete removes the selected member. Press Escape to leave Select."
        : state.editorTool === "brace"
          ? state.pendingBraceStart
            ? "Choose a second snapped anchor on a different beam or column to finish the brace. Press Escape to cancel."
            : "Choose two snapped anchors on different beams or columns to place a massless brace."
          : state.editorTool === "beam" || state.editorTool === "column"
            ? state.pendingMemberStart
              ? "Choose a snapped endpoint to set the member length and angle. Members must be at least 0.5 ft long. Press Escape to cancel."
              : "Choose a snapped start point, then an endpoint to set the member length and angle. Press Escape to cancel."
          : state.editorTool
            ? "Move the pointer for a snapped preview. Press Escape to cancel the active tool."
            : "Choose a building tool to preview and place members.";
      return `
        <section class="phase-panel" aria-labelledby="phase-title">
          <div class="phase-kicker"><span class="phase-marker"></span> TURN ${state.turn} <span class="phase-divider">/</span> PHASE 01</div>
          <h2 id="phase-title">Build phase</h2>
          <div class="build-controls">
            <fieldset class="build-choice-group">
              <legend>Tool</legend>
              <div class="build-choice-list">
                ${toolButton("select", "Select")}
                ${memberTypeButton("beam", "Beam")}
                ${memberTypeButton("column", "Column")}
                ${memberTypeButton("brace", "Brace")}
              </div>
            </fieldset>
            <fieldset class="build-choice-group">
              <legend>Material</legend>
              <div class="build-choice-list">
                ${materialButton("wood")}
                ${materialButton("brick")}
                ${materialButton("steel")}
              </div>
            </fieldset>
          </div>
          <p class="build-instruction">${instruction} Materials are free in this preview; budget rules arrive next.</p>
          ${state.buildMessage
            ? `<p class="build-feedback${state.buildError ? " is-error" : ""}" role="status">${escapeHtml(state.buildMessage)}</p>`
            : ""}
          <button class="button button-primary" type="button" data-action="done-building">
            <span>Done building</span><span class="button-arrow" aria-hidden="true">→</span>
          </button>
        </section>
      `;
    }

    if (state.phase === "simulation") {
      return `
        <section class="phase-panel" aria-labelledby="phase-title">
          <div class="phase-kicker"><span class="phase-marker phase-marker-fire"></span> TURN ${state.turn} <span class="phase-divider">/</span> SHOT ${state.shotCount}</div>
          <h2 id="phase-title">Shot in flight</h2>
          <p>The cannonball is in flight. Tower physics will settle before the next player builds.</p>
        </section>
      `;
    }

    return `
      <section class="phase-panel" aria-labelledby="phase-title">
        <div class="phase-kicker"><span class="phase-marker phase-marker-fire"></span> TURN ${state.turn} <span class="phase-divider">/</span> PHASE 02</div>
        <h2 id="phase-title">Fire phase</h2>
        <div class="cannon-controls">
          <label for="cannon-angle">Angle <output>${state.cannonAngle}°</output></label>
          <input id="cannon-angle" type="range" min="20" max="70" step="1"
            value="${state.cannonAngle}" data-action="set-cannon" data-control="angle">
          <label for="cannon-power">Power <output>${state.cannonPower}%</output></label>
          <input id="cannon-power" type="range" min="0" max="100" step="1"
            value="${state.cannonPower}" data-action="set-cannon" data-control="power">
        </div>
        <button class="button button-primary" type="button" data-action="fire-cannon">
          <span>Fire</span><span class="button-arrow" aria-hidden="true">→</span>
        </button>
      </section>
    `;
  }

  function renderMatch(state) {
    const activePlayer = state.players[state.activePlayerIndex];
    return `
      <main class="match-screen">
        <header class="game-header">
          ${renderGameTitleLockup()}
          <div class="match-heading"><span class="yard-label">THE YARD</span><span class="turn-label">TURN ${state.turn}</span></div>
          <nav class="game-actions" aria-label="Match actions">
            <button class="button button-quiet" type="button" data-action="restart">Restart</button>
            <button class="button button-quiet" type="button" data-action="main-menu">Main menu</button>
          </nav>
        </header>
        <div class="match-status">
          <span class="status-player"><i></i> ${escapeHtml(activePlayer.name)}'s turn</span>
          <span class="status-phase">${state.phase === "build" ? "BUILD PHASE" : state.phase === "simulation" ? "SHOT IN FLIGHT" : "FIRE PHASE"}</span>
        </div>
        <section class="arena" aria-label="Two player arena">
          ${renderPlayer(state.players[0], 0, state)}
          <div class="arena-center" aria-hidden="true">
            <span class="center-rule"></span>
            <span class="versus">VS</span>
            <span class="center-rule"></span>
          </div>
          ${renderPlayer(state.players[1], 1, state)}
        </section>
        <div class="phase-layout">
          ${renderPhasePanel(state)}
          <aside class="match-note">
            <span class="note-icon" aria-hidden="true">i</span>
            <p>Both builders start with identical wood frames. Braces act as light pinned supports; the cannonball and tower move under standard gravity.</p>
          </aside>
        </div>
      </main>
    `;
  }

  function renderGameOver(state) {
    const isDraw = state.outcome && state.outcome.type === "draw";
    const winner = isDraw ? null : state.players[state.outcome.winnerIndex];
    return `
      <main class="game-over-screen">
        <header class="game-header">
          ${renderGameTitleLockup()}
          <button class="button button-quiet" type="button" data-action="main-menu">Main menu</button>
        </header>
        <section class="result-card">
          <p class="eyebrow">MATCH COMPLETE</p>
          <h1>${isDraw ? "A draw." : `${escapeHtml(winner.name)}<br>stands tall.`}</h1>
          <p class="result-copy">${isDraw ? "Both towers fell together." : "The last tower standing wins the yard."}</p>
          <div class="result-towers">
            ${state.players.map((player, index) => `
              <div class="result-tower">
                ${renderTower(player.tower, player.joints, player.name, index)}
                <span>${escapeHtml(player.name)}</span>
              </div>
            `).join("")}
          </div>
          <div class="result-actions">
            <button class="button button-primary" type="button" data-action="rematch">Rematch <span class="button-arrow" aria-hidden="true">→</span></button>
            <button class="button button-quiet" type="button" data-action="main-menu">Main menu</button>
          </div>
        </section>
      </main>
    `;
  }

  function renderApp(state) {
    if (state.screen === "menu") {
      return renderMenu();
    }
    if (state.screen === "game-over") {
      return renderGameOver(state);
    }
    return renderMatch(state);
  }

  global.TowerSiege = global.TowerSiege || {};
  global.TowerSiege.renderApp = renderApp;
})(window);
