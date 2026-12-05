(function (global) {
  const BUILD_AREA_WIDTH = 20 * 36;
  const GROUND_Y = 20 * 36 + 10;
  const BARREL_LENGTH = 72;
  const BARREL_CENTER_Y = -8;
  const CANNON_INSET = 46;
  const CANNON_HEIGHT = 18;
  const PROJECTILE_RADIUS = 7.5;

  function getPose(shooterIndex, angleDegrees) {
    const direction = shooterIndex === 0 ? 1 : -1;
    const angle = angleDegrees * Math.PI / 180;
    const pivot = {
      x: direction > 0 ? CANNON_INSET : BUILD_AREA_WIDTH - CANNON_INSET,
      y: GROUND_Y - CANNON_HEIGHT,
    };
    const muzzle = {
      x: pivot.x + direction * (
        BARREL_LENGTH * Math.cos(angle) + BARREL_CENTER_Y * Math.sin(angle)
      ),
      y: pivot.y - BARREL_LENGTH * Math.sin(angle) + BARREL_CENTER_Y * Math.cos(angle),
    };
    const launchOffset = PROJECTILE_RADIUS + 1;
    return {
      direction,
      pivot,
      muzzle,
      projectile: {
        x: muzzle.x + direction * launchOffset * Math.cos(angle),
        y: muzzle.y - launchOffset * Math.sin(angle),
      },
    };
  }

  global.MadBardsCannonLayout = Object.freeze({
    barrelLength: BARREL_LENGTH,
    barrelCenterY: BARREL_CENTER_Y,
    projectileRadius: PROJECTILE_RADIUS,
    getPose,
  });
})(window);
