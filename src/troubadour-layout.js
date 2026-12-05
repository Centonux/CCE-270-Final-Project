(function (global) {
  const ORIGIN_X = 360;
  const GROUND_Y = 730;
  const SCALE = 36;
  const OFFSET = 2.2;
  const CHARACTER_SCALE = 3;
  const IMAGE_WIDTH = 48 * CHARACTER_SCALE;
  const IMAGE_HEIGHT = 62 * CHARACTER_SCALE;
  const SENSOR_WIDTH = 22 * CHARACTER_SCALE;
  const SENSOR_HEIGHT = 38 * CHARACTER_SCALE;
  const BUILD_AREA_LEFT = -10;
  const BUILD_AREA_RIGHT = 10;
  const BUILD_AREA_TOP = 20;
  const BUILD_AREA_BOTTOM = 0;

  function getStartingPosition(playerIndex) {
    const side = playerIndex === 0 ? 1 : -1;
    return { x: side * OFFSET, y: 0 };
  }

  function getImageBounds(position, angle) {
    const feet = {
      x: ORIGIN_X + position.x * SCALE,
      y: GROUND_Y - position.y * SCALE,
    };
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const corners = [
      [-IMAGE_WIDTH / 2, -IMAGE_HEIGHT],
      [IMAGE_WIDTH / 2, -IMAGE_HEIGHT],
      [-IMAGE_WIDTH / 2, 0],
      [IMAGE_WIDTH / 2, 0],
    ].map(([x, y]) => ({
      x: feet.x + x * cosine + y * sine,
      y: feet.y - x * sine + y * cosine,
    }));
    return {
      left: Math.min(...corners.map((point) => point.x)),
      right: Math.max(...corners.map((point) => point.x)),
      top: Math.min(...corners.map((point) => point.y)),
      bottom: Math.max(...corners.map((point) => point.y)),
    };
  }

  function constrainPosition(position, angle = 0) {
    if (
      !position
      || !Number.isFinite(position.x)
      || !Number.isFinite(position.y)
      || !Number.isFinite(angle)
    ) {
      return null;
    }
    const bounds = getImageBounds(position, angle);
    const left = ORIGIN_X + BUILD_AREA_LEFT * SCALE;
    const right = ORIGIN_X + BUILD_AREA_RIGHT * SCALE;
    const top = GROUND_Y - BUILD_AREA_TOP * SCALE;
    const bottom = GROUND_Y - BUILD_AREA_BOTTOM * SCALE;
    const shiftX = bounds.left < left
      ? left - bounds.left
      : bounds.right > right
        ? right - bounds.right
        : 0;
    const shiftY = bounds.top < top
      ? top - bounds.top
      : bounds.bottom > bottom
        ? bottom - bounds.bottom
        : 0;
    return {
      x: position.x + shiftX / SCALE,
      y: position.y - shiftY / SCALE,
    };
  }

  function getPose(playerIndex, position = getStartingPosition(playerIndex), angle = 0) {
    const constrainedPosition = constrainPosition(position, angle);
    if (!constrainedPosition) {
      throw new Error("A finite troubadour position is required.");
    }
    if (!Number.isFinite(angle)) {
      throw new Error("A finite troubadour angle is required.");
    }
    const side = playerIndex === 0 ? 1 : -1;
    const feet = {
      x: ORIGIN_X + constrainedPosition.x * SCALE,
      y: GROUND_Y - constrainedPosition.y * SCALE,
    };
    return {
      center: {
        x: feet.x - Math.sin(angle) * SENSOR_HEIGHT / 2,
        y: feet.y - Math.cos(angle) * SENSOR_HEIGHT / 2,
      },
      feet,
      angle,
      facing: side,
      image: {
        x: -IMAGE_WIDTH / 2,
        y: -IMAGE_HEIGHT,
        width: IMAGE_WIDTH,
        height: IMAGE_HEIGHT,
      },
      sensor: {
        width: SENSOR_WIDTH,
        height: SENSOR_HEIGHT,
      },
    };
  }

  global.MadBardsTroubadourLayout = Object.freeze({
    constrainPosition,
    getPose,
    getStartingPosition,
  });
})(window);
