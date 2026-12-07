// ============================================================================
//  CHAPTER 2: THE SPRINKLE RIVER
//  Where the portal drops Isla and Mischa: a candy meadow of lollipop trees,
//  candy-floss trees, gumdrops and flowers. Three crossings, south to north:
//    A. The Stepping Stones over the Sprinkle River. Every word lifts the next
//       stone out of the water, and Isla hops onto it (Mischa rides on her head).
//    B. The Wobbly Bridge over the Fizzy Gorge (cliffs striped like layer cake).
//       Every word lays one plank, and Isla takes one more wobbly step.
//    C. Ferdinand's Ferry across Lemonade Lake, dodging Scribbler ink blots.
// ============================================================================
KIT.register("meadow", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, S = SWEET;
  var W = K.World("meadow"), r = C.rng(202), i, H = Math.PI / 2;
  var B0 = W.B0 = K.base({
    fog: "#ffe4f0", fogNear: 60, fogFar: 230,
    sky: { top: "#6ab8ff", mid: "#c8e8ff", bot: "#ffe0f0", sunDir: V(0.3, 0.45, -0.8), sun: "#fff6d0", sunSize: 1.1 },
    env: ["#c8e8ff", "#ffe8f4", "#a8d890"],
    light: { sky: "#fff8f0", ground: "#a8d890", hemi: 0.7, sun: "#fff4dc", sunI: 1.05, sunPos: V(-20, 45, 25), shadowR: 46 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.look = { bloom: 0.36, vig: 0.24, warm: 0.01 };

  // ---- the lay of the land
  var RA = 6, G0 = -18, G1 = -30, LAKE = -40, BX = 6, SX = -10;   // river A half-width; the gorge (z from -18 to -30); the lake shore; bridge x; stones x
  var crossedA = false, crossedB = false;
  var STONES = [];
  for (i = 0; i < 12; i++) STONES.push(V(SX + (i % 2 ? 0.85 : -0.85) + Math.sin(i * 1.3) * 0.3, 0.3, RA - 0.6 - i * (2 * RA - 1.2) / 11));
  function nearStones(x, z) { for (var k = 0; k < STONES.length; k++) { var s = STONES[k]; if (Math.hypot(x - s.x, z - s.z) < 1.15) return true; } return Math.abs(x - SX) < 1.3 && Math.abs(z) < RA + 0.3 && false; }
  function onStonePath(x, z) {   // between neighbouring stones, too, so walking across feels smooth
    if (Math.abs(z) > RA + 0.4) return false;
    for (var k = 0; k < STONES.length - 1; k++) { var a = STONES[k], b = STONES[k + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, u = C.clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1); if (Math.hypot(x - a.x - dx * u, z - a.z - dz * u) < 0.9) return true; }
    return nearStones(x, z) || (Math.abs(x - STONES[0].x) < 1 && z > STONES[0].z && z < RA + 0.4) || (Math.abs(x - STONES[11].x) < 1 && z < STONES[11].z && z > -RA - 0.4);
  }
  function deck(z) { var t = C.clamp((G0 + 0.5 - z) / (G0 - G1 - 1), 0, 1); return 0.15 - Math.sin(t * Math.PI) * 0.9; }
  W.heightAt = function (x, z) {
    if (Math.abs(z) < RA) return crossedA && onStonePath(x, z) ? 0.36 : -0.9;
    if (z < G0 + 0.5 && z > G1 - 0.5) return crossedB && Math.abs(x - BX) < 0.9 ? deck(z) : -3.4;
    if (z < LAKE) return Math.abs(x - 10) < 1.3 && z > -47.5 ? 0.45 : -0.9;
    if (z > 14) return 1.4 * Math.exp(-(x * x + (z - 30) * (z - 30)) / 90);   // the hill where the portal opens
    return 0;
  };
  W.walkable = function (x, z) {
    if (Math.abs(x) > 34 || z > 36) return false;
    if (Math.abs(z) < RA + 0.2) return crossedA && onStonePath(x, z);
    if (z < G0 + 0.4 && z > G1 - 0.4) return crossedB && Math.abs(x - BX) < 0.75;
    if (z < LAKE + 0.3) return Math.abs(x - 10) < 1.1 && z > -47.5;
    return true;
  };

  // ---- the ground: three meadows, separated by the river and the gorge
  var groundM = std("#9ae07a", { r: 1 });
  var ground = W.ground = new T.Group(); scene.add(ground);
  function meadowPatch(z0, z1, col) { var g = new T.PlaneGeometry(80, z1 - z0, 40, Math.max(2, Math.round((z1 - z0) / 2))); g.rotateX(-H); var p = g.attributes.position; for (var k = 0; k < p.count; k++) { var x = p.getX(k), z = p.getZ(k) + (z0 + z1) / 2; p.setY(k, z > 14 ? W.heightAt(x, z) : 0); } g.computeVertexNormals(); var m = mesh(g, col ? std(col, { r: 1 }) : groundM, 0, 0, (z0 + z1) / 2); m.receiveShadow = true; ground.add(m); return m; }
  W.ground = meadowPatch(RA, 60, null); meadowPatch(G0, -RA, null); meadowPatch(LAKE, G1, null);
  // the river bed and the gorge floor
  var bed = mesh(new T.PlaneGeometry(300, 2 * RA), std("#7ac8d8", { r: 1 }), 0, -0.95, 0); bed.rotation.x = -H; scene.add(bed);
  var riverA = S.water(300, 2 * RA, { deep: "#5ac8f0", shallow: "#a8f4f0", flowX: 0.35, flowZ: 0, op: 0.86 }); riverA.position.set(0, -0.12, 0); scene.add(riverA); K.tickable(W, riverA);
  var fizz = S.water(300, G0 - G1, { deep: "#d84a8a", shallow: "#f07ab0", foam: "#ffc8e4", flowX: -0.6, flowZ: 0, op: 0.95 }); fizz.position.set(0, -3.4, (G0 + G1) / 2); scene.add(fizz); K.tickable(W, fizz);
  var lake = S.water(400, 220, { deep: "#ffd86a", shallow: "#fff4a8", foam: "#ffffff", flowX: 0.05, flowZ: 0.12, op: 0.92 }); lake.position.set(0, -0.1, LAKE - 110); scene.add(lake); K.tickable(W, lake);
  var lakeBed = mesh(new T.PlaneGeometry(400, 220), std("#e8c860", { r: 1 }), 0, -1.2, LAKE - 110); lakeBed.rotation.x = -H; scene.add(lakeBed);
  // bubbles rising out of the fizzy gorge
  var bubbles = C.field({ n: 220, r: 16, y0: -3.4, y1: 0.5, size: 0.14, color: "#fff0f8", op: 0.75, vy: 0.7, wander: 0.2 }); bubbles.position.set(BX, 0, (G0 + G1) / 2); bubbles.scale.set(2.2, 1, 0.38); scene.add(bubbles); K.tickable(W, bubbles);

  var B = K.Batch({ r: 0.85 });
  // the gorge walls: striped like a layer cake (sponge, jam, cream, sponge, frosting)
  var LAYERS = ["#f4d8a8", "#ff8aa8", "#fff4ec", "#e8c088", "#ffb8d8"];
  [G0, G1].forEach(function (zEdge, side) {
    var dir = side ? -1 : 1;
    for (var L = 0; L < 5; L++) B.add(new T.BoxGeometry(300, 0.7, 1.2), V(0, -3.4 + L * 0.7 + 0.35, zEdge + dir * 0.6 - dir * 0.6 * 0), null, 1, LAYERS[L]);
    for (var k = 0; k < 60; k++) B.add(new T.SphereGeometry(0.28, 8, 6), V(-80 + k * 2.7 + r(), -0.05, zEdge - dir * 0.05), null, [1, 1.6, 1], "#ffffff");   // frosting drips over the edge
  });
  // river A banks: smooth pebbles in pastel colours
  [RA, -RA].forEach(function (zb) { for (var k = 0; k < 70; k++) { var x = -60 + k * 1.8 + r(); if (Math.abs(x - SX) < 2) continue; B.add(new T.SphereGeometry(0.3 + r() * 0.25, 10, 8), V(x, -0.08, zb + (r() - 0.5) * 0.8), null, [1.3, 0.5, 1], S.PASTEL[k % 8]); } });
  // the lake shore: a candy-stripe boardwalk and the dock
  for (var k = 0; k < 9; k++) B.add(new T.BoxGeometry(2.4, 0.16, 0.85), V(10, 0.38, LAKE + 0.3 - k * 0.95), null, 1, k % 2 ? "#f4d8b8" : "#ffe8d0");
  for (k = 0; k < 6; k++) [8.7, 11.3].forEach(function (x) { B.add(new T.CylinderGeometry(0.14, 0.14, 1.8, 8), V(x, -0.2, LAKE - k * 1.5), null, 1, k % 2 ? "#ff7aa8" : "#ffffff"); B.add(new T.SphereGeometry(0.18, 10, 8), V(x, 0.75, LAKE - k * 1.5), null, 1, "#ff7aa8"); });
  // trees, sweets and flowers everywhere it's dry
  function dry(x, z) { return Math.abs(z) > RA + 1.5 && !(z < G0 + 1.5 && z > G1 - 1.5) && z > LAKE + 1.5 && Math.abs(x - SX) > 2.5 && Math.abs(x - BX) > 2.5 && !(Math.abs(x - 10) < 3 && z < LAKE + 6); }
  var placed = 0, tries = 0;
  while (placed < 90 && tries++ < 900) {
    var tx = (r() - 0.5) * 76, tz = -38 + r() * 76; if (!dry(tx, tz) || Math.hypot(tx, tz - 30) < 6 || (Math.abs(tx) < 3 && tz > 8)) continue;
    var ty = W.heightAt(tx, tz), kind = placed % 5, s = 0.8 + r() * 0.6;
    if (kind === 0 || kind === 3) S.lollipopTree(B, tx, ty, tz, s, S.BRIGHT[placed % 8], "#ffffff");
    else if (kind === 1) S.flossTree(B, tx, ty, tz, s, S.PASTEL[(placed * 3) % 8], r);
    else if (kind === 2) S.gumdrop(B, tx, ty, tz, 1 + r(), S.BRIGHT[(placed + 3) % 8]);
    else S.mushroom(B, tx, ty, tz, 1 + r() * 0.8, S.BRIGHT[(placed * 5) % 8]);
    if (kind !== 2) K.round(W, tx, tz, 0.5 * s);
    placed++;
  }
  // a candy-cane fence along the path up from the portal hill
  for (k = 0; k < 8; k++) { S.canePost(B, -2.2, W.heightAt(-2.2, 9 + k * 3), 9 + k * 3, 1.3, k % 2 ? "#ff4a6a" : "#5ad88a"); S.canePost(B, 2.2, W.heightAt(2.2, 9 + k * 3), 9 + k * 3, 1.3, k % 2 ? "#5ab8ff" : "#ff4a6a"); }
  // far hills, pastel and round, with tiny houses on top
  [[-90, -60, 26, "#c8f0b8"], [-40, -230, 40, "#d8c8ff"], [60, -220, 46, "#ffc8e0"], [110, -40, 30, "#b8f0e0"], [-120, 40, 34, "#fff0b0"], [90, 70, 28, "#ffd8c0"], [0, 120, 36, "#c8e8ff"]].forEach(function (h) { B.add(new T.SphereGeometry(h[2], 28, 14, 0, Math.PI * 2, 0, H), V(h[0], -2, h[1]), null, [1.6, 0.45, 1], h[3]); });
  scene.add(B.build());
  var grass = C.grass({ n: 5200, x0: -36, x1: 36, z0: -39, z1: 36, colors: ["#8ad86a", "#a8e882", "#7ac85a"], h: 0.45, seed: 22, heightAt: W.heightAt, inside: function (x, z) { return dry(x, z) && !(Math.abs(x) < 1.6 && z > 8); } }); scene.add(grass);
  scene.add(S.flowerField({ n: 1600, x0: -36, x1: 36, z0: -39, z1: 36, heightAt: W.heightAt, inside: function (x, z) { return dry(x, z) && !(Math.abs(x) < 1.8 && z > 8); }, seed: 9 }));
  // the path: round pink paving stones up the hill
  var PB = K.Batch({ r: 0.9 });
  for (k = 0; k < 11; k++) { var pz = 8 + k * 2.2; PB.add(new T.CylinderGeometry(0.75, 0.8, 0.12, 18), V((k % 2 ? 0.3 : -0.3), W.heightAt(0, pz) + 0.04, pz), null, 1, k % 2 ? "#ffd0e0" : "#fff0d8"); }
  scene.add(PB.build());
  // clouds and a big rainbow (a little faded: the gray is spreading)
  var clouds = [];
  for (k = 0; k < 12; k++) { var cl = S.cloud(2 + r() * 2.5, "#ffffff", 0.95); cl.position.set(-120 + r() * 240, 30 + r() * 25, -160 + r() * 260); scene.add(cl); clouds.push(cl); }
  var rb = S.rainbow(70, 3.2, Math.PI); rb.group.position.set(-20, -8, -190); scene.add(rb.group);
  rb.bands.forEach(function (b) { b.material.transparent = true; b.material.opacity = 0.7; });
  // the portal on the hilltop, where Isla and Mischa land (it fades to a ring of sparkles)
  var pring = new T.Group(); pring.position.set(0, W.heightAt(0, 31) + 2.2, 31); scene.add(pring);
  pring.add(mesh(new T.TorusGeometry(1.8, 0.12, 12, 48), std("#ff9ad8", { e: "#ff7ac8", ei: 0.9 })));
  var pglow = C.glowSprite("#ffb8f0", 6, 0.5); pring.add(pglow);
  var pspark = C.field({ n: 80, r: 2, y0: -2, y1: 2, size: 0.16, color: "#fff0ff", op: 0.9, wander: 0.4, pulse: true }); pring.add(pspark); K.tickable(W, pspark);
  var welcome = S.signpost("Welcome to Sprinkleton!", { w: 3.4, size: 52 }); welcome.position.set(2.8, W.heightAt(2.8, 22), 22); welcome.rotation.y = -0.4; scene.add(welcome);
  var toTown = S.signpost("Town: by ferry only", { w: 3.2, size: 54 }); toTown.position.set(13, 0, LAKE + 3); toTown.rotation.y = -0.3; scene.add(toTown);
  // the distant town across the lake (gray, gray, gray)
  var town = new T.Group(); town.position.set(4, 0, LAKE - 190); scene.add(town);
  for (k = 0; k < 9; k++) { var hs = S.house({ w: 5 + (k % 3), d: 4, h: 4 + (k % 4), wall: S.PASTEL[k % 8], roof: S.BRIGHT[k % 8], roofKind: ["gable", "cone", "dome"][k % 3], flowers: false }); hs.position.set(-34 + k * 8.5, 0, (k % 2) * 6); hs.scale.setScalar(1.6); town.add(hs); }
  S.gray(town, 0.92);
  W.ticks.push(function (t, dt) { clouds.forEach(function (c, k) { c.position.x += dt * (0.6 + k % 3 * 0.3); if (c.position.x > 140) c.position.x = -140; }); pring.rotation.z = t * 0.4; pglow.material.opacity = 0.35 + Math.sin(t * 2) * 0.15; });

  // ======================================================================== A. the stepping stones
  var sGroup = []; STONES.forEach(function (p, k) { var st = S.stone(0.78, S.PASTEL[(k * 3) % 8]); st.position.set(p.x, -1.2, p.z); st.rotation.y = k; scene.add(st); sGroup.push(st); });
  var lilies = [];
  for (k = 0; k < 14; k++) { var lp = new T.Group(); lp.position.set(SX + (r() - 0.5) * 14, -0.08, (r() - 0.5) * 9); if (Math.abs(lp.position.x - SX) < 2) lp.position.x += 4; var pad = mesh(new T.CircleGeometry(0.5 + r() * 0.3, 18, 0.4, Math.PI * 1.85), std("#6ad86a", { r: 0.7, side: T.DoubleSide })); pad.rotation.x = -H; lp.add(pad); if (k % 3 === 0) lp.add(mesh(C.sphere(0.14, 10, 8), std("#ff9ad0"), 0.1, 0.1, 0.1)); scene.add(lp); lilies.push(lp); }
  var isla = function () { return GAME.isla; }, mischa = function () { return GAME.M.mischa; };
  var follow = null, camPos = V(), camLook = V(), riding = false;
  function camOn(p, o) { camPos.set(p.x + o[0], p.y + o[1], p.z + o[2]); camLook.set(p.x + o[3], p.y + o[4], p.z + o[5]); }
  function hop(to, dur, height) {
    var I = isla(), from = I.position.clone(); I.userData.mode = "walk";
    I.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    AUDIO.sfx("boing");
    return tw(dur || 0.55, function (k) { I.position.lerpVectors(from, to, k); I.position.y = C.lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * (height || 1.1); }).then(function () { I.userData.mode = "idle"; C.burst(scene, to.clone().add(V(0, 0.2, 0)), { color: "#c8f4ff", n: 14, speed: 2 }); });
  }
  var stA = K.stage(W, {
    at: [SX - 0.6, RA + 1.6], face: [SX, 0, 0], cam: [SX + 7, 4.5, RA + 5, SX, 0, 0],
    begin: function () { follow = "A"; camOn(isla().position, [7.8, 4.2, 6.8, -1.4, 1.3, -2.6]); return wait(0.3); },
    target: function (k) { return STONES[k % 12].clone().add(V(0, 0.4, 0)); },
    hit: function (i) {
      var k = (i - 1) % 12, st = sGroup[k], p = STONES[k];
      AUDIO.sfx("splash");
      C.burst(scene, V(p.x, 0, p.z), { color: "#c8f8ff", n: 40, speed: 4 });
      return tw(0.5, function (q) { st.position.y = C.lerp(-1.2, -0.12, C.easeOut(q)) + Math.sin(q * Math.PI) * 0.25; }).then(function () { return hop(V(p.x, 0.36, p.z)); });
    },
    miss: function () { var I = isla(), y0 = I.position.y; AUDIO.sfx("splash"); C.burst(scene, I.position.clone().add(V(0.8, 0, -0.6)), { color: "#c8f8ff", n: 30, speed: 3 }); I.userData.mode = "hit"; return tw(0.6, function (q) { I.rotation.z = Math.sin(q * Math.PI * 4) * 0.25 * (1 - q); }).then(function () { I.rotation.z = 0; I.userData.mode = "idle"; I.position.y = y0; }); },
    win: function () { var end = STONES[11]; return hop(V(end.x - 0.4, 0, -RA - 1.6), 0.7, 1.4).then(function () { follow = null; crossedA = true; isla().userData.mode = "cheer"; dropMischa(); return wait(0.8); }); },
    reset: function () { sGroup.forEach(function (s) { s.position.y = -1.2; }); },
    done: function () { sGroup.forEach(function (s) { s.position.y = -0.12; }); crossedA = true; },
  });
  stA.enc.cam = { pos: camPos, look: camLook };
  function dropMischa() { var m = mischa(), I = isla(); if (!m) return; m.userData.mode = "cheer"; var from = m.position.clone(), to = I.position.clone().add(V(1.1, 0, 0.4)); tw(0.5, function (k) { m.position.lerpVectors(from, to, k); m.position.y = C.lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 0.8; }); }

  // ======================================================================== B. the wobbly bridge over the fizzy gorge
  var bridge = new T.Group(); scene.add(bridge);
  var postM = std("#ffffff", { r: 0.5 });
  [G0 + 0.6, G1 - 0.6].forEach(function (z) { [-1, 1].forEach(function (s) { var P = new T.Group(); P.position.set(BX + s * 0.95, 0, z); bridge.add(P); for (var q = 0; q < 6; q++) P.add(mesh(new T.CylinderGeometry(0.12, 0.12, 0.3, 10), std(q % 2 ? "#ff5a7a" : "#ffffff"), 0, 0.15 + q * 0.3, 0)); P.add(mesh(C.sphere(0.2, 12, 10), std("#ff5a7a"), 0, 1.95, 0)); }); });
  var ropeL = [], ropeR = [];
  for (k = 0; k <= 24; k++) { var zz = G0 + 0.6 - k / 24 * (G0 - G1 + 1.2); ropeL.push(V(BX - 0.95, deck(zz) + 1.0, zz)); ropeR.push(V(BX + 0.95, deck(zz) + 1.0, zz)); }
  var rL = C.thread(ropeL, "#e8c8a0", { r: 0.05 }), rR = C.thread(ropeR, "#e8c8a0", { r: 0.05 }); bridge.add(rL); bridge.add(rR);
  var lowL = C.thread(ropeL.map(function (p) { return p.clone().add(V(0.05, -1.0, 0)); }), "#e8c8a0", { r: 0.04 }), lowR = C.thread(ropeR.map(function (p) { return p.clone().add(V(-0.05, -1.0, 0)); }), "#e8c8a0", { r: 0.04 }); bridge.add(lowL); bridge.add(lowR);
  var PLZ = []; for (k = 0; k < 12; k++) PLZ.push(G0 - 0.5 - k * (G0 - G1 - 1) / 11);
  var planks = PLZ.map(function (z, k) {
    var p = new T.Group(); p.position.set(BX, deck(z), z); scene.add(p);
    p.add(mesh(new T.BoxGeometry(1.8, 0.12, 0.8), std(k % 2 ? "#f4c890" : "#ffd8a8", { r: 0.8 }), 0, 0, 0));
    p.add(mesh(new T.BoxGeometry(1.82, 0.02, 0.1), std("#ffffff"), 0, 0.07, 0.2)); p.add(mesh(new T.BoxGeometry(1.82, 0.02, 0.1), std("#ffffff"), 0, 0.07, -0.2));
    p.userData.home = p.position.clone(); return p;
  });
  // the chewed stumps the Scribblers left, and two Scribblers still nibbling
  var nibblers = [CAST.buildScribbler(3, 0.7), CAST.buildScribbler(8, 0.6)];
  nibblers[0].position.set(BX - 2.2, 0, G0 + 1.4); nibblers[1].position.set(BX + 2.4, 0, G1 - 1.6);
  nibblers.forEach(function (n) { scene.add(n); });
  W.ticks.push(function (t, dt) { nibblers.forEach(function (n) { if (n.visible) CAST.animate(n, dt); }); });
  var swing = 0, wob = 0;
  W.ticks.push(function (t, dt) {
    wob = Math.max(0, wob - dt * 0.8);
    var a = Math.sin(t * 3.2) * (0.02 + wob * 0.12);
    bridge.rotation.z = a * 0.3; bridge.position.x = 0;
    planks.forEach(function (p, k) { if (p.userData.laid) { p.rotation.z = a * (1 + Math.sin(k) * 0.3); p.position.y = p.userData.home.y + Math.sin(t * 3.2 + k * 0.5) * wob * 0.08; } });
    if (follow === "B" && isla()) { var I = isla(); I.rotation.z = a * 0.8; camOn(I.position, [8.0, 5.6, 3.4, -0.6, 0.4, -3.4]); }
    if (follow === "A" && isla()) { var I2 = isla(); camOn(I2.position, [7.8, 4.2, 6.8, -1.4, 1.3, -2.6]); var m = mischa(); if (m && m.parent) { m.position.copy(I2.position).add(V(0, 1.62, -0.05)); m.rotation.y = I2.rotation.y; } }
  });
  var src = V();
  var stB = K.stage(W, {
    at: [BX, G0 + 1.8], face: [BX, 0, G1], cam: [BX + 8, 4, G0 + 3, BX, 0, G0 - 4],
    begin: function () { follow = "B"; camOn(isla().position, [8.0, 5.6, 3.4, -0.6, 0.4, -3.4]); var m = mischa(); if (m) m.userData.mode = "scared"; return wait(0.3); },
    target: function (k) { return planks[k % 12].userData.home.clone().add(V(0, 0.3, 0)); },
    hit: function (i) {
      var k = (i - 1) % 12, p = planks[k], I = isla();
      src.copy(I.position).add(V(0, 1.6, 0));
      p.visible = true; p.userData.laid = false; AUDIO.sfx("whoosh");
      return tw(0.55, function (q) { p.position.lerpVectors(src, p.userData.home, C.easeOut(q)); p.position.y += Math.sin(q * Math.PI) * 1.2; p.rotation.set(0, (1 - q) * 5, 0); }).then(function () {
        p.userData.laid = true; AUDIO.sfx("place", i); wob = 1; C.burst(scene, p.position, { color: "#ffe8c0", n: 16, speed: 2 });
        return hop(V(BX, p.userData.home.y + 0.06, p.userData.home.z), 0.45, 0.5);
      }).then(function () { var m = mischa(); if (m) { m.position.set(BX - 1.3, I.position.y + 0.9, I.position.z + 0.6); } });
    },
    miss: function () { wob = 1.4; AUDIO.sfx("squeak"); var m = mischa(); if (m) m.userData.mode = "scared"; if (window.FX) FX.shake(0.25); return wait(0.7); },
    win: function () {
      return hop(V(BX, 0, G1 - 1.8), 0.6, 0.9).then(function () {
        follow = null; crossedB = true; isla().rotation.z = 0; isla().userData.mode = "cheer";
        var m = mischa(); if (m) { m.userData.mode = "cheer"; m.position.copy(isla().position).add(V(-1.2, 0, 0.5)); }
        nibblers.forEach(function (n, j) { var f = n.position.clone(); tw(0.8, function (q) { n.position.set(f.x + (j ? 1 : -1) * q * 12, f.y + Math.sin(q * Math.PI) * 1.5, f.z); }).then(function () { n.visible = false; }); });
        AUDIO.sfx("fanfare"); return wait(0.8);
      });
    },
    reset: function () { wob = 0; crossedB = false; planks.forEach(function (p) { p.visible = false; p.userData.laid = false; p.position.copy(p.userData.home); p.rotation.set(0, 0, 0); }); nibblers.forEach(function (n, j) { n.visible = true; }); nibblers[0].position.set(BX - 2.2, 0, G0 + 1.4); nibblers[1].position.set(BX + 2.4, 0, G1 - 1.6); },
    done: function () { crossedB = true; planks.forEach(function (p) { p.visible = true; p.userData.laid = true; p.position.copy(p.userData.home); }); nibblers.forEach(function (n) { n.visible = false; }); },
  });
  stB.enc.cam = { pos: camPos, look: camLook };

  // ======================================================================== C. Ferdinand's ferry across Lemonade Lake
  var ferry = new T.Group(); scene.add(ferry);
  var hullM = new T.MeshStandardMaterial({ map: S.stripes("#ff8ab8", "#ffffff", 10, true), roughness: 0.5 });
  var hull = mesh(new T.CylinderGeometry(1.7, 1.25, 1.0, 28, 1), hullM, 0, 0.2, 0); hull.scale.set(1, 1, 1.9); ferry.add(hull);
  C.put(ferry, mesh(new T.CylinderGeometry(1.62, 1.62, 0.1, 28), std("#ffe8c8", { r: 0.8 }), 0, 0.72, 0)).scale.set(1, 1, 1.9);
  var rail = C.put(ferry, mesh(new T.TorusGeometry(1.7, 0.12, 8, 40), std("#ffffff"), 0, 0.72, 0)); rail.rotation.x = H; rail.scale.set(1, 1.9, 1);
  [-1, 1].forEach(function (s) { ferry.add(mesh(new T.CylinderGeometry(0.06, 0.06, 2.2, 8), std("#ffffff"), s * 1.1, 1.8, -1.6)); ferry.add(mesh(new T.CylinderGeometry(0.06, 0.06, 2.2, 8), std("#ffffff"), s * 1.1, 1.8, 1.0)); });
  var canopy = mesh(new T.CylinderGeometry(1.7, 1.7, 0.12, 28), new T.MeshStandardMaterial({ map: S.stripes("#7ad8c0", "#ffffff", 14, true), roughness: 0.7 }), 0, 2.95, -0.3); canopy.scale.set(1, 1, 1.35); ferry.add(canopy);
  for (k = 0; k < 18; k++) { var ca = k / 18 * Math.PI * 2; ferry.add(mesh(C.sphere(0.16, 8, 6), std(k % 2 ? "#7ad8c0" : "#ffffff"), Math.cos(ca) * 1.7, 2.85, -0.3 + Math.sin(ca) * 1.7 * 1.35)); }
  var flag = new T.Mesh(new T.PlaneGeometry(0.9, 0.55), std("#ffd84a", { side: T.DoubleSide })); flag.position.set(0.45, 3.9, -0.3); ferry.add(flag); ferry.add(mesh(new T.CylinderGeometry(0.04, 0.04, 1.2, 6), std("#ffffff"), 0, 3.5, -0.3));
  var life = mesh(new T.TorusGeometry(0.35, 0.12, 8, 18), new T.MeshStandardMaterial({ map: S.stripes("#ff4a6a", "#ffffff", 8, false) }), 1.78, 0.6, 0.4); life.rotation.y = H; ferry.add(life);
  var ferd = CAST.critter(CAST.PEOPLE.ferdinand); ferd.position.set(0, 0.78, 2.3); ferd.rotation.y = Math.PI; ferry.add(ferd);
  var oar = CAST.prop ? CAST.prop("oar") : null; if (oar) { oar.position.set(0.6, 1.4, 2.6); ferd.add(oar); }
  ferry.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  var DOCK = V(10, 0.1, -49.5);
  ferry.position.copy(DOCK);
  W.ticks.push(function (t, dt) { CAST.animate(ferd, dt); flag.rotation.y = Math.sin(t * 3) * 0.3; if (!riding) { ferry.position.y = DOCK.y + Math.sin(t * 1.6) * 0.06; ferry.rotation.z = Math.sin(t * 1.2) * 0.02; } });
  // the route: out from the dock, a long S across the lake toward the gray town
  var path = []; for (k = 0; k <= 12; k++) path.push(V(10 - Math.sin(k * 0.7) * 9 - Math.min(k, 2) * 2, 0.1, -49.5 - k * 13));
  // the hazards: big ink blots on the water, each with a grumpy Scribbler sitting in it
  function blot(k) {
    var g = new T.Group(), ink = std("#2a2240", { r: 0.25, m: 0.2 });
    var d = mesh(new T.CircleGeometry(1.8, 20), ink); d.rotation.x = -H; d.position.y = 0.05; g.add(d);
    for (var q = 0; q < 7; q++) { var a = q / 7 * 6.28 + k; var sp = mesh(C.sphere(0.45 + (q % 3) * 0.15, 10, 8), ink, Math.cos(a) * 1.7, 0.02, Math.sin(a) * 1.7); sp.scale.y = 0.25; g.add(sp); }
    var sc = CAST.buildScribbler(20 + k, 0.8); sc.position.y = 0.1; g.add(sc); g.userData.sc = sc;
    g.add(C.glowSprite("#a88aff", 4, 0.25));
    return g;
  }
  var cast0 = V();
  var stC = K.ride(W, {
    path: path, craft: ferry, n: 12, at: [10, -46.8], face: [10, 0, -60], islaY: 0.45, camBack: 11, camUp: 5.2, camSide: 2.5, lookAhead: 9, lookUp: 1.2, hazSide: 3.4, swayAmt: 2.2, roll: 0.04, castUp: 2.2, flipZ: true,
    hazard: blot,
    begin: function () {
      riding = true;
      var I = isla(), m = mischa();
      ferry.add(I); I.position.set(-0.4, 0.78, -0.6); I.rotation.set(0, Math.PI, 0);
      if (m) { ferry.add(m); m.position.set(0.7, 0.78, -0.9); m.rotation.set(0, Math.PI, 0); m.userData.mode = "point"; }
      AUDIO.sfx("splash");
    },
    tick: function (t, dt, p, live) {
      if (live) B0.sky.position.copy(stC.enc.cam.pos); else B0.sky.position.set(0, 0, 0);
    },
    onDodge: function (k, h) { if (h && h.userData.sc) { var sc = h.userData.sc; tw(0.9, function (q) { sc.position.y = 0.1 + Math.sin(q * Math.PI) * 3; sc.rotation.y = q * 10; sc.scale.setScalar(0.8 * (1 - q * 0.9)); }); } AUDIO.sfx("squeak"); },
    onBump: function () { var m = mischa(); if (m) { m.userData.mode = "scared"; setTimeout(function () { m.userData.mode = "point"; }, 900); } },
    win: function () {
      riding = false; B0.sky.position.set(0, 0, 0);
      AUDIO.sfx("fanfare"); return wait(0.6);
    },
    reset: function () { riding = false; ferry.position.copy(DOCK); ferry.rotation.set(0, 0, 0); },
    done: function () { riding = false; ferry.position.copy(DOCK); ferry.rotation.set(0, 0, 0); },
  });
  // after the ride, everyone steps back onto the dock (the chapter ends with a cutscene)
  stC.enc.win = (function (w) { return function () { return w().then(function () {
    var I = isla(), m = mischa(); scene.add(I); I.position.set(10, 0.45, -46); I.rotation.set(0, Math.PI, 0);
    if (m) { scene.add(m); m.position.set(11, 0.45, -45.4); m.userData.mode = "idle"; }
    ferry.position.copy(DOCK); ferry.rotation.set(0, 0, 0);
  }); }; })(stC.enc.win);

  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 26, face: Math.PI };
  W.letterSpots = [[-14, 12], [16, 9], [-20, -10], [18, -12], [-16, -35], [22, -36], [4, -11]];
  W.hatSpot = [-24, -34];   // the boater hat, on a stump by the lake
  W.setStage = function (s) { crossedA = s >= 1 || crossedA; crossedB = s >= 2 || crossedB; };
  W.reset = function () { crossedA = false; crossedB = false; };
  W.objs = { ferry: ferry, ferd: ferd, pring: pring, town: town, STONES: STONES, stones: sGroup, planks: planks, rainbow: rb };
  return W;
});
