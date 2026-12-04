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

  function renderTower(tower, joints, playerName, buildState = null) {
    const scale = 36;
    const groundY = 160;
    const buildable = Boolean(buildState);
    const grid = buildable ? renderBuildGrid() : "";
    const members = tower
      .map((member) => {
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
          <g class="structural-member member-${type} material-${material}"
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
          ${buildable ? `data-build-area="true" data-player-index="${buildState.playerIndex}"` : ""}
          role="img"
          aria-label="${escapeHtml(playerName)}'s tower with ${columns} columns and ${beams} beams${buildable ? ". Click or tap a grid point to place a member." : ""}">
          <title>${escapeHtml(playerName)}'s tower</title>
          ${grid}
          <line class="tower-ground" x1="12" y1="${groundY + 1}" x2="228" y2="${groundY + 1}"></line>
          ${members}${connectionPoints}
        </svg>
      </div>
    `;
  }

  function renderBardsTitleArt(compact = false) {
    const titleId = compact ? "header-bards-art-title" : "menu-bards-art-title";
    return `
      <svg class="bards-title-art${compact ? " compact-title-art" : ""}" viewBox="0 0 460 180" role="img" aria-labelledby="${titleId}">
        <title id="${titleId}">Two original troubadours glare at each other while holding mandolins</title>
        <g class="troubadour bard-copper">
          <path class="bard-cloak" d="M22 156 C27 126 41 106 63 99 L101 101 C123 111 137 132 141 156Z"></path>
          <path class="bard-tunic" d="M61 102 L101 103 L119 156 H43Z"></path>
          <path class="bard-collar" d="M66 94 L80 103 L90 95 L100 105 L107 96 L111 111 L61 111Z"></path>
          <rect class="bard-neck" x="76" y="81" width="22" height="23" rx="8"></rect>
          <path class="bard-face" d="M59 43 C63 23 89 17 107 29 C119 38 119 51 116 62 L127 70 L115 78 C112 91 101 99 87 98 C69 97 59 80 57 64 C55 56 56 49 59 43Z"></path>
          <path class="bard-hair" d="M57 55 C53 67 59 83 70 92 L79 96 L75 82 L66 72 L68 54Z"></path>
          <g class="bard-hat">
            <path class="bard-cap" d="M51 46 C48 21 68 5 96 5 C120 5 135 22 131 43 L115 48 C98 34 74 35 51 46Z"></path>
            <path class="bard-hat-band" d="M51 38 C77 28 107 29 132 38 L130 46 C105 36 78 37 53 49Z"></path>
            <path class="bard-feather" d="M93 19 C93 4 114 -4 140 3 C124 10 117 20 108 33Z"></path>
            <path class="bard-feather-vein" d="M98 18 C110 10 124 6 137 5"></path>
            <circle class="bard-hat-pin" cx="68" cy="41" r="4"></circle>
          </g>
          <path class="bard-brow" d="M87 52 L106 59"></path>
          <ellipse class="bard-eye" cx="105" cy="65" rx="4" ry="3"></ellipse>
          <circle class="bard-pupil" cx="108" cy="65" r="1.7"></circle>
          <path class="bard-moustache" d="M89 80 C96 76 102 77 107 81 C113 78 120 80 124 85 C116 84 113 91 107 88 C101 94 93 90 90 86 C84 92 78 90 75 86 C80 80 85 79 89 80Z"></path>
          <g class="bard-mandolin" transform="translate(91 123) scale(1.38) translate(-91 -123)">
            <path class="bard-mandolin-neck" d="M91 119 L116 88 L122 92 L101 126Z"></path>
            <path class="bard-mandolin-head" d="M115 89 L121 77 L133 83 L126 96Z"></path>
            <circle class="bard-tuner" cx="123" cy="81" r="1.8"></circle>
            <circle class="bard-tuner" cx="130" cy="85" r="1.8"></circle>
            <path class="bard-mandolin-body" d="M89 119 C79 116 73 123 75 133 C69 143 77 153 89 151 C99 157 109 150 106 140 C113 130 106 120 97 121Z"></path>
            <circle class="bard-mandolin-hole" cx="91" cy="137" r="4"></circle>
            <path class="bard-strings" d="M93 119 L86 149 M97 120 L90 150 M101 122 L94 151"></path>
            <path class="bard-frets" d="M108 101 L114 106 M103 108 L109 113 M98 114 L104 119"></path>
            <path class="bard-bridge" d="M83 146 L97 149"></path>
          </g>
        </g>
        <g class="troubadour bard-blue" transform="translate(460 0) scale(-1 1)">
          <path class="bard-cloak" d="M22 156 C27 126 41 106 63 99 L101 101 C123 111 137 132 141 156Z"></path>
          <path class="bard-tunic" d="M61 102 L101 103 L119 156 H43Z"></path>
          <path class="bard-collar" d="M66 94 L80 103 L90 95 L100 105 L107 96 L111 111 L61 111Z"></path>
          <rect class="bard-neck" x="76" y="81" width="22" height="23" rx="8"></rect>
          <path class="bard-face" d="M59 43 C63 23 89 17 107 29 C119 38 119 51 116 62 L127 70 L115 78 C112 91 101 99 87 98 C69 97 59 80 57 64 C55 56 56 49 59 43Z"></path>
          <path class="bard-hair" d="M57 55 C53 67 59 83 70 92 L79 96 L75 82 L66 72 L68 54Z"></path>
          <g class="bard-hat">
            <path class="bard-cap" d="M51 46 C48 21 68 5 96 5 C120 5 135 22 131 43 L115 48 C98 34 74 35 51 46Z"></path>
            <path class="bard-hat-band" d="M51 38 C77 28 107 29 132 38 L130 46 C105 36 78 37 53 49Z"></path>
            <path class="bard-feather" d="M93 19 C93 4 114 -4 140 3 C124 10 117 20 108 33Z"></path>
            <path class="bard-feather-vein" d="M98 18 C110 10 124 6 137 5"></path>
            <circle class="bard-hat-pin" cx="68" cy="41" r="4"></circle>
          </g>
          <path class="bard-brow" d="M87 52 L106 59"></path>
          <ellipse class="bard-eye" cx="105" cy="65" rx="4" ry="3"></ellipse>
          <circle class="bard-pupil" cx="108" cy="65" r="1.7"></circle>
          <path class="bard-beard" d="M68 73 C72 81 74 91 86 100 C97 96 105 89 109 78 L115 81 C116 101 104 116 87 119 C70 113 59 98 59 81Z"></path>
          <g class="bard-mandolin" transform="translate(91 123) scale(1.38) translate(-91 -123)">
            <path class="bard-mandolin-neck" d="M91 119 L116 88 L122 92 L101 126Z"></path>
            <path class="bard-mandolin-head" d="M115 89 L121 77 L133 83 L126 96Z"></path>
            <circle class="bard-tuner" cx="123" cy="81" r="1.8"></circle>
            <circle class="bard-tuner" cx="130" cy="85" r="1.8"></circle>
            <path class="bard-mandolin-body" d="M89 119 C79 116 73 123 75 133 C69 143 77 153 89 151 C99 157 109 150 106 140 C113 130 106 120 97 121Z"></path>
            <circle class="bard-mandolin-hole" cx="91" cy="137" r="4"></circle>
            <path class="bard-strings" d="M93 119 L86 149 M97 120 L90 150 M101 122 L94 151"></path>
            <path class="bard-frets" d="M108 101 L114 106 M103 108 L109 113 M98 114 L104 119"></path>
            <path class="bard-bridge" d="M83 146 L97 149"></path>
          </g>
        </g>
        <path class="music-note note-left" d="M160 35 V17 L176 13 V31 C176 38 164 40 164 34 C164 31 168 29 172 29 V20 L164 22 V35 C164 42 152 43 152 37 C152 34 156 32 160 32Z"></path>
        <path class="music-note note-right" d="M300 37 V21 L313 18 V33 C313 39 303 40 303 35 C303 33 306 31 310 31 V25 L303 27 V38 C303 43 293 44 293 39 C293 37 296 35 300 35Z"></path>
      </svg>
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
      ? { playerIndex: index }
      : null;
    const columns = player.tower.filter((member) => member.type === "column").length;
    const beams = player.tower.filter((member) => member.type === "beam").length;
    return `
      <article class="player-panel${active ? " is-active" : ""}">
        <div class="player-panel-top">
          <span class="player-number">PLAYER 0${index + 1}</span>
          ${active ? '<span class="active-pill"><i></i> UP NOW</span>' : '<span class="waiting-label">ON DECK</span>'}
        </div>
        <h2>${escapeHtml(player.name)}</h2>
        <div class="tower-wrap">
          ${renderTower(player.tower, player.joints, player.name, buildState)}
          <span class="tower-caption">${columns} COLUMNS <span>·</span> ${beams} BEAMS</span>
        </div>
        <div class="build-area-label"><span></span> BUILD AREA <span></span></div>
      </article>
    `;
  }

  function renderPhasePanel(state) {
    if (state.phase === "build") {
      const memberTypeButton = (memberType, label) => `
        <button class="build-choice${state.selectedMemberType === memberType ? " is-selected" : ""}"
          type="button" data-action="select-member-type" data-member-type="${memberType}"
          aria-pressed="${state.selectedMemberType === memberType}">${label}</button>
      `;
      const materialButton = (material) => `
        <button class="build-choice${state.selectedMaterial === material ? " is-selected" : ""}"
          type="button" data-action="select-material" data-material="${material}"
          aria-pressed="${state.selectedMaterial === material}">${material[0].toUpperCase()}${material.slice(1)}</button>
      `;
      return `
        <section class="phase-panel" aria-labelledby="phase-title">
          <div class="phase-kicker"><span class="phase-marker"></span> TURN ${state.turn} <span class="phase-divider">/</span> PHASE 01</div>
          <h2 id="phase-title">Build phase</h2>
          <div class="build-controls">
            <fieldset class="build-choice-group">
              <legend>Member</legend>
              <div class="build-choice-list">
                ${memberTypeButton("beam", "Beam")}
                ${memberTypeButton("column", "Column")}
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
          <p class="build-instruction">Click or tap a grid point in your highlighted build area to place a member. Materials are free in this preview; budget rules arrive next.</p>
          ${state.buildMessage
            ? `<p class="build-feedback${state.buildError ? " is-error" : ""}" role="status">${escapeHtml(state.buildMessage)}</p>`
            : ""}
          <button class="button button-primary" type="button" data-action="done-building">
            <span>Done building</span><span class="button-arrow" aria-hidden="true">→</span>
          </button>
        </section>
      `;
    }

    return `
      <section class="phase-panel" aria-labelledby="phase-title">
        <div class="phase-kicker"><span class="phase-marker phase-marker-fire"></span> TURN ${state.turn} <span class="phase-divider">/</span> PHASE 02</div>
        <h2 id="phase-title">Fire phase</h2>
        <p>Cannon controls and firing are coming in Stage 4. End this preview phase to pass play to your opponent.</p>
        <button class="button button-primary" type="button" data-action="end-fire-phase">
          <span>End fire phase</span><span class="button-arrow" aria-hidden="true">→</span>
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
          <span class="status-phase">${state.phase === "build" ? "BUILD PHASE" : "FIRE PHASE"}</span>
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
            <p>Both builders start with identical wood frames: two columns joined by a top and base beam. Budget, cannon controls, and tower physics arrive in later stages.</p>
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
            ${state.players.map((player) => `
              <div class="result-tower">
                ${renderTower(player.tower, player.joints, player.name)}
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
