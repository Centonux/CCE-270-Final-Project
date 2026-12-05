(function (global) {
  const BUILD_AREA_WIDTH = 20 * 36;
  const GROUND_Y = 20 * 36 + 10;
  const BARREL_LENGTH = 72;
  const BARREL_CENTER_Y = -8;
  const CANNON_INSET = 46;
  const CANNON_INNER_INSET = 110;
  const CANNON_HEIGHT = 34;
  const WHEEL_OFFSET_X = 30;
  const WHEEL_OFFSET_Y = 16;
  const PROJECTILE_RADIUS = 7.5;

  function getPose(shooterIndex, angleDegrees) {
    const direction = shooterIndex === 0 ? 1 : -1;
    const angle = angleDegrees * Math.PI / 180;
    const cannonPivot = {
      x: direction > 0
        ? BUILD_AREA_WIDTH - CANNON_INNER_INSET
        : CANNON_INNER_INSET,
      y: GROUND_Y - CANNON_HEIGHT,
    };
    const targetPivot = {
      x: direction > 0 ? CANNON_INSET : BUILD_AREA_WIDTH - CANNON_INSET,
      y: cannonPivot.y,
    };

    function muzzleAt(pivot) {
      return {
        x: pivot.x + direction * (
          BARREL_LENGTH * Math.cos(angle) + BARREL_CENTER_Y * Math.sin(angle)
        ),
        y: pivot.y - BARREL_LENGTH * Math.sin(angle) + BARREL_CENTER_Y * Math.cos(angle),
      };
    }

    const muzzle = muzzleAt(cannonPivot);
    const projectileMuzzle = muzzleAt(targetPivot);
    const launchOffset = PROJECTILE_RADIUS + 1;
    const launch = {
      x: muzzle.x + direction * launchOffset * Math.cos(angle),
      y: muzzle.y - launchOffset * Math.sin(angle),
    };
    return {
      direction,
      pivot: cannonPivot,
      muzzle,
      launch,
      projectile: {
        x: projectileMuzzle.x + direction * launchOffset * Math.cos(angle),
        y: projectileMuzzle.y - launchOffset * Math.sin(angle),
      },
    };
  }

  global.MadBardsCannonLayout = Object.freeze({
    barrelLength: BARREL_LENGTH,
    barrelCenterY: BARREL_CENTER_Y,
    wheelOffsetX: WHEEL_OFFSET_X,
    wheelOffsetY: WHEEL_OFFSET_Y,
    projectileRadius: PROJECTILE_RADIUS,
    getPose,
  });
})(window);
