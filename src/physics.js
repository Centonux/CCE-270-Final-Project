(function (global) {
  const SCALE = 36;
  const ORIGIN_X = 120;
  const GROUND_Y = 160;
  const STEP_MS = 1000 / 60;
  const MATERIAL_DENSITY = { wood: 0.0007, brick: 0.0013, steel: 0.002 };
  const MATERIAL_STRENGTH = { wood: 55, brick: 110, steel: 190 };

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

  function constraintOffset(body, point) {
    return { x: point.x - body.position.x, y: point.y - body.position.y };
  }

  function constraintWorldPoint(body, offset) {
    return { x: body.position.x + offset.x, y: body.position.y + offset.y };
  }

  function maxTowerHeight(bodies) {
    let highest = 0;
    for (const body of bodies.values()) {
      const verticalExtent = (
        Math.abs(Math.sin(body.angle)) * body.plugin.physicsWidth
        + Math.abs(Math.cos(body.angle)) * body.plugin.physicsHeight
      ) / 2 / SCALE;
      highest = Math.max(highest, (GROUND_Y - body.position.y) / SCALE + verticalExtent);
    }
    return highest;
  }

  function createShot(player, shooterIndex, angleDegrees, power, onFrame, onComplete) {
    const Matter = global.Matter;
    if (!Matter) {
      throw new Error("Matter.js is required to simulate a cannon shot.");
    }

    const engine = Matter.Engine.create({
      enableSleeping: false,
      positionIterations: 8,
      velocityIterations: 6,
      constraintIterations: 6,
    });
    engine.gravity.x = 0;
    engine.gravity.y = 9.81;
    engine.gravity.scale = SCALE / 1_000_000;

    const members = player.tower.filter((member) => member.type !== "brace");
    const memberById = new Map(members.map((member) => [member.id, member]));
    const bodies = new Map();
    const initialGroup = Matter.Body.nextGroup(true);
    const compositeItems = [];

    for (const member of members) {
      const screenCenter = toScreen(member.center);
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
          collisionFilter: { group: initialGroup },
          label: `member:${member.id}`,
        },
      );
      body.plugin = { memberId: member.id, physicsWidth: width, physicsHeight: height };
      bodies.set(member.id, body);
      compositeItems.push(body);
    }

    const ground = Matter.Bodies.rectangle(ORIGIN_X, GROUND_Y + 3, 400, 6, {
      isStatic: true,
      friction: 0.9,
      label: "ground",
    });
    compositeItems.push(ground);

    const activeConnections = [];
    for (const joint of player.joints) {
      const bodyA = bodies.get(joint.memberIds[0]);
      const bodyB = bodies.get(joint.memberIds[1]);
      if (!bodyA || !bodyB) {
        continue;
      }
      const anchor = toScreen(joint.point);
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

    const braceAnchors = new Map();
    for (const brace of player.tower.filter((member) => member.type === "brace")) {
      const bodyA = bodies.get(brace.startMemberId);
      const bodyB = bodies.get(brace.endMemberId);
      if (!bodyA || !bodyB) {
        continue;
      }
      const start = toScreen(brace.start);
      const end = toScreen(brace.end);
      const pointA = constraintOffset(bodyA, start);
      const pointB = constraintOffset(bodyB, end);
      const constraint = Matter.Constraint.create({
        bodyA,
        bodyB,
        pointA,
        pointB,
        length: Math.hypot(end.x - start.x, end.y - start.y),
        stiffness: 0.98,
        damping: 0.08,
        label: `brace:${brace.id}`,
      });
      activeConnections.push({
        id: brace.id,
        type: "brace",
        memberIds: [brace.startMemberId, brace.endMemberId],
        source: brace,
        constraint,
      });
      braceAnchors.set(brace.id, { bodyA, bodyB, pointA, pointB });
      compositeItems.push(constraint);
    }

    const projectileDirection = shooterIndex === 0 ? 1 : -1;
    const projectile = Matter.Bodies.circle(
      projectileDirection > 0 ? 4 : 236,
      GROUND_Y - 30,
      6,
      {
        density: 0.0014,
        friction: 0.25,
        restitution: 0.16,
        label: "cannonball",
      },
    );
    const speed = 180 + power * 7.5;
    const radians = angleDegrees * Math.PI / 180;
    Matter.Body.setVelocity(projectile, {
      x: projectileDirection * speed * Math.cos(radians) / 60,
      y: -speed * Math.sin(radians) / 60,
    });
    compositeItems.push(projectile);
    Matter.Composite.add(engine.world, compositeItems);

    const brokenIds = new Set();
    let projectileRemoved = false;
    let shotElapsed = 0;
    let stableElapsed = 0;
    let defeatedElapsed = 0;
    let accumulator = 0;
    let previousTime = null;
    let completed = false;
    let animationFrame = null;
    const startingHeight = maxTowerHeight(bodies);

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
          const material = connection.type === "brace"
            ? connection.source.material
            : memberById.get(memberId).material;
          return impact >= (MATERIAL_STRENGTH[material] || MATERIAL_STRENGTH.wood);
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

    Matter.Events.on(engine, "collisionStart", (event) => {
      for (const pair of event.pairs) {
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
        const impulse = projectile.mass * Matter.Vector.magnitude(projectile.velocity) * 60;
        breakConnectionForImpact(hitMember.id, impulse);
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
        center: fromScreen(body.position),
        angle: -body.angle,
      }));
      const braceStates = activeConnections
        .filter((connection) => connection.type === "brace")
        .map((connection) => {
          const anchors = braceAnchors.get(connection.id);
          const start = fromScreen(constraintWorldPoint(anchors.bodyA, anchors.pointA));
          const end = fromScreen(constraintWorldPoint(anchors.bodyB, anchors.pointB));
          return {
            id: connection.id,
            start,
            end,
            center: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
            length: Math.hypot(end.x - start.x, end.y - start.y),
            angle: Math.atan2(end.y - start.y, end.x - start.x),
          };
        });
      const jointStates = activeConnections
        .filter((connection) => connection.type === "pinned")
        .map((connection) => ({
          ...connection.source,
          point: fromScreen(connectionPoint(connection)),
        }));
      return {
        members: memberStates,
        braces: braceStates,
        joints: jointStates,
        projectile: projectileRemoved ? null : { x: projectile.position.x, y: projectile.position.y },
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
      const tower = player.tower
        .filter((member) => !brokenIds.has(member.id))
        .map((member) => {
          if (member.type === "brace") {
            return { ...member, ...finalFrame.braces.find((brace) => brace.id === member.id) };
          }
          const dynamic = finalFrame.members.find((item) => item.id === member.id);
          return dynamic ? { ...member, center: dynamic.center, angle: dynamic.angle } : member;
        });
      const defeated = defeatedElapsed >= 2;
      onComplete({
        tower,
        joints: finalFrame.joints,
        brokenJoints: [...brokenIds].filter((id) => !player.tower.some(
          (member) => member.type === "brace" && member.id === id,
        )).length,
        defeated,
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
        Matter.Engine.update(engine, STEP_MS);
        accumulator -= STEP_MS;
        shotElapsed += STEP_MS / 1000;

        if (!projectileRemoved && (
          projectile.position.x < -24
          || projectile.position.x > 264
          || projectile.position.y > 220
          || shotElapsed >= 5
        )) {
          projectileRemoved = true;
          Matter.Composite.remove(engine.world, projectile);
        }

        const quiet = [...bodies.values()].every((body) => (
          Matter.Vector.magnitude(body.velocity) < 0.24
          && Math.abs(body.angularVelocity) < 0.012
        ));
        if (projectileRemoved && quiet) {
          stableElapsed += STEP_MS / 1000;
          if (maxTowerHeight(bodies) < startingHeight / 2) {
            defeatedElapsed += STEP_MS / 1000;
          } else {
            defeatedElapsed = 0;
          }
        } else {
          stableElapsed = 0;
          defeatedElapsed = 0;
        }

        if (defeatedElapsed >= 2 || (stableElapsed >= 1 && defeatedElapsed === 0) || shotElapsed >= 10) {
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
