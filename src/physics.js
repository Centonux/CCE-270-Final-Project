(function (global) {
  const SCALE = 36;
  const GRAVITY_FEET_PER_SECOND_SQUARED = 32.2;
  const BUILD_AREA_WIDTH = 20 * SCALE;
  const ORIGIN_X = BUILD_AREA_WIDTH / 2;
  const GROUND_Y = 20 * SCALE + 10;
  const STEP_MS = 1000 / 60;
  const MATERIAL_DENSITY = { wood: 0.0007, brick: 0.0013, iron: 0.002 };
  const MATERIAL_JOINT_STRENGTH = { wood: 55, brick: 110, iron: 190 };
  const MATERIAL_FRACTURE_RESISTANCE = { wood: 70, brick: 140, iron: 240 };
  const STRUCTURE_COLLISION_CATEGORY = 0x0001;
  const DEBRIS_COLLISION_CATEGORY = 0x0002;
  const TROUBADOUR_COLLISION_CATEGORY = 0x0004;
  const PROJECTILE_COLLISION_CATEGORY = 0x0008;
  const TROUBADOUR_MAX_HEALTH = global.TowerSiege.troubadourMaxHealth;
  const troubadourLayout = global.MadBardsTroubadourLayout;

  function toScreen(point) {
    return {
      x: ORIGIN_X + point.x * SCALE,
      y: GROUND_Y - point.y * SCALE,
    };
  }

  function fromScreen(point) {
    return {
      x: (point.x - ORIGIN_X) / SCALE,
      y: (GROUND_Y - point.y) / SCALE,
    };
  }

  function toWorld(point, offset) {
    const screenPoint = toScreen(point);
    return { x: screenPoint.x + offset.x, y: screenPoint.y + offset.y };
  }

  function fromWorld(point, offset) {
    return fromScreen({ x: point.x - offset.x, y: point.y - offset.y });
  }

  function constraintOffset(body, point) {
    return { x: point.x - body.position.x, y: point.y - body.position.y };
  }

  function constraintWorldPoint(body, offset) {
    return { x: body.position.x + offset.x, y: body.position.y + offset.y };
  }

  function maxTowerHeight(bodies, verticalOffset) {
    let highest = 0;
    for (const body of bodies.values()) {
      const verticalExtent = (
        Math.abs(Math.sin(body.angle)) * body.plugin.physicsWidth
        + Math.abs(Math.cos(body.angle)) * body.plugin.physicsHeight
      ) / 2 / SCALE;
      highest = Math.max(
        highest,
        (GROUND_Y + verticalOffset - body.position.y) / SCALE + verticalExtent,
      );
    }
    return highest;
  }

  function createShot(
    player,
    shooterIndex,
    angleDegrees,
    power,
    massMultiplier = 1,
    onFrame,
    onComplete,
    targetOffset,
  ) {
    // Keep the original public signature working for existing callers while
    // allowing the optional mass multiplier used by large shots.
    if (typeof massMultiplier === "function") {
      targetOffset = onComplete;
      onComplete = onFrame;
      onFrame = massMultiplier;
      massMultiplier = 1;
    }
    const Matter = global.Matter;
    if (!Matter) {
      throw new Error("Matter.js is required to simulate a cannon shot.");
    }

    const screenOffset = targetOffset || { x: 0, y: 0 };
    if (!Number.isFinite(screenOffset.x) || !Number.isFinite(screenOffset.y)) {
      throw new Error("The defender's arena position must be finite.");
    }

    const engine = Matter.Engine.create({
      enableSleeping: false,
      positionIterations: 8,
      velocityIterations: 6,
      constraintIterations: 6,
    });
    engine.gravity.x = 0;
    engine.gravity.y = GRAVITY_FEET_PER_SECOND_SQUARED;
    engine.gravity.scale = SCALE / 1_000_000;

    const members = player.tower;
    const memberById = new Map(members.map((member) => [member.id, member]));
    const bodies = new Map();
    const debrisBodies = new Map();
    const initialGroup = Matter.Body.nextGroup(true);
    const compositeItems = [];

    for (const member of members) {
      const screenCenter = toWorld(member.center, screenOffset);
      const width = member.length * SCALE;
      const height = member.thickness * SCALE;
      const body = Matter.Bodies.rectangle(
        screenCenter.x,
        screenCenter.y,
        width,
        height,
        {
          angle: -member.angle,
          density: MATERIAL_DENSITY[member.material] || MATERIAL_DENSITY.wood,
          friction: 0.75,
          frictionStatic: 0.9,
          restitution: 0.04,
          collisionFilter: {
            group: initialGroup,
            category: STRUCTURE_COLLISION_CATEGORY,
            mask: STRUCTURE_COLLISION_CATEGORY
              | TROUBADOUR_COLLISION_CATEGORY
              | PROJECTILE_COLLISION_CATEGORY,
          },
          label: `member:${member.id}`,
        },
      );
      body.plugin = {
        memberId: member.id,
        physicsWidth: width,
        physicsHeight: height,
        damage: Math.max(0, Math.min(1, member.damage || 0)),
      };
      bodies.set(member.id, body);
      compositeItems.push(body);
    }

    const sourceGround = Matter.Bodies.rectangle(ORIGIN_X, GROUND_Y + 3, BUILD_AREA_WIDTH, 6, {
      isStatic: true,
      friction: 0.9,
      label: "ground:shooter",
    });
    const defenderGround = Matter.Bodies.rectangle(
      screenOffset.x + ORIGIN_X,
      GROUND_Y + screenOffset.y + 3,
      BUILD_AREA_WIDTH,
      6,
      {
        isStatic: true,
        friction: 0.9,
        label: "ground:defender",
      },
    );
    compositeItems.push(sourceGround, defenderGround);

    const defenderIndex = 1 - shooterIndex;
    const troubadourAngle = Number.isFinite(player.troubadourAngle)
      ? player.troubadourAngle
      : 0;
    const troubadourPose = troubadourLayout.getPose(
      defenderIndex,
      player.troubadourPosition,
      troubadourAngle,
    );
    const troubadourCenter = {
      x: troubadourPose.center.x + screenOffset.x,
      y: troubadourPose.center.y + screenOffset.y,
    };
    const troubadour = Matter.Bodies.rectangle(
      troubadourCenter.x,
      troubadourCenter.y,
      troubadourPose.sensor.width,
      troubadourPose.sensor.height,
      {
        angle: -troubadourAngle,
        density: 0.00008,
        friction: 0.85,
        frictionStatic: 0.95,
        frictionAir: 0.025,
        restitution: 0.02,
        collisionFilter: {
          category: TROUBADOUR_COLLISION_CATEGORY,
          mask: STRUCTURE_COLLISION_CATEGORY
            | DEBRIS_COLLISION_CATEGORY
            | PROJECTILE_COLLISION_CATEGORY,
        },
        label: "troubadour",
      },
    );
    compositeItems.push(troubadour);
    const visualTroubadourCenterOffset = (troubadourPose.image.height
      - troubadourPose.sensor.height) / 2;
    const projectileTarget = Matter.Bodies.rectangle(
      troubadourCenter.x - Math.sin(troubadourAngle) * visualTroubadourCenterOffset,
      troubadourCenter.y - Math.cos(troubadourAngle) * visualTroubadourCenterOffset,
      troubadourPose.image.width,
      troubadourPose.image.height,
      {
        angle: -troubadourAngle,
        isStatic: true,
        isSensor: true,
        label: "troubadour-projectile-target",
      },
    );

    const activeConnections = [];
    for (const joint of player.joints) {
      const bodyA = bodies.get(joint.memberIds[0]);
      const bodyB = bodies.get(joint.memberIds[1]);
      if (!bodyA || !bodyB) {
        continue;
      }
      const anchor = toWorld(joint.point, screenOffset);
      const constraint = Matter.Constraint.create({
        bodyA,
        bodyB,
        pointA: constraintOffset(bodyA, anchor),
        pointB: constraintOffset(bodyB, anchor),
        length: 0,
        stiffness: 0.96,
        damping: 0.12,
        label: `pinned:${joint.id}`,
      });
      activeConnections.push({
        id: joint.id,
        type: "pinned",
        memberIds: joint.memberIds,
        source: joint,
        constraint,
      });
      compositeItems.push(constraint);
    }

    const projectileDirection = shooterIndex === 0 ? 1 : -1;
    const cannonPose = global.MadBardsCannonLayout.getPose(shooterIndex, angleDegrees);
    const projectile = Matter.Bodies.circle(
      cannonPose.launch.x,
      cannonPose.launch.y,
      global.MadBardsCannonLayout.projectileRadius,
      {
        density: 0.0014 * massMultiplier,
        friction: 0.25,
        frictionAir: 0,
        restitution: 0.16,
        collisionFilter: {
          category: PROJECTILE_COLLISION_CATEGORY,
          mask: STRUCTURE_COLLISION_CATEGORY
            | DEBRIS_COLLISION_CATEGORY
            | TROUBADOUR_COLLISION_CATEGORY,
        },
        label: "cannonball",
      },
    );
    const targetAimX = ORIGIN_X - projectileDirection * 40;
    const arenaAimRange = Math.abs(
      screenOffset.x + targetAimX - cannonPose.launch.x,
    );
    const radians = angleDegrees * Math.PI / 180;
    const aimHeight = (
      screenOffset.y + cannonPose.projectile.y - cannonPose.launch.y
    );
    const trajectoryDenominator = 2 * Math.cos(radians) ** 2
      * (arenaAimRange * Math.tan(radians) + aimHeight);
    if (arenaAimRange <= 0 || trajectoryDenominator <= 0) {
      throw new Error("The cannonball's target range cannot be zero.");
    }
    const targetSpeed = Math.sqrt(
      GRAVITY_FEET_PER_SECOND_SQUARED * SCALE * arenaAimRange ** 2
      / trajectoryDenominator,
    );
    const speed = targetSpeed * (0.9 + power * 0.003);
    const launchGravityCorrection = (
      engine.gravity.y * engine.gravity.scale * STEP_MS * STEP_MS
    );
    Matter.Body.setVelocity(projectile, {
      x: projectileDirection * speed * Math.cos(radians) / 60,
      y: -speed * Math.sin(radians) / 60 - launchGravityCorrection,
    });
    compositeItems.push(projectile);
    Matter.Composite.add(engine.world, compositeItems);

    const brokenIds = new Set();
    const fracturedIds = new Set();
    let projectileRemoved = false;
    let shotElapsed = 0;
    let stableElapsed = 0;
    let collapsedElapsed = 0;
    let troubadourHealth = Number.isInteger(player.troubadourHealth)
      ? Math.max(0, Math.min(TROUBADOUR_MAX_HEALTH, player.troubadourHealth))
      : TROUBADOUR_MAX_HEALTH;
    let troubadourKilled = troubadourHealth === 0;
    const damagedTroubadourBodies = new Set();
    const maximumHeightAboveTroubadour = new Map(
      [...bodies.entries()].map(([id, body]) => [
        id,
        (troubadour.position.y - body.position.y) / SCALE,
      ]),
    );
    let accumulator = 0;
    let previousTime = null;
    let completed = false;
    let animationFrame = null;
    const startingHeight = maxTowerHeight(bodies, screenOffset.y);

    function reassignCollisionGroups() {
      const neighbors = new Map([...bodies.keys()].map((id) => [id, new Set()]));
      for (const connection of activeConnections) {
        const [first, second] = connection.memberIds;
        if (neighbors.has(first) && neighbors.has(second)) {
          neighbors.get(first).add(second);
          neighbors.get(second).add(first);
        }
      }
      const visited = new Set();
      for (const id of bodies.keys()) {
        if (visited.has(id)) {
          continue;
        }
        const group = Matter.Body.nextGroup(true);
        const stack = [id];
        visited.add(id);
        while (stack.length) {
          const current = stack.pop();
          bodies.get(current).collisionFilter.group = group;
          for (const neighbor of neighbors.get(current)) {
            if (!visited.has(neighbor)) {
              visited.add(neighbor);
              stack.push(neighbor);
            }
          }
        }
      }
    }

    function breakConnectionForImpact(memberId, impact) {
      const candidates = activeConnections
        .filter((connection) => connection.memberIds.includes(memberId))
        .filter((connection) => {
          const material = memberById.get(memberId).material;
          return impact >= (
            MATERIAL_JOINT_STRENGTH[material] || MATERIAL_JOINT_STRENGTH.wood
          );
        });
      if (!candidates.length) {
        return;
      }
      const weakest = candidates[0];
      Matter.Composite.remove(engine.world, weakest.constraint);
      activeConnections.splice(activeConnections.indexOf(weakest), 1);
      brokenIds.add(weakest.id);
      reassignCollisionGroups();
    }

    function fractureMember(memberId, impactPoint, relativeVelocity) {
      const body = bodies.get(memberId);
      const member = memberById.get(memberId);
      if (!body || !member) {
        return;
      }
      for (let index = activeConnections.length - 1; index >= 0; index -= 1) {
        const connection = activeConnections[index];
        if (connection.memberIds.includes(memberId)) {
          Matter.Composite.remove(engine.world, connection.constraint);
          activeConnections.splice(index, 1);
          brokenIds.add(connection.id);
        }
      }
      Matter.Composite.remove(engine.world, body);
      bodies.delete(memberId);
      fracturedIds.add(memberId);

      const axis = { x: Math.cos(body.angle), y: Math.sin(body.angle) };
      const normal = { x: -axis.y, y: axis.x };
      const impactOffset = {
        x: impactPoint.x - body.position.x,
        y: impactPoint.y - body.position.y,
      };
      const alongAxis = Math.max(
        -body.plugin.physicsWidth * 0.35,
        Math.min(
          body.plugin.physicsWidth * 0.35,
          impactOffset.x * axis.x + impactOffset.y * axis.y,
        ),
      );
      const fractureCenter = {
        x: body.position.x + axis.x * alongAxis,
        y: body.position.y + axis.y * alongAxis,
      };
      const spread = Math.max(1.5, Math.min(
        4,
        Matter.Vector.magnitude(relativeVelocity) * 0.15,
      ));
      const pieces = [
        { length: 0.32, offset: -0.2, side: -2, angle: -0.32, kickX: -0.7, kickY: -0.7, spin: -0.24 },
        { length: 0.36, offset: 0.08, side: 3, angle: 0.24, kickX: 0.75, kickY: -0.55, spin: 0.28 },
        { length: 0.22, offset: 0.34, side: -1, angle: -0.52, kickX: 0.1, kickY: -0.95, spin: 0.38 },
      ];
      pieces.forEach((piece, index) => {
        const width = Math.max(8, body.plugin.physicsWidth * piece.length);
        const height = Math.max(3, body.plugin.physicsHeight * 0.8);
        const id = `splinter-${memberId}-${fracturedIds.size}-${index + 1}`;
        const center = {
          x: fractureCenter.x
            + axis.x * body.plugin.physicsWidth * piece.offset
            + normal.x * piece.side,
          y: fractureCenter.y
            + axis.y * body.plugin.physicsWidth * piece.offset
            + normal.y * piece.side,
        };
        const splinter = Matter.Bodies.rectangle(center.x, center.y, width, height, {
          angle: body.angle + piece.angle,
          density: MATERIAL_DENSITY[member.material] || MATERIAL_DENSITY.wood,
          friction: 0.8,
          frictionStatic: 0.95,
          restitution: 0.06,
          collisionFilter: {
            category: DEBRIS_COLLISION_CATEGORY,
            mask: STRUCTURE_COLLISION_CATEGORY
              | TROUBADOUR_COLLISION_CATEGORY
              | PROJECTILE_COLLISION_CATEGORY,
          },
          label: `splinter:${id}`,
        });
        splinter.plugin = {
          debrisId: id,
          physicsWidth: width,
          physicsHeight: height,
          material: member.material,
        };
        Matter.Body.setVelocity(splinter, {
          x: body.velocity.x * 0.25 + relativeVelocity.x * 0.12 + spread * piece.kickX,
          y: body.velocity.y * 0.25 + relativeVelocity.y * 0.12 + spread * piece.kickY,
        });
        Matter.Body.setAngularVelocity(splinter, body.angularVelocity + piece.spin);
        debrisBodies.set(id, splinter);
        Matter.Composite.add(engine.world, splinter);
      });
      reassignCollisionGroups();
    }

    function applyImpactDamage(memberId, impact) {
      const body = bodies.get(memberId);
      const member = memberById.get(memberId);
      if (!body || !member) {
        return;
      }
      const resistance = MATERIAL_FRACTURE_RESISTANCE[member.material]
        || MATERIAL_FRACTURE_RESISTANCE.wood;
      body.plugin.damage = Math.min(1, body.plugin.damage + impact / resistance);
      if (body.plugin.damage >= 1) {
        return true;
      }
      return false;
    }

    function checkTroubadourCollision(pair) {
      if (pair.bodyA !== troubadour && pair.bodyB !== troubadour) {
        return;
      }
      const otherBody = pair.bodyA === troubadour ? pair.bodyB : pair.bodyA;
      const memberId = otherBody.plugin && otherBody.plugin.memberId;
      const member = memberId ? memberById.get(memberId) : null;
      const isLooseMember = member
        && !activeConnections.some((connection) => connection.memberIds.includes(memberId));
      const isQualifyingMemberFall = isLooseMember
        && (member.material === "iron" || member.material === "brick")
        && otherBody.velocity.y > 0
        && maximumHeightAboveTroubadour.get(memberId) >= 8;
      if (
        !troubadourKilled
        && !damagedTroubadourBodies.has(otherBody.id)
        && (otherBody === projectile || isQualifyingMemberFall)
      ) {
        damagedTroubadourBodies.add(otherBody.id);
        troubadourHealth = Math.max(0, troubadourHealth - 1);
        troubadourKilled = troubadourHealth === 0;
      }
    }

    function checkProjectileVisualCollision() {
      if (projectileRemoved || troubadourKilled || damagedTroubadourBodies.has(projectile.id)) {
        return;
      }
      const offset = (troubadourPose.image.height - troubadourPose.sensor.height) / 2;
      Matter.Body.setPosition(projectileTarget, {
        x: troubadour.position.x - Math.sin(troubadour.angle) * offset,
        y: troubadour.position.y - Math.cos(troubadour.angle) * offset,
      });
      Matter.Body.setAngle(projectileTarget, troubadour.angle);
      const collision = Matter.Collision.collides(projectile, projectileTarget);
      if (collision && collision.collided) {
        damagedTroubadourBodies.add(projectile.id);
        troubadourHealth = Math.max(0, troubadourHealth - 1);
        troubadourKilled = troubadourHealth === 0;
      }
    }

    Matter.Events.on(engine, "collisionStart", (event) => {
      for (const pair of event.pairs) {
        checkTroubadourCollision(pair);
        let hitBody = null;
        if (pair.bodyA === projectile) {
          hitBody = pair.bodyB;
        } else if (pair.bodyB === projectile) {
          hitBody = pair.bodyA;
        }
        if (!hitBody || !hitBody.plugin || !hitBody.plugin.memberId) {
          continue;
        }
        const hitMember = memberById.get(hitBody.plugin.memberId);
        if (!hitMember) {
          continue;
        }
        const relativeVelocity = Matter.Vector.sub(projectile.velocity, hitBody.velocity);
        const impact = projectile.mass * Matter.Vector.magnitude(relativeVelocity) * 60;
        const fractured = applyImpactDamage(hitMember.id, impact);
        if (fractured) {
          const supports = pair.collision && pair.collision.supports;
          const impactPoint = supports && supports.length ? supports[0] : hitBody.position;
          fractureMember(hitMember.id, impactPoint, relativeVelocity);
          continue;
        }
        breakConnectionForImpact(hitMember.id, impact);
      }
    });
    Matter.Events.on(engine, "collisionActive", (event) => {
      for (const pair of event.pairs) {
        checkTroubadourCollision(pair);
      }
    });

    function connectionPoint(connection) {
      const bodyA = connection.constraint.bodyA;
      const bodyB = connection.constraint.bodyB;
      const pointA = constraintWorldPoint(bodyA, connection.constraint.pointA);
      const pointB = constraintWorldPoint(bodyB, connection.constraint.pointB);
      return { x: (pointA.x + pointB.x) / 2, y: (pointA.y + pointB.y) / 2 };
    }

    function snapshot() {
      const memberStates = [...bodies.entries()].map(([id, body]) => ({
        id,
        center: fromWorld(body.position, screenOffset),
        angle: -body.angle,
        damage: body.plugin.damage,
      }));
      const jointStates = activeConnections
        .filter((connection) => connection.type === "pinned")
        .map((connection) => ({
          ...connection.source,
          point: fromWorld(connectionPoint(connection), screenOffset),
        }));
      const debrisStates = [...debrisBodies.entries()].map(([id, body]) => ({
        id,
        center: fromWorld(body.position, screenOffset),
        angle: -body.angle,
        length: body.plugin.physicsWidth / SCALE,
        thickness: body.plugin.physicsHeight / SCALE,
        material: body.plugin.material,
      }));
      const troubadourFeet = {
        x: troubadour.position.x - Math.sin(troubadour.angle) * troubadourPose.sensor.height / 2,
        y: troubadour.position.y + Math.cos(troubadour.angle) * troubadourPose.sensor.height / 2,
      };
      return {
        members: memberStates,
        joints: jointStates,
        debris: debrisStates,
        projectile: projectileRemoved ? null : { x: projectile.position.x, y: projectile.position.y },
        troubadourPosition: fromWorld(troubadourFeet, screenOffset),
        troubadourAngle: -troubadour.angle,
        troubadourHealth,
        troubadourKilled,
      };
    }

    function complete() {
      if (completed) {
        return;
      }
      completed = true;
      if (animationFrame !== null) {
        global.cancelAnimationFrame(animationFrame);
      }
      const finalFrame = snapshot();
      const tower = finalFrame.members.map((dynamic) => ({
        ...memberById.get(dynamic.id),
        center: dynamic.center,
        angle: dynamic.angle,
        damage: dynamic.damage,
      }));
      const towerCollapsed = collapsedElapsed >= 2;
      onComplete({
        tower,
        joints: finalFrame.joints,
        debris: finalFrame.debris,
        brokenJoints: brokenIds.size,
        fracturedMembers: fracturedIds.size,
        towerCollapsed,
        troubadourPosition: finalFrame.troubadourPosition,
        troubadourAngle: finalFrame.troubadourAngle,
        troubadourHealth: finalFrame.troubadourHealth,
        troubadourKilled,
        killedPlayerIndices: troubadourKilled ? [defenderIndex] : [],
      });
    }

    function step(timestamp) {
      if (completed) {
        return;
      }
      if (previousTime === null) {
        previousTime = timestamp;
      }
      accumulator += Math.min(timestamp - previousTime, 100);
      previousTime = timestamp;
      while (accumulator >= STEP_MS) {
        for (const [id, body] of bodies) {
          maximumHeightAboveTroubadour.set(
            id,
            Math.max(
              maximumHeightAboveTroubadour.get(id) || -Infinity,
              (troubadour.position.y - body.position.y) / SCALE,
            ),
          );
        }
        Matter.Engine.update(engine, STEP_MS);
        checkProjectileVisualCollision();
        accumulator -= STEP_MS;
        shotElapsed += STEP_MS / 1000;

        if (!projectileRemoved && (
          projectile.position.x < Math.min(0, screenOffset.x) - 24
          || projectile.position.x > Math.max(
            BUILD_AREA_WIDTH,
            screenOffset.x + BUILD_AREA_WIDTH,
          ) + 24
          || projectile.position.y > GROUND_Y + 60
          || shotElapsed >= 5
        )) {
          projectileRemoved = true;
          Matter.Composite.remove(engine.world, projectile);
        }

        const quiet = [...bodies.values(), ...debrisBodies.values(), troubadour].every((body) => (
          Matter.Vector.magnitude(body.velocity) < 0.24
          && Math.abs(body.angularVelocity) < 0.012
        ));
        if (projectileRemoved && quiet) {
          stableElapsed += STEP_MS / 1000;
          if (maxTowerHeight(bodies, screenOffset.y) < startingHeight / 2) {
            collapsedElapsed += STEP_MS / 1000;
          } else {
            collapsedElapsed = 0;
          }
        } else {
          stableElapsed = 0;
          collapsedElapsed = 0;
        }

        if (collapsedElapsed >= 2 || (stableElapsed >= 1 && collapsedElapsed === 0) || shotElapsed >= 10) {
          complete();
          return;
        }
      }
      onFrame(snapshot());
      animationFrame = global.requestAnimationFrame(step);
    }

    reassignCollisionGroups();
    onFrame(snapshot());
    animationFrame = global.requestAnimationFrame(step);
    return {
      stop() {
        if (!completed) {
          completed = true;
          global.cancelAnimationFrame(animationFrame);
          Matter.Engine.clear(engine);
          Matter.Composite.clear(engine.world, false, true);
        }
      },
    };
  }

  global.MadBardsPhysics = { createShot };
})(window);
