(function (global) {
  const game = global.TowerSiege;
  const cannonLayout = global.MadBardsCannonLayout;
  const troubadourLayout = global.MadBardsTroubadourLayout;
  const SCALE = 36;
  const PREVIEW_THICKNESS = 0.32;
  const ORIGIN_X = 360;
  const BUILD_AREA_WIDTH = 20;
  const BUILD_AREA_HEIGHT = 20;
  const GRID_MAJOR_SIZE = 2;
  const GROUND_Y = BUILD_AREA_HEIGHT * SCALE + 10;
  const GRID_LEFT = 0;
  const GRID_TOP = GROUND_Y - BUILD_AREA_HEIGHT * SCALE;
  const GRID_WIDTH = BUILD_AREA_WIDTH * SCALE;
  const VIEWBOX_HEIGHT = GROUND_Y + 30;

  function formatCoins(coins) {
    return `${coins.toLocaleString("en-US")} coins`;
  }

  function renderCoinIcon() {
    return `
      <svg class="coin-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <ellipse cx="16" cy="27" rx="9.5" ry="2" fill="#80602c" opacity=".25"></ellipse>
        <circle cx="16" cy="14" r="12" fill="#986222" stroke="#67431e" stroke-width="1.5"></circle>
        <circle cx="16" cy="13.5" r="9.5" fill="#e1ae49" stroke="#f8df95" stroke-width="1.4"></circle>
        <circle cx="16" cy="13.5" r="7.1" fill="#f3d37d" stroke="#986222" stroke-width="1"></circle>
        <path d="m16 8.7 1.7 3.4 3.8 1.4-3.8 1.3-1.7 3.5-1.7-3.5-3.8-1.3 3.8-1.4z"
          fill="#865420" stroke="#67431e" stroke-linejoin="round" stroke-width=".7"></path>
        <circle cx="16" cy="13.5" r="1" fill="#fff0b5"></circle>
      </svg>
    `;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderBuildGrid(gridMode) {
    const gridSize = gridMode === "simple" ? 1 : 0.5;
    const gridStep = SCALE * gridSize;
    const gridIntervals = BUILD_AREA_HEIGHT / gridSize;
    const lineClass = (index) => `build-grid-line${index % (GRID_MAJOR_SIZE / gridSize) === 0 ? " build-grid-line-major" : ""}`;
    const verticalLines = Array.from({ length: gridIntervals + 1 }, (_, index) => {
      const x = GRID_LEFT + index * gridStep;
      return `<line class="${lineClass(index)}" x1="${x}" y1="${GRID_TOP}" x2="${x}" y2="${GROUND_Y}"></line>`;
    }).join("");
    const horizontalLines = Array.from({ length: gridIntervals + 1 }, (_, index) => {
      const y = GRID_TOP + index * gridStep;
      return `<line class="${lineClass(index)}" x1="${GRID_LEFT}" y1="${y}" x2="${GRID_WIDTH}" y2="${y}"></line>`;
    }).join("");
    return `
      <g class="build-grid" aria-hidden="true">
        <rect class="build-grid-background" x="${GRID_LEFT}" y="${GRID_TOP}" width="${GRID_WIDTH}" height="${BUILD_AREA_HEIGHT * SCALE}" rx="3"></rect>
        ${verticalLines}${horizontalLines}
      </g>
    `;
  }

  function renderBuildGhost(buildState, playerIndex) {
    if (!buildState || !buildState.editorTool || buildState.editorTool === "select") {
      return "";
    }
    return `
      <g class="build-ghost material-${buildState.selectedMaterial}"
        data-build-ghost aria-hidden="true">
        <g clip-path="url(#build-area-clip-${playerIndex})">
          <rect class="build-ghost-member" x="-36" y="${-PREVIEW_THICKNESS * SCALE / 2}" width="72" height="${PREVIEW_THICKNESS * SCALE}" rx="3"></rect>
          <circle class="build-ghost-endpoint build-ghost-start" cx="0" cy="0" r="3"></circle>
          <circle class="build-ghost-endpoint build-ghost-end" cx="0" cy="0" r="3"></circle>
          <circle class="build-ghost-cursor" data-build-ghost-cursor cx="0" cy="0" r="5"></circle>
        </g>
        <text class="build-ghost-price" x="0" y="0" text-anchor="middle"></text>
      </g>
    `;
  }

  function renderDebris(debris) {
    return (debris || []).map((fragment) => {
      const length = fragment.length * SCALE;
      const thickness = fragment.thickness * SCALE;
      const material = ["wood", "brick", "iron"].includes(fragment.material)
        ? fragment.material
        : "wood";
      const x = ORIGIN_X + fragment.center.x * SCALE;
      const y = GROUND_Y - fragment.center.y * SCALE;
      const rotation = -fragment.angle * 180 / Math.PI;
      return `
        <g class="fracture-debris material-${material}" data-debris-id="${escapeHtml(fragment.id)}"
          transform="translate(${x} ${y}) rotate(${rotation})">
          <path class="fracture-debris-shape"
            d="M ${-length / 2} ${-thickness / 2} L ${length * 0.28} ${-thickness / 2} L ${length / 2} 0 L ${length * 0.12} ${thickness / 2} L ${-length / 2} ${thickness / 2} Z"></path>
          <path class="fracture-debris-grain" d="M ${-length * 0.35} 0 L ${length * 0.18} 0"></path>
        </g>
      `;
    }).join("");
  }

  function renderCannon(shooterIndex, angleDegrees, isFiring) {
    const pose = cannonLayout.getPose(shooterIndex, angleDegrees);
    const barrelLength = cannonLayout.barrelLength;
    return `
      <g class="medieval-cannon${isFiring ? " is-firing" : ""}" data-cannon-owner="${shooterIndex}"
        transform="translate(${pose.pivot.x} ${pose.pivot.y}) scale(${pose.direction} 1)">
        <title>Black iron cannon aimed at the opposing tower</title>
        <g class="cannon-wheel" transform="translate(${-cannonLayout.wheelOffsetX} ${cannonLayout.wheelOffsetY})">
          <circle class="cannon-wheel-rim" r="18"></circle>
          <circle class="cannon-wheel-face" r="14"></circle>
          <path class="cannon-wheel-spokes" d="M 0 -11 V 11 M -11 0 H 11 M -7.8 -7.8 L 7.8 7.8 M -7.8 7.8 L 7.8 -7.8"></path>
          <circle class="cannon-wheel-hub" r="3.5"></circle>
        </g>
        <g class="cannon-wheel" transform="translate(${cannonLayout.wheelOffsetX} ${cannonLayout.wheelOffsetY})">
          <circle class="cannon-wheel-rim" r="18"></circle>
          <circle class="cannon-wheel-face" r="14"></circle>
          <path class="cannon-wheel-spokes" d="M 0 -11 V 11 M -11 0 H 11 M -7.8 -7.8 L 7.8 7.8 M -7.8 7.8 L 7.8 -7.8"></path>
          <circle class="cannon-wheel-hub" r="3.5"></circle>
        </g>
        <path class="cannon-carriage-body" d="M -44 4 L 36 4 L 45 19 L -46 19 Z"></path>
        <path class="cannon-carriage-inlay" d="M -33 7 L 27 7 L 33 15 L -37 15 Z"></path>
        <path class="cannon-pivot-mount" d="M -25 18 L -18 -4 L -8 -13 L -2 -8 L -11 18 Z M 2 -8 L 8 -13 L 18 -4 L 25 18 L 11 18 Z"></path>
        <path class="cannon-mount-highlight" d="M -19 11 L -13 -3 M 19 11 L 13 -3"></path>
        <path class="cannon-carriage-trim" d="M -43 17 H 44"></path>
        <g class="cannon-barrel-aim" transform="rotate(${-angleDegrees})">
          <g transform="translate(0 ${cannonLayout.barrelCenterY})">
            <path class="cannon-barrel-body" d="M -5 -10 L ${barrelLength - 17} -13 L ${barrelLength} -10 V 10 L ${barrelLength - 17} 13 L -5 10 Z"></path>
            <path class="cannon-barrel-inlay" d="M 0 -6 L ${barrelLength - 21} -9 L ${barrelLength - 7} -7 V 7 L ${barrelLength - 21} 9 L 0 6 Z"></path>
            <path class="cannon-barrel-highlight" d="M 2 -7 L ${barrelLength - 23} -10"></path>
            <rect class="cannon-barrel-band" x="14" y="-13" width="6" height="26" rx="1.5"></rect>
            <rect class="cannon-barrel-band" x="${barrelLength - 20}" y="-14" width="7" height="28" rx="1.5"></rect>
            <ellipse class="cannon-muzzle-rim" cx="${barrelLength}" cy="0" rx="6.5" ry="11.5"></ellipse>
            <ellipse class="cannon-muzzle-bore" cx="${barrelLength}" cy="0" rx="3.8" ry="7.5"></ellipse>
            <path class="cannon-muzzle-flash" d="M ${barrelLength} 0 L ${barrelLength + 16} -8 L ${barrelLength + 10} 0 L ${barrelLength + 16} 8 Z"></path>
          </g>
        </g>
        <path class="cannon-barrel-cheek" d="M -21 16 L -18 -4 L -12 -12 L -5 -9 L -2 -3 L -8 0 L -11 14 Z"></path>
        <path class="cannon-barrel-cheek" d="M 2 -3 L 7 -10 L 14 -11 L 20 -5 L 22 15 L 11 15 L 9 2 Z"></path>
        <path class="cannon-cheek-grain" d="M -17 8 L -15 -2 M 16 8 L 14 -2"></path>
        <circle class="cannon-cheek-bolt" cx="-14" cy="10" r="2"></circle>
        <circle class="cannon-cheek-bolt" cx="16" cy="10" r="2"></circle>
      </g>
    `;
  }

  function renderTower(
    tower,
    joints,
    playerName,
    playerIndex,
    buildState = null,
    cannonState = null,
    debris = [],
    troubadourAlive = true,
    troubadourPosition = null,
    troubadourAngle = 0,
    characterLabel = "troubadour",
  ) {
    const buildable = Boolean(buildState);
    const grid = buildable ? renderBuildGrid(buildState.buildGridMode) : "";
    const buildAreaClip = buildable
      ? `<clipPath id="build-area-clip-${playerIndex}" clipPathUnits="userSpaceOnUse"><rect x="${GRID_LEFT}" y="${GRID_TOP}" width="${GRID_WIDTH}" height="${BUILD_AREA_HEIGHT * SCALE}"></rect></clipPath>`
      : "";
    const cannon = cannonState && playerIndex === cannonState.shooterIndex
      ? renderCannon(cannonState.shooterIndex, cannonState.angle, cannonState.isFiring)
      : "";
    const troubadourPose = troubadourLayout.getPose(
      playerIndex,
      troubadourPosition || undefined,
      troubadourAngle,
    );
    const troubadourColor = playerIndex === 0 ? "purple" : "green";
    const isTroubadourAlive = troubadourAlive !== false;
    const canMoveTroubadour = buildable && isTroubadourAlive;
    const characterTitle = escapeHtml(characterLabel);
    const troubadour = `
      <g class="troubadour-character${isTroubadourAlive ? "" : " is-dead"}${canMoveTroubadour ? " is-draggable" : ""}"
        data-troubadour
        ${canMoveTroubadour ? 'data-troubadour-movable="true"' : ""}
        data-troubadour-name="${escapeHtml(playerName)}"
        aria-label="${escapeHtml(playerName)}'s ${characterTitle}, ${isTroubadourAlive ? "alive" : "fallen"}${canMoveTroubadour ? ". Drag to move during your build phase." : ""}"
        transform="translate(${troubadourPose.feet.x} ${troubadourPose.feet.y}) rotate(${-troubadourPose.angle * 180 / Math.PI}) scale(${troubadourPose.facing} 1)">
        <title>${escapeHtml(playerName)}'s ${characterTitle}, ${isTroubadourAlive ? "alive" : "fallen"}${canMoveTroubadour ? ". Drag to move during your build phase." : ""}</title>
        <image href="assets/troubadour-cartoon-${troubadourColor}.png"
          x="${troubadourPose.image.x}" y="${troubadourPose.image.y}"
          width="${troubadourPose.image.width}" height="${troubadourPose.image.height}"
          preserveAspectRatio="xMidYMax meet"></image>
      </g>
    `;
    const members = tower
      .map((member) => {
        const selected = buildable && buildState.editorTool === "select"
          && buildState.selectedMemberId === member.id;
        const x = ORIGIN_X + member.center.x * SCALE;
        const y = GROUND_Y - member.center.y * SCALE;
        const length = member.length * SCALE;
        const thickness = member.thickness * SCALE;
        const rotation = -member.angle * 180 / Math.PI;
        const damage = Math.max(0, Math.min(1, Number(member.damage) || 0));
        const material = ["wood", "brick", "iron"].includes(member.material)
          ? member.material
          : "wood";
        const materialFill = material === "brick"
          ? `fill="url(#brick-texture-${playerIndex})"`
          : "";
        const materialDetail = material === "brick"
          ? ""
          : `<path class="member-grain" d="M ${-length / 2 + 5} 0 H ${length / 2 - 5}"></path>`;
        return `
          <g class="structural-member material-${material}${selected ? " is-selected" : ""}${damage >= 0.25 ? " is-damaged" : ""}${damage >= 0.65 ? " is-fracturing" : ""}"
            data-member-id="${escapeHtml(member.id)}"
            data-collision-shape="rectangle"
            transform="translate(${x} ${y}) rotate(${rotation})">
            <title>${material} member</title>
            <rect x="${-length / 2}" y="${-thickness / 2}" width="${length}" height="${thickness}" rx="3" ${materialFill}></rect>
            ${materialDetail}
            <path class="member-fracture-mark" d="M 0 ${-thickness / 2} L 2 -1 L -2 1 L 1 ${thickness / 2}"></path>
            <path class="member-fracture-mark-secondary" d="M ${length * 0.2} ${-thickness / 2} L ${length * 0.2 + 2} -1 L ${length * 0.2 - 2} 1 L ${length * 0.2 + 1} ${thickness / 2}"></path>
          </g>
        `;
      })
      .join("");
    const connectionPoints = joints
      .map((joint) => `
        <circle class="member-joint" data-joint-id="${escapeHtml(joint.id)}"
          data-joint-type="${joint.type}"
          cx="${ORIGIN_X + joint.point.x * SCALE}"
          cy="${GROUND_Y - joint.point.y * SCALE}"
          r="3.2"></circle>
      `)
      .join("");
    return `
      <div class="tower-scene">
        <svg class="tower-structure${buildable ? " is-buildable" : ""}" viewBox="0 0 ${GRID_WIDTH} ${VIEWBOX_HEIGHT}"
          ${buildable ? `data-build-area="true" data-editor-tool="${buildState.editorTool || ""}"` : ""}
          data-player-index="${playerIndex}"
          role="img"
          aria-label="${escapeHtml(playerName)}'s tower with ${tower.length} members and a ${isTroubadourAlive ? "living" : "fallen"} ${characterTitle}${buildable ? ". Major grid squares are 2 feet; maximum height is 20 feet." : ""}">
          <defs>
            <pattern id="brick-texture-${playerIndex}" width="36" height="8" patternUnits="userSpaceOnUse">
              <rect width="36" height="8" fill="#c64b3c"></rect>
              <path d="M 0 4 H 36 M 18 0 V 4 M 0 4 V 8 M 36 4 V 8"
                fill="none" stroke="#7f3028" stroke-width="1.1"></path>
              <path d="M 2 1.5 H 15 M 21 5.5 H 34"
                fill="none" stroke="#e98770" stroke-width=".7" opacity=".65"></path>
            </pattern>
            ${buildAreaClip}
          </defs>
          <title>${escapeHtml(playerName)}'s tower and ${characterTitle}</title>
          ${grid}
          ${renderBuildGhost(buildState, playerIndex)}
          <line class="tower-ground" x1="${GRID_LEFT}" y1="${GROUND_Y + 1}" x2="${GRID_WIDTH}" y2="${GROUND_Y + 1}"></line>
          ${cannon}${members}${connectionPoints}${troubadour}
          <g class="settled-debris-layer" data-settled-debris-layer>${renderDebris(debris)}</g>
          <g class="active-debris-layer" data-active-debris-layer></g>
        </svg>
      </div>
    `;
  }

  function renderBard(color) {
    return `<img class="bard-cartoon bard-${color}" src="assets/troubadour-cartoon-${color}.png" alt="">`;
  }

  function renderGameTitleLockup() {
    return `
      <div class="game-title-lockup">
        ${renderBard("purple")}
        <span class="game-title">Angry Bards</span>
        ${renderBard("green")}
      </div>
    `;
  }

  function renderMenu() {
    return `
      <main class="menu-screen">
        <div class="menu-copy">
          <div class="menu-hero">
            <div class="menu-title-stack">
              <div class="menu-title-lockup">
                ${renderBard("purple")}
                <h1>Angry<br>Bards</h1>
                ${renderBard("green")}
              </div>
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
            </div>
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
    const troubadourAlive = player.troubadourAlive !== false;
    const troubadourHealth = Number.isInteger(player.troubadourHealth)
      ? Math.max(0, Math.min(game.troubadourMaxHealth, player.troubadourHealth))
      : game.troubadourMaxHealth;
    const troubadourColor = index === 0 ? "purple" : "green";
    const healthMeter = `
        <div class="bard-health${troubadourHealth === 0 ? " is-dead" : ""}"
          data-bard-health
          role="meter"
          aria-label="${escapeHtml(player.name)}'s bard health"
          aria-valuemin="0"
          aria-valuemax="${game.troubadourMaxHealth}"
          aria-valuenow="${troubadourHealth}"
          aria-valuetext="${troubadourHealth} of ${game.troubadourMaxHealth} HP${troubadourHealth === 0 ? ", fallen" : ""}">
          <span class="bard-health-label">BARD HP</span>
          <span class="bard-health-track" aria-hidden="true">
            <span class="bard-health-fill" data-bard-health-fill style="width: ${troubadourHealth / game.troubadourMaxHealth * 100}%"></span>
          </span>
          <span class="bard-health-value" data-bard-health-value>${troubadourHealth}/${game.troubadourMaxHealth} HP</span>
        </div>
      `;
    const troubadourStatus = troubadourAlive ? "" : `
        <div class="player-troubadour-status is-dead"
          aria-label="${escapeHtml(player.name)}'s troubadour fallen">
          <img src="assets/troubadour-cartoon-${troubadourColor}.png" alt="">
          <span>TROUBADOUR FALLEN</span>
        </div>
      `;
    const buildState = active && state.phase === "build"
      ? {
        editorTool: state.editorTool,
        selectedMaterial: state.selectedMaterial,
        buildGridMode: state.buildGridMode,
        selectedMemberId: state.selectedMemberId,
        pendingMemberStart: state.pendingMemberStart,
      }
      : null;
    const cannonState = state.phase === "fire" || state.phase === "simulation"
      ? {
        shooterIndex: state.activePlayerIndex,
        angle: state.cannonAngle,
        isFiring: state.phase === "simulation",
      }
      : null;
    const members = player.tower.length;
    return `
      <article class="player-panel${active ? " is-active" : ""}">
        <div class="player-panel-top">
          <div class="player-panel-identity" role="group" aria-label="${escapeHtml(player.name)} coin balance">
            <span class="player-name">${escapeHtml(player.name)}</span>
            <strong class="player-balance coin-value">${renderCoinIcon()}${formatCoins(player.coins)}</strong>
          </div>
          ${active ? '<span class="active-pill"><i></i> UP NOW</span>' : '<span class="waiting-label">ON DECK</span>'}
        </div>
        ${healthMeter}
        ${troubadourStatus}
        <div class="tower-wrap">
          ${renderTower(
            player.tower,
            player.joints,
            player.name,
            index,
            buildState,
            cannonState,
            player.debris,
            player.troubadourAlive,
            player.troubadourPosition,
            player.troubadourAngle,
            "troubadour",
          )}
          <span class="tower-caption">${members} MEMBERS</span>
        </div>
        <div class="build-area-label"><span></span> BUILD AREA <span></span></div>
      </article>
    `;
  }

  function renderPhasePanel(state) {
    if (state.phase === "build") {
      const toolButton = (tool, label) => `
        <button class="build-choice${state.editorTool === tool ? " is-selected" : ""}"
          type="button" data-action="select-tool" data-tool="${tool}"
          aria-pressed="${state.editorTool === tool}">${label}</button>
      `;
      const materialButton = (material) => `
        <button class="build-choice material-choice${state.selectedMaterial === material ? " is-selected" : ""}"
          type="button" data-action="select-material" data-material="${material}"
          aria-pressed="${state.selectedMaterial === material}">
          <span>${material[0].toUpperCase()}${material.slice(1)}</span>
          <span class="material-cost coin-value">${renderCoinIcon()}${formatCoins(game.materialCostsPerFoot[material])}/ft</span>
        </button>
      `;
      const gridModeButton = (mode, label) => `
        <button class="build-choice${state.buildGridMode === mode ? " is-selected" : ""}"
          type="button" data-action="select-grid-mode" data-mode="${mode}"
          aria-pressed="${state.buildGridMode === mode}">${label}</button>
      `;
      return `
        <section class="phase-panel" aria-label="Build controls">
          <div class="phase-kicker"><span class="phase-marker"></span> TURN ${state.turn} <span class="phase-divider">/</span> PHASE 01</div>
          <div class="build-controls">
            <fieldset class="build-choice-group">
              <legend>Tool</legend>
              <div class="build-choice-list">
                ${toolButton("select", "Select")}
                ${toolButton("member", "Member")}
              </div>
            </fieldset>
            <fieldset class="build-choice-group">
              <legend>Material</legend>
              <div class="build-choice-list">
                ${materialButton("wood")}
                ${materialButton("brick")}
                ${materialButton("iron")}
              </div>
            </fieldset>
            <fieldset class="build-choice-group">
              <legend>Grid</legend>
              <div class="build-choice-list">
                ${gridModeButton("simple", "Simple · 1 ft")}
                ${gridModeButton("advanced", "Advanced · 0.5 ft")}
              </div>
            </fieldset>
            <button class="button button-primary build-done" type="button" data-action="done-building">
              <span>Done building</span><span class="button-arrow" aria-hidden="true">→</span>
            </button>
          </div>
          ${state.buildMessage
            ? `<p class="build-feedback${state.buildError ? " is-error" : ""}" role="status">${escapeHtml(state.buildMessage)}</p>`
            : ""}
        </section>
      `;
    }

    if (state.phase === "simulation") {
      return `
        <section class="phase-panel" aria-labelledby="phase-title">
          <div class="phase-kicker"><span class="phase-marker phase-marker-fire"></span> TURN ${state.turn} <span class="phase-divider">/</span> SHOT ${state.shotCount}</div>
          <h2 id="phase-title">Shot in flight</h2>
          <p>The cannonball is in flight. After it settles, you can fire again or end your firing turn.</p>
        </section>
      `;
    }

    const shooter = state.players[state.activePlayerIndex];
    const shotCost = game.cannonShotCostForType(state.cannonPower, state.shotType);
    const canAffordShot = shooter.coins >= shotCost;
    const shotFeedback = canAffordShot
      ? `${state.shotCount ? `${state.shotCount} shot${state.shotCount === 1 ? "" : "s"} fired. ` : ""}Higher power costs more coins.`
      : `Not enough coins to fire. You need ${formatCoins(shotCost - shooter.coins)} more.`;

    return `
      <section class="phase-panel" aria-labelledby="phase-title">
        <div class="phase-kicker"><span class="phase-marker phase-marker-fire"></span> TURN ${state.turn} <span class="phase-divider">/</span> PHASE 02</div>
        <h2 id="phase-title">Fire phase</h2>
        <div class="fire-controls-layout">
          <div class="cannon-controls">
            <fieldset class="build-choice-group shot-type-group">
              <legend>Shot type</legend>
              <div class="build-choice-list">
                <button class="build-choice${state.shotType === "normal" ? " is-selected" : ""}"
                  type="button" data-action="select-shot-type" data-shot-type="normal"
                  aria-pressed="${state.shotType === "normal"}">Normal Shot</button>
                <button class="build-choice${state.shotType === "large" ? " is-selected" : ""}"
                  type="button" data-action="select-shot-type" data-shot-type="large"
                  aria-pressed="${state.shotType === "large"}">Large Shot</button>
              </div>
            </fieldset>
            <label for="cannon-angle">Angle <output>${state.cannonAngle}°</output></label>
            <input id="cannon-angle" type="range" min="20" max="70" step="1"
              value="${state.cannonAngle}" data-action="set-cannon" data-control="angle">
            <label for="cannon-power">Power <output>${state.cannonPower}%</output></label>
            <input id="cannon-power" type="range" min="0" max="100" step="1"
              value="${state.cannonPower}" data-action="set-cannon" data-control="power">
            <p class="shot-price">Shot cost: <strong><span data-shot-cost>${shotCost.toLocaleString("en-US")}</span> coins</strong> (${state.shotType === "large" ? 150 : 50} base + 2 per power point)</p>
          </div>
          <div class="fire-actions">
            <button class="button button-primary" type="button" data-action="fire-cannon" ${canAffordShot ? "" : "disabled"}>
              <span>Fire for <span data-shot-cost>${shotCost.toLocaleString("en-US")}</span> coins</span><span class="button-arrow" aria-hidden="true">→</span>
            </button>
            <button class="button button-quiet" type="button" data-action="end-fire-phase">End firing</button>
          </div>
        </div>
        ${state.buildMessage ? `<p class="fire-result-message" role="status">${escapeHtml(state.buildMessage)}</p>` : ""}
        <p class="fire-feedback" data-shot-feedback role="status">${escapeHtml(shotFeedback)}</p>
      </section>
    `;
  }

  //add up the remaining entries in order before showing the newest ones first
  function withRunningBalances(history) {
    let balance = 0;
    return history.map((entry) => ({ ...entry, balance: balance += entry.amount })).reverse();
  }

  //show recent transactions first without reversing the actual stored history
  function renderCoinHistories(players) {
    return `
      <section class="coin-history-section" aria-label="Coin transaction history">
        <h2>Coin transaction history</h2>
        <div class="coin-history-grid">
          ${players.map((player) => `
            <div class="coin-history-card">
              <h3>${escapeHtml(player.name)} — ${formatCoins(player.coins)}</h3>
              <ul class="coin-history-list" tabindex="0" aria-label="${escapeHtml(player.name)} transactions">
                ${withRunningBalances(player.coinHistory).map(({ amount, reason, balance }) => `
                  <li>
                    <span>${escapeHtml(reason)}</span>
                    <strong class="${amount > 0 ? "coin-credit" : "coin-debit"}">${amount > 0 ? "+" : "−"}${formatCoins(Math.abs(amount))}</strong>
                    <small class="coin-running-balance">Balance: ${formatCoins(balance)}</small>
                  </li>
                `).join("")}
              </ul>
              <p class="coin-history-total">Available coins: <strong>${formatCoins(player.coins)}</strong></p>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderMatch(state) {
    return `
      <main class="match-screen phase-${state.phase}">
        <header class="game-header">
          ${renderGameTitleLockup()}
          <div class="match-status" role="group" aria-label="Current turn and phase">
            <span class="turn-label">TURN ${state.turn}</span>
            <span class="status-phase">${state.phase === "build" ? "BUILD PHASE" : state.phase === "simulation" ? "SHOT IN FLIGHT" : "FIRE PHASE"}</span>
          </div>
          <nav class="game-actions" aria-label="Match actions">
            <button class="button button-quiet" type="button" data-action="restart">Restart</button>
            <button class="button button-quiet" type="button" data-action="main-menu">Main menu</button>
          </nav>
        </header>
        <section class="arena" aria-label="Two player arena">
          ${renderPlayer(state.players[0], 0, state)}
          <div class="arena-center" aria-hidden="true">
            <span class="center-rule"></span>
            <span class="versus">VS</span>
            <span class="center-rule"></span>
          </div>
          ${renderPlayer(state.players[1], 1, state)}
          ${state.phase === "simulation" ? `
            <svg class="arena-projectile-overlay" viewBox="0 0 1 1"
              preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <defs>
                <radialGradient id="arena-cannonball-metal" cx="30%" cy="28%" r="70%">
                  <stop offset="0" stop-color="#d8c99e"></stop>
                  <stop offset=".24" stop-color="#88877c"></stop>
                  <stop offset=".72" stop-color="#3d3c37"></stop>
                  <stop offset="1" stop-color="#171714"></stop>
                </radialGradient>
              </defs>
              <circle class="cannonball" cx="0" cy="0" r="${cannonLayout.projectileRadius}"
                fill="url(#arena-cannonball-metal)" style="display:none"></circle>
            </svg>
          ` : ""}
        </section>
        <div class="phase-layout">
          ${renderPhasePanel(state)}
        </div>
        ${renderCoinHistories(state.players)}
      </main>
    `;
  }

  function renderGameOver(state) {
    const isDraw = state.outcome && state.outcome.type === "draw";
    const winner = isDraw ? null : state.players[state.outcome.winnerIndex];
    const characterLabel = "bard";
    const resultInitial = isDraw ? "A" : winner.name.charAt(0);
    const resultContinuation = isDraw
      ? " draw."
      : `${escapeHtml(winner.name.slice(1))}<br>kept their ${characterLabel} alive.`;
    return `
      <main class="game-over-screen">
        <header class="game-header">
          ${renderGameTitleLockup()}
          <button class="button button-quiet" type="button" data-action="main-menu">Main menu</button>
        </header>
        <section class="result-card">
          <p class="eyebrow">MATCH COMPLETE</p>
          <h1 class="result-heading" aria-label="${escapeHtml(isDraw ? 'A draw.' : `${winner.name} kept their ${characterLabel} alive.`)}">
            <span class="illuminated-initial" aria-hidden="true">${escapeHtml(resultInitial)}</span>
            <span class="result-heading-copy">${resultContinuation}</span>
          </h1>
          <p class="result-copy">${isDraw ? "Both bards fell together." : `${escapeHtml(winner.name)}'s bard survived.`}</p>
          <div class="result-towers">
            ${state.players.map((player, index) => `
              <div class="result-tower">
                ${renderTower(
                  player.tower,
                  player.joints,
                  player.name,
                  index,
                  null,
                  null,
                  player.debris,
                  player.troubadourAlive,
                  player.troubadourPosition,
                  player.troubadourAngle,
                  characterLabel,
                )}
                <span>${escapeHtml(player.name)}</span>
              </div>
            `).join("")}
          </div>
          <div class="result-balances" aria-label="Final coin balances">
            ${state.players.map((player) => `
              <p class="result-balance">
                <span>${escapeHtml(player.name)} final coins</span>
                <strong class="coin-value">${renderCoinIcon()}${formatCoins(player.coins)}</strong>
              </p>
            `).join("")}
          </div>
          ${renderCoinHistories(state.players)}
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
    const match = renderMatch(state);
    const notice = state.hotseatNotice
      ? `<div class="hotseat-notice" data-hotseat-notice-id="${state.hotseatNoticeId || 0}" role="status">${escapeHtml(state.hotseatNotice)}</div>`
      : "";
    return `${match}${notice}`;
  }

  global.TowerSiege = global.TowerSiege || {};
  global.TowerSiege.renderApp = renderApp;
})(window);
