// ============================================================================
//  CHAPTERS 6 AND 7: SLUMBER HILL
//  Soft rolling hills like a quilt, pillow-shaped boulders, nightcap houses,
//  and Snooze's four-poster bed on the hilltop. To the north, on the tallest
//  hill, the Starlight Observatory. Two sets:
//   "day" (chapter 6, a sleepy pink afternoon):
//     A. Wake Up, Snooze!: twelve escalating tricks, one per word.
//     B. The Cocoa Balloon: every word puffs warm air into a balloon
//        shaped like a mug of hot cocoa.
//     C. The Balloon Ride: up over the hills, past grumbling storm puffs.
//   "stars" (chapter 7, night at the observatory):
//     A. Connect the Constellations: every word draws one line in the sky.
//     B. The Star Choir: every word lights one star, which sings one note.
// ============================================================================
KIT.register("slumber", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, S = SWEET;
  var W = K.World("slumber"), r = C.rng(606), i, k, H = Math.PI / 2;
  var B0 = W.B0 = K.base({
    fog: "#f4d8f0", fogNear: 90, fogFar: 300,
    sky: { top: "#8a8ae8", mid: "#f0c0e8", bot: "#ffe4d0", sunDir: V(0.5, 0.25, -0.8), sun: "#ffe8c0", sunSize: 1.4 },
    env: ["#c8b8f0", "#ffe4f0", "#a8c890"],
    light: { sky: "#fff0f8", ground: "#a8c890", hemi: 0.58, sun: "#ffe8d4", sunI: 0.95, sunPos: V(24, 34, 20), shadowR: 46 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  var OBS = V(0, 0, -44);
  function hills(x, z) { return 1.6 * Math.sin(x * 0.09 + 1) * Math.cos(z * 0.08) + 1.2 * Math.sin(z * 0.05 + x * 0.03) + 7 * Math.exp(-((x - OBS.x) * (x - OBS.x) + (z - OBS.z) * (z - OBS.z)) / 160) + 2.2 * Math.exp(-(x * x + (z + 6) * (z + 6)) / 60); }
  W.heightAt = hills;
  W.walkable = function (x, z) { return Math.abs(x) < 42 && z > -58 && z < 30; };

  // ---- the quilt hills: a soft patchwork texture over rolling ground
  var quilt = C.canvasTex(1024, 1024, function (g) {
    var cols = ["#6cc070", "#8ad07a", "#e88ab8", "#5cb86c", "#a890ec", "#7ccc84", "#f6c860", "#68b8e8", "#80c878"];
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) { g.fillStyle = cols[(x * 3 + y * 5) % cols.length]; g.fillRect(x * 64, y * 64, 64, 64); }
    g.strokeStyle = "rgba(255,250,240,0.7)"; g.lineWidth = 3; g.setLineDash([8, 7]);
    for (var q = 0; q <= 16; q++) { g.beginPath(); g.moveTo(q * 64, 0); g.lineTo(q * 64, 1024); g.moveTo(0, q * 64); g.lineTo(1024, q * 64); g.stroke(); }
  });
  quilt.wrapS = quilt.wrapT = T.RepeatWrapping; quilt.repeat.set(9, 9);
  var gg = new T.PlaneGeometry(200, 200, 100, 100); gg.rotateX(-H);
  var gp = gg.attributes.position; for (k = 0; k < gp.count; k++) gp.setY(k, hills(gp.getX(k), gp.getZ(k)) - 0.02); gg.computeVertexNormals();
  var ground = W.ground = mesh(gg, new T.MeshStandardMaterial({ map: quilt, roughness: 1 }), 0, 0, -10); ground.geometry.translate(0, 0, 0); ground.position.z = 0; ground.receiveShadow = true; scene.add(ground);
  var B = K.Batch({ r: 0.85 });
  // pillow boulders, nightcap houses, sleepy trees
  for (k = 0; k < 26; k++) {
    var px = -38 + r() * 76, pz = -52 + r() * 78; if (Math.hypot(px, pz + 6) < 9 || Math.hypot(px - 14, pz + 2) < 7 || Math.hypot(px - OBS.x, pz - OBS.z) < 10 || Math.abs(px) < 3) continue;
    var py = hills(px, pz);
    if (k % 3 === 0) { B.add(new T.BoxGeometry(2.4, 0.9, 1.6), V(px, py + 0.4, pz), [0, r() * 3, 0], [1, 1, 1], S.PASTEL[k % 8]); B.add(new T.SphereGeometry(0.5, 10, 8), V(px, py + 0.9, pz), null, [2.2, 0.5, 1.4], "#ffffff"); K.round(W, px, pz, 1.4); }
    else if (k % 3 === 1) { S.flossTree(B, px, py, pz, 1 + r() * 0.4, ["#d8c0ff", "#ffc8e8", "#c8d8ff"][k % 3], r); K.round(W, px, pz, 0.6); }
    else { S.mushroom(B, px, py, pz, 1.6, ["#a87aff", "#ff8ab8", "#7ab8ff"][k % 3]); }
  }
  [[-22, 10], [24, 14], [-28, -20], [30, -24]].forEach(function (h, q) {
    var y = hills(h[0], h[1]);
    B.add(new T.CylinderGeometry(2.2, 2.4, 3.2, 20), V(h[0], y + 1.6, h[1]), null, 1, ["#fff0f8", "#f0f0ff", "#fff8e8", "#f0fff8"][q]);
    B.add(new T.ConeGeometry(2.7, 4.4, 20), V(h[0] + 0.6, y + 5.0, h[1]), [0, 0, -0.25], 1, ["#a87aff", "#5ab0ff", "#ff7ab0", "#7ad8a0"][q]);
    B.add(new T.SphereGeometry(0.5, 12, 10), V(h[0] + 1.9, y + 6.7, h[1]), null, 1, "#ffffff");
    B.add(new T.BoxGeometry(0.9, 1.6, 0.1), V(h[0], y + 0.8, h[1] + 2.25), null, 1, "#c86a8a");
    K.round(W, h[0], h[1], 2.6);
  });
  scene.add(B.build());
  scene.add(S.flowerField({ n: 900, x0: -40, x1: 40, z0: -55, z1: 28, heightAt: hills, colors: ["#ffffff", "#d8c0ff", "#ffc8e8", "#c8e0ff"], seed: 61 }));
  scene.add(C.grass({ n: 2400, x0: -40, x1: 40, z0: -55, z1: 28, colors: ["#6cc070", "#80c878", "#5ab066"], h: 0.35, seed: 62, heightAt: hills }));
  var clouds = []; for (k = 0; k < 10; k++) { var cl = S.cloud(2 + r() * 2, "#fff4fa", 0.9); cl.position.set(-90 + r() * 180, 26 + r() * 14, -130 + r() * 150); scene.add(cl); clouds.push(cl); }
  W.ticks.push(function (t, dt) { clouds.forEach(function (c, q) { c.position.x += dt * (0.4 + q % 3 * 0.2); if (c.position.x > 100) c.position.x = -100; }); });
  var isla = function () { return GAME.isla; }, M = function (id) { return GAME.M[id]; };

  // ---- Snooze's bed on the hilltop: a four-poster with a striped quilt and a huge pillow
  var BED = V(0, hills(0, -6), -6);
  var bed = new T.Group(); bed.position.copy(BED); scene.add(bed); K.box(W, 0, -6, 3.4, 4.6);
  bed.add(mesh(new T.BoxGeometry(3.0, 0.5, 4.2), std("#e8d0f0"), 0, 0.5, 0));
  bed.add(mesh(new T.BoxGeometry(3.1, 0.25, 3.2), new T.MeshStandardMaterial({ map: S.stripes("#ffb8d8", "#ffffff", 10, false), roughness: 0.9 }), 0, 0.85, 0.4));
  bed.add(mesh(C.sphere(0.6, 16, 12), std("#ffffff", { r: 0.9 }), 0, 0.95, -1.5)).scale; bed.children[2].scale.set(2.2, 0.5, 1);
  [[-1.45, -2], [1.45, -2], [-1.45, 2], [1.45, 2]].forEach(function (p) { bed.add(mesh(new T.CylinderGeometry(0.1, 0.12, 3.2, 10), std("#c8a0e0"), p[0], 1.6, p[1])); bed.add(mesh(C.sphere(0.18, 12, 10), std("#ffd84a", { m: 0.5, r: 0.3 }), p[0], 3.25, p[1])); });
  var canopy = mesh(new T.BoxGeometry(3.1, 0.12, 4.2), std("#d8c0ff"), 0, 3.15, 0); bed.add(canopy);
  for (k = 0; k < 10; k++) bed.add(mesh(new T.ConeGeometry(0.22, 0.4, 8), std(k % 2 ? "#ffd0ec" : "#ffffff"), -1.4 + k * 0.31, 2.92, 2.1));
  var sleeper = CAST.buildSnooze(); sleeper.position.set(0, 1.0, -0.6); sleeper.rotation.x = -0.25; bed.add(sleeper); CAST.wakeSnooze(sleeper, false);
  var zz = C.field({ n: 18, r: 0.6, y0: 0, y1: 2.6, size: 0.4, color: "#c8b8ff", op: 0.8, vy: 0.4, wander: 0.2 }); zz.position.set(0, 2.0, -6.6 + 0); zz.position.copy(BED).add(V(0, 2, -0.6)); scene.add(zz); K.tickable(W, zz);
  var shake = 0, awake = false;
  W.ticks.push(function (t, dt) {
    CAST.animate(sleeper, dt); shake = Math.max(0, shake - dt * 1.8);
    sleeper.position.x = Math.sin(t * 40) * shake * 0.12; sleeper.position.y = 1.0 + Math.abs(Math.sin(t * 20)) * shake * 0.5;
    bed.rotation.z = Math.sin(t * 35) * shake * 0.03;
    zz.visible = !awake && bed.visible;
  });
  // the twelve tricks: each one is a prop that pops in, does its thing, and leaves
  function prop(parts) { var g = new T.Group(); parts.forEach(function (p) { var m = mesh(p[0], std(p[1], p[3] || {}), p[2][0], p[2][1], p[2][2]); if (p[4]) m.rotation.set(p[4][0], p[4][1], p[4][2]); g.add(m); }); return g; }
  var CY = function (a, b, h) { return new T.CylinderGeometry(a, b, h, 14); }, SP = function (r) { return C.sphere(r, 14, 10); }, BX = function (a, b, c) { return new T.BoxGeometry(a, b, c); };
  var TRICKS = [
    { name: "Tickle feather!", sfx: "giggle", obj: prop([[new T.ConeGeometry(0.15, 1.2, 8), "#ff9ad0", [0, 0.6, 0]], [CY(0.015, 0.015, 0.5), "#ffffff", [0, -0.2, 0]]]), act: function (o, u) { o.rotation.z = Math.sin(u * 30) * 0.6; } },
    { name: "Trumpet!", sfx: "honk", obj: prop([[CY(0.05, 0.05, 0.8), "#e8c040", [0, 0, 0], { m: 0.8, r: 0.25 }, [0, 0, H]], [new T.ConeGeometry(0.25, 0.4, 16, 1, true), "#e8c040", [0.55, 0, 0], { m: 0.8, r: 0.25, side: T.DoubleSide }, [0, 0, -H]]]), act: function (o, u) { o.scale.setScalar(1 + Math.sin(u * 40) * 0.08); } },
    { name: "Alarm clock!", sfx: "bell", obj: prop([[CY(0.3, 0.3, 0.16), "#ff5a6a", [0, 0, 0], {}, [H, 0, 0]], [CY(0.25, 0.25, 0.17), "#ffffff", [0, 0, 0.01], {}, [H, 0, 0]], [SP(0.1), "#ffd84a", [-0.22, 0.3, 0], { m: 0.8 }], [SP(0.1), "#ffd84a", [0.22, 0.3, 0], { m: 0.8 }]]), act: function (o, u) { o.rotation.z = Math.sin(u * 60) * 0.2; } },
    { name: "Puppy kisses!", sfx: "slurp", obj: (function () { var p = CAST.critter(CAST.PEOPLE.puff); p.scale.setScalar(0.8); return p; })(), act: function (o, u) { o.position.y += Math.abs(Math.sin(u * 20)) * 0.02; } },
    { name: "Fresh cookies!", sfx: "pop", obj: prop([[CY(0.4, 0.4, 0.05), "#d8dce8", [0, 0, 0], { m: 0.6 }], [CY(0.12, 0.12, 0.05), "#c88a4a", [-0.15, 0.04, 0]], [CY(0.12, 0.12, 0.05), "#c88a4a", [0.15, 0.04, 0.05]], [CY(0.12, 0.12, 0.05), "#c88a4a", [0, 0.04, -0.17]]]), steam: true, act: function (o, u) { o.rotation.y = u * 3; } },
    { name: "Drum solo!", sfx: "hit", obj: prop([[CY(0.4, 0.4, 0.45), "#5ab0ff", [0, 0, 0]], [CY(0.41, 0.41, 0.04), "#ffffff", [0, 0.24, 0]], [CY(0.02, 0.02, 0.5), "#c89a6a", [0.25, 0.5, 0], {}, [0, 0, 0.6]]]), act: function (o, u) { o.position.y += Math.abs(Math.sin(u * 50)) * 0.03; } },
    { name: "Confetti bucket!", sfx: "pop", obj: prop([[CY(0.3, 0.22, 0.45), "#ffd84a", [0, 0, 0]]]), confetti: true, act: function (o, u) { o.rotation.z = Math.min(1, u * 3) * 2.2; } },
    { name: "Cymbals!", sfx: "shatter", obj: prop([[CY(0.4, 0.4, 0.03), "#e8c040", [-0.3, 0, 0], { m: 0.9, r: 0.2 }, [0, 0, H]], [CY(0.4, 0.4, 0.03), "#e8c040", [0.3, 0, 0], { m: 0.9, r: 0.2 }, [0, 0, H]]]), act: function (o, u) { o.children[0].position.x = -0.3 + Math.abs(Math.sin(u * 20)) * 0.28; o.children[1].position.x = 0.3 - Math.abs(Math.sin(u * 20)) * 0.28; } },
    { name: "Bouncy bed!", sfx: "boing", obj: prop([[SP(0.01), "#ffffff", [0, 0, 0]]]), bounce: true, act: function () {} },
    { name: "Party popper!", sfx: "pop", obj: prop([[new T.ConeGeometry(0.2, 0.6, 12), "#ff5a8a", [0, 0, 0], {}, [Math.PI, 0, 0]]]), confetti: true, act: function (o, u) { o.rotation.z = u * 0.6; } },
    { name: "Marching band!", sfx: "fanfare", obj: (function () { var g = new T.Group(); for (var q = 0; q < 4; q++) { var c = CAST.critter({ fur: S.PASTEL[q * 2], ear: ["duck", "bear", "mouse", "bunny"][q], outfit: { kind: "vest", color: "#ff5a6a", color2: "#ffd84a" }, hat: "cap", hatColor: "#ff5a6a", scale: 0.7 }); c.position.set(-1.8 + q * 1.2, 0, 0); g.add(c); } return g; })(), band: true, act: function (o, u) { o.children.forEach(function (c, q) { c.position.y = Math.abs(Math.sin(u * 16 + q)) * 0.25; }); } },
    { name: "...pancakes?", sfx: "chord", obj: prop([[CY(0.45, 0.45, 0.04), "#ffffff", [0, 0, 0]], [CY(0.32, 0.32, 0.08), "#e0a860", [0, 0.06, 0]], [CY(0.31, 0.31, 0.08), "#e8b070", [0, 0.15, 0]], [CY(0.3, 0.3, 0.08), "#e0a860", [0, 0.24, 0]], [BX(0.16, 0.05, 0.16), "#fff4a0", [0, 0.3, 0]]]), steam: true, act: function (o, u) { o.rotation.y = u * 2; } },
  ];
  var trickAt = BED.clone().add(V(1.6, 1.8, 2.6));
  TRICKS.forEach(function (tk) { tk.obj.visible = false; scene.add(tk.obj); });
  var stA = K.stage(W, {
    at: [0.6, 1.6], face: [0, BED.y + 1, -6], cam: [5.2, BED.y + 3.4, 3.6, -0.6, BED.y + 2.0, -6.6],
    target: function () { return BED.clone().add(V(0, 1.6, -0.6)); },
    hit: function (i) {
      var tk = TRICKS[(i - 1) % 12], o = tk.obj, at = tk.band ? BED.clone().add(V(0, 0, 3.6)) : trickAt.clone().add(V(((i % 3) - 1) * 0.8, 0, 0));
      o.visible = true; o.position.copy(at).add(V(0, 3, 0)); o.rotation.set(0, tk.band ? 0 : -0.6, 0);
      K.flashLabel(scene, tk.name, BED.clone().add(V(0, 4.4, 0)), "#fff4c8", 5);
      return tw(0.35, function (u) { o.position.y = at.y + 3 * (1 - C.easeOut(u)); }).then(function () {
        AUDIO.sfx(tk.sfx); shake = 0.6 + i * 0.05;
        if (tk.confetti) C.burst(scene, at.clone().add(V(0, 0.6, 0)), { color: S.BRIGHT[i % 8], n: 110, speed: 6 });
        if (tk.steam) C.burst(scene, at.clone().add(V(0, 0.5, 0)), { color: "#fff4e8", n: 30, speed: 1.4, up: 2 });
        if (tk.bounce) { var by = bed.position.y; tw(1.0, function (u) { bed.position.y = by + Math.abs(Math.sin(u * Math.PI * 4)) * 0.6 * (1 - u); }).then(function () { bed.position.y = by; }); }
        return tw(1.0, function (u) { tk.act(o, u); });
      }).then(function () {
        if (i >= 12) { awake = true; CAST.wakeSnooze(sleeper, true); AUDIO.sfx("star"); C.burst(scene, BED.clone().add(V(0, 1.8, -0.6)), { color: "#ffd0ec", n: 120, speed: 6 }); }
        else AUDIO.sfx("snore");
        return tw(0.3, function (u) { o.scale.setScalar(Math.max(0.01, 1 - u)); });
      }).then(function () { o.visible = false; o.scale.setScalar(1); });
    },
    win: function () { sleeper.userData.mode = "idle"; return wait(0.6); },
    reset: function () { awake = false; CAST.wakeSnooze(sleeper, false); },
    done: function () { awake = true; CAST.wakeSnooze(sleeper, true); },
  });

  // ======================================================================== B. the hot cocoa balloon (shaped like a mug)
  var FIELD = V(14, hills(14, -2), -2);
  var balloon = new T.Group(); balloon.position.copy(FIELD); scene.add(balloon); K.round(W, FIELD.x, FIELD.z, 2.2);
  var basket = new T.Group(); balloon.add(basket);
  var weave = C.canvasTex(256, 128, function (g) { g.fillStyle = "#c8945a"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#a87440"; g.lineWidth = 6; for (var q = 0; q < 16; q++) { g.beginPath(); g.moveTo(q * 16, 0); g.lineTo(q * 16, 128); g.stroke(); } for (q = 0; q < 8; q++) { g.strokeStyle = q % 2 ? "#dca870" : "#b8844a"; g.beginPath(); g.moveTo(0, q * 16 + 8); g.lineTo(256, q * 16 + 8); g.stroke(); } });
  basket.add(mesh(new T.CylinderGeometry(1.2, 1.0, 1.2, 20), new T.MeshStandardMaterial({ map: weave, roughness: 0.9 }), 0, 0.6, 0));
  basket.add(mesh(new T.TorusGeometry(1.2, 0.1, 8, 28), std("#a87440"), 0, 1.2, 0)); basket.children[1].rotation.x = H;
  [[0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]].forEach(function (p) { var rope = mesh(new T.CylinderGeometry(0.025, 0.025, 2.6, 6), std("#e8d8b8"), p[0] * 0.95, 2.5, p[1] * 0.95); basket.add(rope); });
  var burner = C.glowSprite("#ffb050", 1.6, 0.6); burner.position.y = 3.6; basket.add(burner);
  var env = new T.Group(); env.position.y = 3.8; balloon.add(env);
  // the mug: a fat cylinder, a handle, a rim, a puff of whipped cream and marshmallows on top
  var mugM = new T.MeshStandardMaterial({ map: S.stripes("#ff9ac8", "#fff4f8", 12, true), roughness: 0.6 });
  var mug = mesh(new T.CylinderGeometry(2.6, 2.2, 4.2, 36), mugM, 0, 2.1, 0); env.add(mug);
  var handle = mesh(new T.TorusGeometry(1.1, 0.35, 12, 24, Math.PI * 1.2), std("#ff9ac8"), 2.7, 2.2, 0); handle.rotation.z = -H * 1.1; env.add(handle);
  env.add(mesh(new T.TorusGeometry(2.6, 0.2, 10, 40), std("#fff4f8"), 0, 4.2, 0)); env.children[2].rotation.x = H;
  env.add(mesh(new T.CylinderGeometry(2.5, 2.5, 0.1, 36), std("#7a4a2a", { r: 0.3 }), 0, 4.1, 0));
  var cream = new T.Group(); env.add(cream); for (k = 0; k < 9; k++) { var ca = k / 9 * Math.PI * 2; cream.add(mesh(C.sphere(0.8 - (k % 2) * 0.2, 14, 10), std("#fffaf4", { r: 0.8 }), Math.cos(ca) * 1.3, 4.6, Math.sin(ca) * 1.3)); } cream.add(mesh(C.sphere(1.1, 16, 12), std("#fffaf4"), 0, 5.0, 0));
  for (k = 0; k < 5; k++) cream.add(mesh(new T.BoxGeometry(0.5, 0.5, 0.5), std("#ffffff", { r: 0.9 }), Math.cos(k * 1.3) * 1.6, 4.6, Math.sin(k * 1.3) * 1.6));
  var steamF = C.field({ n: 40, r: 1.2, y0: 5, y1: 9, size: 0.5, color: "#ffffff", op: 0.5, vy: 0.8, wander: 0.3 }); env.add(steamF); K.tickable(W, steamF);
  env.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  var fill = 0;
  function setFill(f) { fill = f; var e = 0.05 + 0.95 * C.easeOut(f); env.scale.set(0.35 + 0.65 * e, e, 0.35 + 0.65 * e); env.position.y = 1.3 + 2.5 * e; env.rotation.z = (1 - f) * 0.5; steamF.visible = f > 0.95; cream.visible = f > 0.5; }
  setFill(0);
  W.ticks.push(function (t) { if (fill >= 1 && !flying) balloon.position.y = FIELD.y + Math.sin(t * 1.2) * 0.15; burner.material.opacity = 0.4 + Math.sin(t * 9) * 0.2; });
  var stB = K.stage(W, {
    at: [8.6, 1.2], face: [14, FIELD.y + 3, -2], cam: [3.5, FIELD.y + 3.0, 14.5, 13.6, FIELD.y + 6.6, -2.5],
    target: function () { return FIELD.clone().add(V(0, 3.4, 0)); },
    hit: function (i) {
      var f0 = fill, f1 = i / 12; AUDIO.sfx("whoosh"); burner.scale.setScalar(3);
      C.burst(scene, FIELD.clone().add(V(0, 3.6, 0)), { color: "#ffb050", n: 30, speed: 2, up: 3 });
      return tw(0.8, function (u) { setFill(C.lerp(f0, f1, C.easeOut(u))); var s = 1 + Math.sin(u * Math.PI) * 0.05; env.scale.x *= s; env.scale.z *= s; }).then(function () { burner.scale.setScalar(1); if (i >= 12) { AUDIO.sfx("fanfare"); C.burst(scene, FIELD.clone().add(V(0, 9, 0)), { color: "#ffd0ec", n: 100, speed: 6 }); } });
    },
    win: function () { return wait(0.6); },
    reset: function () { setFill(0); },
    done: function () { setFill(1); },
  });

  // ======================================================================== C. the balloon ride to the observatory
  var path = [FIELD.clone().add(V(0, 0.2, 0))];
  for (k = 1; k <= 12; k++) { var u2 = k / 12; path.push(V(FIELD.x + Math.sin(u2 * 5) * 16 - u2 * 18, FIELD.y + 3 + u2 * 16 + Math.sin(u2 * 9) * 3, FIELD.z - u2 * 60)); }
  function stormPuff(q) {
    var g = new T.Group(), c = S.cloud(1.1, "#8a8aa8", 1); g.add(c);
    var face = new T.Group(); face.position.set(0, 0.1, 1.35); g.add(face);
    [-0.4, 0.4].forEach(function (x) { var e = mesh(C.sphere(0.12, 10, 8), std("#1a1a2a"), x, 0.1, 0); face.add(e); var br = mesh(new T.BoxGeometry(0.32, 0.07, 0.05), std("#1a1a2a"), x, 0.32, 0); br.rotation.z = x > 0 ? 0.4 : -0.4; face.add(br); });
    var mo = mesh(new T.TorusGeometry(0.2, 0.04, 6, 12, Math.PI), std("#1a1a2a"), 0, -0.25, 0); face.add(mo);
    var rain = C.field({ n: 30, r: 1.4, y0: -4, y1: -0.6, size: 0.08, color: "#a8b8e8", op: 0.7, vy: -6 }); g.add(rain); g.userData.rain = rain;
    return g;
  }
  var flying = false, riders = [];
  var stC = K.ride(W, {
    path: path, craft: balloon, n: 12, at: [11.5, 2.2], face: [14, 3, -10], camBack: 14, camUp: 7.5, camSide: 6, lookAhead: 5, lookUp: 5.2, hazSide: 5, hazUp: 2.5, swayAmt: 1.4, castUp: 2, creep: 0.004, blast: true, blastColor: "#d8d8f0",
    hazard: stormPuff,
    begin: function () {
      flying = true; riders = [];
      var I = isla(); basket.add(I); I.position.set(-0.3, 0.45, 0.3); I.rotation.set(0, 0, 0); I.scale.setScalar(0.85); riders.push(I);
      GAME.members().forEach(function (id, q) { var m = M(id); if (!m || !m.parent) return; basket.add(m); var a = q / 4 * Math.PI * 2 + 1; m.position.set(Math.cos(a) * 0.6, 1.0, Math.sin(a) * 0.6); m.scale.setScalar(0.75); riders.push(m); });
    },
    tick: function (t, dt, p, live) { if (live) { B0.sky.position.copy(stC.enc.cam.pos); } },
    onDodge: function (q, h) { AUDIO.sfx("pop"); burner.scale.setScalar(3); setTimeout(function () { burner.scale.setScalar(1); }, 600); },
    onBump: function () { AUDIO.sfx("thunder"); },
    win: function () { flying = false; AUDIO.sfx("fanfare"); return wait(0.6); },
    reset: function () { flying = false; balloon.position.copy(FIELD); balloon.rotation.set(0, 0, 0); },
    done: function () { flying = false; balloon.position.copy(FIELD); balloon.rotation.set(0, 0, 0); },
  });
  // the ride ends at the observatory: everyone climbs out there
  var LAND = V(OBS.x + 8, 0, OBS.z + 6); LAND.y = hills(LAND.x, LAND.z);
  stC.enc.win = (function (w) { return function () { return w().then(function () {
    B0.sky.position.set(0, 0, 0); balloon.position.copy(LAND); balloon.rotation.set(0, 0, 0);
    riders.forEach(function (o, q) { scene.add(o); o.scale.setScalar(1); o.position.set(LAND.x - 3 + q * 1.1, hills(LAND.x - 3 + q * 1.1, LAND.z + 3), LAND.z + 3); o.rotation.set(0, 0, 0); });
  }); }; })(stC.enc.win);

  // ======================================================================== the Starlight Observatory
  var obs = new T.Group(); obs.position.copy(OBS); obs.position.y = hills(OBS.x, OBS.z); scene.add(obs); K.round(W, OBS.x, OBS.z, 4.6);
  obs.add(mesh(new T.CylinderGeometry(4, 4.3, 4, 32), std("#f4f0ff"), 0, 2, 0));
  var dome = mesh(new T.SphereGeometry(4.1, 32, 16, 0, Math.PI * 2, 0, H), std("#b8a8f0", { m: 0.4, r: 0.35 }), 0, 4, 0); obs.add(dome);
  obs.add(mesh(new T.BoxGeometry(1.2, 4.2, 0.2), std("#3a3060"), 0, 5.6, 2.8)).rotation;
  var scope = mesh(new T.CylinderGeometry(0.5, 0.7, 4, 16), std("#ffd84a", { m: 0.6, r: 0.3 }), 0, 7.4, 2.2); scope.rotation.x = -0.7; obs.add(scope);
  obs.add(mesh(new T.BoxGeometry(1.6, 2.4, 0.2), std("#c86a8a"), 0, 1.2, 4.2));
  for (k = 0; k < 12; k++) { var oa = k / 12 * Math.PI * 2; obs.add(mesh(CAST.puffyStar(0.3, 0.14, 0.08, 0.04), std("#ffd84a", { e: "#ffc020", ei: 0.6 }), Math.cos(oa) * 4.15, 3.0, Math.sin(oa) * 4.15)); }
  var deck = V(OBS.x, hills(OBS.x, OBS.z - 10), OBS.z - 10);

  // ======================================================================== stars A. connect the constellations
  var SKY = new T.Group(); SKY.position.set(OBS.x, deck.y + 14, OBS.z - 52); scene.add(SKY);
  // three pictures: a cupcake, a teapot, and the Bat in Sneakers (4 lines each)
  var PICS = [
    { at: [-26, 0], pts: [[-3, -3], [3, -3], [4, 1], [-4, 1], [0, 5]], lines: [[0, 1], [1, 2], [3, 0], [2, 4]], name: "The Cupcake" },
    { at: [0, 1], pts: [[-3, -2], [3, -2], [3, 2], [-3, 2], [6, 2], [-5, 0]], lines: [[0, 1], [1, 2], [2, 4], [3, 5]], name: "The Teapot" },
    { at: [26, -2], pts: [[0, 0], [-5, 3], [5, 3], [-2, -5], [2, -5]], lines: [[0, 1], [0, 2], [0, 3], [0, 4]], name: "The Bat in Sneakers" },
  ];
  var starSprites = [], LINES = [];
  PICS.forEach(function (pic, pi) {
    pic.world = pic.pts.map(function (p) { return V(pic.at[0] + p[0] * 1.6, pic.at[1] + p[1] * 1.6, 0); });
    pic.world.forEach(function (p) { var s = C.glowSprite("#fff8d0", 2.4, 0.95); s.position.copy(p); SKY.add(s); starSprites.push(s); var core = mesh(C.sphere(0.25, 10, 8), new T.MeshBasicMaterial({ color: "#ffffff" }), p.x, p.y, p.z); SKY.add(core); });
    pic.lines.forEach(function (l) { LINES.push({ a: pic.world[l[0]], b: pic.world[l[1]], pic: pi }); });
    var tag = K.label(pic.name, "#e8dcff", 11); tag.position.set(pic.at[0], pic.at[1] - 9, 0); tag.visible = false; SKY.add(tag); pic.tag = tag;
  });
  var lineObjs = LINES.map(function (L) { var g = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 1, 6), new T.MeshBasicMaterial({ color: "#bfe0ff", transparent: true, opacity: 0.9 })); g.visible = false; SKY.add(g); var gl = C.glowSprite("#9ad0ff", 1.6, 0.6); gl.visible = false; SKY.add(gl); return { m: g, gl: gl, L: L }; });
  // order the lines so each picture finishes in turn: 4 + 4 + 4
  function drawLine(o, u) { var a = o.L.a, b = o.L.b, e = b.clone().sub(a), len = e.length() * u; o.m.visible = u > 0; o.m.scale.set(1, Math.max(0.001, len), 1); o.m.position.copy(a).addScaledVector(e, u / 2); o.m.quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().normalize()); o.gl.visible = u > 0 && u < 1; o.gl.position.copy(a).addScaledVector(e, u); }
  var skyCam = [deck.x + 2, deck.y + 2.4, deck.z + 5, deck.x, deck.y + 18.5, OBS.z - 52];
  var stS1 = K.stage(W, {
    at: [deck.x, deck.z + 2], face: [deck.x, 30, OBS.z - 40], cam: skyCam,
    target: function (q) { var o = lineObjs[q % 12]; return SKY.position.clone().add(o.L.a.clone().lerp(o.L.b, 0.5)); },
    hit: function (i) {
      var o = lineObjs[(i - 1) % 12]; AUDIO.sfx("star");
      return tw(0.8, function (u) { drawLine(o, C.ease(u)); }).then(function () {
        if (i % 4 === 0) { var pic = PICS[i / 4 - 1]; pic.tag.visible = true; AUDIO.sfx("chord"); pic.world.forEach(function (p) { C.burst(scene, SKY.position.clone().add(p), { color: "#fff0a0", n: 20, speed: 3, grav: 0 }); }); }
      });
    },
    reset: function () { lineObjs.forEach(function (o) { drawLine(o, 0); o.m.visible = false; }); PICS.forEach(function (p) { p.tag.visible = false; }); },
    done: function () { lineObjs.forEach(function (o) { drawLine(o, 1); }); PICS.forEach(function (p) { p.tag.visible = true; }); },
  });

  // ======================================================================== stars B. the star choir
  var choir = [], NOTES = [72, 74, 76, 79, 81, 84, 81, 79, 76, 74, 72, 79];
  for (k = 0; k < 12; k++) {
    var ca2 = Math.PI * (0.1 + k / 11 * 0.8), st = CAST.buildStar(S.BRIGHT[k % 8], "#ffffff"); st.scale.setScalar(1.6);
    var row = k % 2, cx = (k - 5.5) * 2.1; st.position.set(OBS.x + cx, deck.y + (row ? 4.7 : 2.9) + Math.abs(cx) * 0.12, deck.z - 14 - row * 2.5 + Math.abs(cx) * 0.15);
    scene.add(st); choir.push(st);
  }
  var noteSprites = [];
  function sing(st, q) {
    var n = C.letterSprite("♪", S.BRIGHT[q % 8], 1.2); n.position.copy(st.position).add(V(0, 2.2, 0)); scene.add(n);
    tw(1.6, function (u) { n.position.y = st.position.y + 2.2 + u * 3; n.position.x = st.position.x + Math.sin(u * 8) * 0.5; n.material.opacity = 1 - u; }).then(function () { scene.remove(n); });
  }
  function litStar(st, k2) { S.gray(st, k2); st.traverse(function (o) { if (o.material && o.material.emissiveIntensity != null) o.material.emissiveIntensity = 0.35 * (1 - k2) + 0.02; }); }
  var stS2 = K.stage(W, {
    at: [deck.x + 1.5, deck.z - 1], face: [OBS.x, deck.y + 6, deck.z - 16], cam: [OBS.x + 2, deck.y + 2.6, deck.z + 4, OBS.x, deck.y + 7.4, deck.z - 16],
    target: function (q) { return choir[q % 12].position.clone().add(V(0, 1.4, 0)); },
    hit: function (i) {
      var st = choir[(i - 1) % 12]; AUDIO.sfx("sing", NOTES[(i - 1) % 12]); sing(st, i);
      return tw(0.7, function (u) { litStar(st, 1 - u); st.scale.setScalar(1.6 * (1 + Math.sin(u * Math.PI) * 0.25)); }).then(function () { st.userData.mode = "cheer"; C.burst(scene, st.position.clone().add(V(0, 1.4, 0)), { color: S.BRIGHT[i % 8], n: 40, speed: 4, grav: 0 }); });
    },
    win: function () { var q = 0; choir.forEach(function (st, k3) { setTimeout(function () { AUDIO.sfx("sing", NOTES[k3]); sing(st, k3); }, k3 * 140); }); return wait(2.2); },
    reset: function () { choir.forEach(function (st) { litStar(st, 1); st.userData.mode = "idle"; }); },
    done: function () { choir.forEach(function (st) { litStar(st, 0); st.userData.mode = "cheer"; }); },
  });
  W.ticks.push(function (t, dt) { choir.forEach(function (st) { if (st.visible) CAST.animate(st, dt); }); });

  // ======================================================================== stars C. the planet parade (east sky)
  var PY = hills(8, -30), PLAN = new T.Group(); scene.add(PLAN);
  var PCOL = [["#ff9ac8", "#ffe0ee"], ["#ffd06a", "#fff4c8"], ["#8ad8ff", "#e0f6ff"], ["#b89aff", "#efe4ff"], ["#8ae0a8", "#e4ffee"], ["#ffb08a", "#fff0e4"]];
  var planets = [];
  for (k = 0; k < 12; k++) {
    var pr = 0.9 + (k * 7 % 5) * 0.22, pc = PCOL[k % 6], pg = new T.Group();
    pg.position.set(34 + (k % 3) * 2.5, PY + 8.5 + Math.cos((k - 5.5) / 5.5 * 1.2) * 6, -36 + (k - 5.5) * 3.4);
    pg.add(mesh(C.sphere(pr, 24, 16), new T.MeshStandardMaterial({ map: S.stripes(pc[0], pc[1], 6 + k % 4, false), roughness: 0.55, emissive: pc[0], emissiveIntensity: 0.25 })));
    if (k % 3 === 1) { var ring = mesh(new T.TorusGeometry(pr * 1.6, pr * 0.12, 8, 36), std(PCOL[(k + 2) % 6][0], { e: PCOL[(k + 2) % 6][0], ei: 0.35 })); ring.rotation.x = 1.25; pg.add(ring); }
    [-1, 1].forEach(function (s2) { pg.add(mesh(C.sphere(pr * 0.12, 8, 6), new T.MeshBasicMaterial({ color: "#2a1a3a" }), -pr * 0.93, pr * 0.18, s2 * pr * 0.32)); });
    var smile = mesh(new T.TorusGeometry(pr * 0.22, pr * 0.04, 6, 12, Math.PI), new T.MeshBasicMaterial({ color: "#2a1a3a" }), -pr * 0.95, -pr * 0.12, 0); smile.rotation.set(0, -H, Math.PI); pg.add(smile);
    var pgl = C.glowSprite(pc[0], pr * 4.5, 0.35); pg.add(pgl);
    pg.userData.home = pg.position.clone(); PLAN.add(pg); planets.push(pg);
  }
  var conga = false;
  W.ticks.push(function (t, dt) {
    if (!PLAN.visible) return;
    planets.forEach(function (pg, q) { if (!pg.visible) return; pg.rotation.y += dt * 0.4; var h = pg.userData.home; pg.position.y = h.y + Math.sin(t * 1.4 + q) * 0.35 + (conga ? Math.sin(t * 3 + q * 0.7) * 0.9 : 0); pg.position.z = h.z + (conga ? Math.sin(t * 1.5 + q * 0.5) * 1.2 : 0); });
  });
  var stS3 = K.reveal(W, {
    items: planets, at: [8, -30], face: [36, PY + 10, -36], cam: [-1.5, PY + 3.0, -25, 36, PY + 12.5, -36], lift: 0, sfx: "sing", color: "#fff0c8",
    on: function (it, kk) { it.visible = true; it.scale.setScalar(Math.max(0.001, C.easeOut(kk) * (1 + Math.sin(kk * Math.PI) * 0.3))); it.rotation.y = kk * 7; },
    win: function () { conga = true; AUDIO.sfx("fanfare"); return wait(1.6); },
    reset: function () { conga = false; }, done: function () { conga = true; },
  });

  // ======================================================================== stars D. catch the falling wishes (west hill)
  var WISHES = [[-15, -34], [-19, -33], [-23, -36], [-16, -39], [-21, -44.5], [-25.5, -40], [-13, -43], [-18, -46], [-27, -35], [-24, -47], [-14, -37.5], [-29, -42]];
  var wishes = WISHES.map(function (p, q) {
    var g = new T.Group(); g.position.set(p[0], hills(p[0], p[1]) + 0.8, p[1]);
    var st = mesh(CAST.puffyStar(0.45, 0.22, 0.12, 0.08), std(S.BRIGHT[q % 8], { r: 0.35, e: S.BRIGHT[q % 8], ei: 0.55 })); st.rotation.x = -0.35; st.scale.setScalar(1.6); g.add(st);
    g.add(C.glowSprite("#fff4c0", 2.6, 0.5)); g.userData.home = g.position.clone();
    scene.add(g); return g;
  });
  var WH = K.whack(W, wishes, { label: "Tap the GLOWING wish!", again: "Not that one! Find the wish that's glowing brightest.", color: "#fffad0", r: 1.3, gs: 3.6 });
  var JAR = V(-20, hills(-20, -39.5), -39.5), jar = new T.Group(); jar.position.copy(JAR); jar.scale.setScalar(1.7); scene.add(jar);
  var glass = mesh(new T.CylinderGeometry(0.62, 0.55, 1.4, 24, 1, true), new T.MeshStandardMaterial({ color: "#e8f4ff", transparent: true, opacity: 0.32, roughness: 0.1, side: T.DoubleSide }), 0, 0.7, 0); jar.add(glass);
  jar.add(mesh(new T.CylinderGeometry(0.55, 0.55, 0.06, 24), std("#c8d8f0", { r: 0.2 }), 0, 0.03, 0));
  jar.add(mesh(new T.CylinderGeometry(0.48, 0.5, 0.22, 24), std("#ff9ad0", { r: 0.5 }), 0, 1.5, 0));
  var jarGlow = C.glowSprite("#fff0a0", 2.6, 0); jarGlow.position.y = 0.7; jar.add(jarGlow);
  var jarLight = new T.PointLight("#ffe08a", 0, 14, 1.6); jarLight.position.y = 1; jar.add(jarLight);
  var jarBits = [];
  for (k = 0; k < 12; k++) { var jb = mesh(CAST.puffyStar(0.14, 0.07, 0.04, 0.02), std(S.BRIGHT[k % 8], { e: S.BRIGHT[k % 8], ei: 0.7 }), (r() - 0.5) * 0.6, 0.2 + k * 0.09, (r() - 0.5) * 0.6); jb.visible = false; jar.add(jb); jarBits.push(jb); }
  function jarLevel(n) { jarBits.forEach(function (b, q) { b.visible = q < n; }); jarGlow.material.opacity = n / 12 * 0.9; jarLight.intensity = n / 12 * 1.6; }
  K.round(W, JAR.x, JAR.z, 0.8);
  W.ticks.push(function (t) { jarBits.forEach(function (b, q) { if (b.visible) b.rotation.y = t * (1 + q % 3) + q; }); wishes.forEach(function (g, q) { if (g.visible && g.parent === scene) g.children[0].rotation.y = Math.sin(t * 1.5 + q) * 0.4; }); });
  var stS4 = K.stage(W, {
    at: [-9.6, -30.4], face: [-20, PY, -40], cam: [-4, hills(-4, -18) + 19, -18, -20, hills(-20, -40) + 2, -38],
    choose: function () { return WH.choose(); },
    target: function () { var q = WH.current || WH.free()[0]; return q ? q.it.position.clone().add(V(0, 0.4, 0)) : JAR.clone().add(V(0, 1.4, 0)); },
    hit: function (i) {
      var q = WH.current || WH.free()[0]; if (!q) { jarLevel(i); return wait(0.3); }
      q.done = true; WH.current = null;
      var g = q.it, from = g.position.clone(), to = JAR.clone().add(V(0, 2.6, 0)); AUDIO.sfx("whoosh");
      return tw(0.9, function (u) { g.position.lerpVectors(from, to, C.ease(u)); g.position.y += Math.sin(u * Math.PI) * 3; g.scale.setScalar(1 - u * 0.6); g.rotation.y = u * 8; }).then(function () {
        g.visible = false; g.position.copy(g.userData.home); g.scale.setScalar(1); jarLevel(i); AUDIO.sfx("star"); C.burst(scene, to, { color: "#fff0a0", n: 40, speed: 3.5 });
      });
    },
    win: function () { AUDIO.sfx("chord"); C.burst(scene, JAR.clone().add(V(0, 2, 0)), { color: "#fff4c0", n: 120, speed: 6, grav: 0 }); return wait(1.0); },
    reset: function () { WH.reset(); wishes.forEach(function (g) { g.visible = true; g.position.copy(g.userData.home); g.scale.setScalar(1); }); jarLevel(0); },
    done: function () { WH.finish(); wishes.forEach(function (g) { g.visible = false; }); jarLevel(12); },
  });

  // ---- the two sets: a sleepy afternoon, and a starry night
  var TIMES = {
    day: { top: "#8a8ae8", mid: "#f0c0e8", bot: "#ffe4d0", stars: 0, hemi: 0.58, sunI: 0.95, sunC: "#ffe8d4", fog: "#f4d8f0", sunSize: 1.4, lamps: 0 },
    night: { top: "#060a2a", mid: "#1a1a5a", bot: "#4a3a7a", stars: 1.6, hemi: 0.34, sunI: 0.4, sunC: "#a8b8ff", fog: "#1a1a4a", sunSize: 0, lamps: 1.6 },
  };
  var moon = mesh(C.sphere(5, 24, 18), new T.MeshBasicMaterial({ color: "#fff6d8", fog: false }), 60, 70, -150); scene.add(moon);
  var moonGlow = C.glowSprite("#fff0c0", 40, 0.5); moonGlow.position.copy(moon.position); scene.add(moonGlow);
  var lamp = new T.PointLight("#c8b8ff", 0, 60, 1.5); lamp.position.set(OBS.x, 16, OBS.z + 6); scene.add(lamp); W.lamps = [lamp];
  function daySet(s) {
    K.retime(W, TIMES.day); clouds.forEach(function (c) { c.visible = true; }); SKY.visible = false; choir.forEach(function (st) { st.visible = false; }); moon.visible = moonGlow.visible = false;
    PLAN.visible = false; jar.visible = false; wishes.forEach(function (g) { g.visible = false; });
    bed.visible = true; sleeper.visible = s === 0; balloon.visible = true; if (s < 2) balloon.position.copy(FIELD);
  }
  function starSet(s) {
    K.retime(W, TIMES.night); SKY.visible = true; choir.forEach(function (st) { st.visible = s >= 3; }); moon.visible = moonGlow.visible = true;
    if (stC.done) stC.done();   // the balloon ride's storm puffs are long gone by night
    PLAN.visible = s >= 1; jar.visible = s >= 2; if (s !== 2) wishes.forEach(function (g) { g.visible = false; }); else wishes.forEach(function (g, q) { g.visible = !WH.items[q].done; });
    sleeper.visible = false; balloon.visible = true; balloon.position.copy(LAND); setFill(1); clouds.forEach(function (c) { c.visible = false; });
  }
  var LS = [[-14, 8], [18, 12], [-24, -12], [26, -10], [-8, -30], [12, -30], [-30, 4]];
  W.sets = {
    day: { stages: [stA, stB, stC], spawn: { x: 0, z: 18, face: Math.PI }, letterSpots: LS, hatSpot: [-30, -26], setStage: daySet, look: { bloom: 0.36, vig: 0.26, warm: 0.03 } },
    stars: { stages: [stS1, stS3, stS4, stS2], spawn: { x: OBS.x + 4, z: OBS.z + 16, face: Math.PI }, letterSpots: [[-12, -36], [14, -38], [-18, -48], [18, -50], [-6, -22], [8, -24], [-26, -30]], hatSpot: [-20, -40], setStage: starSet, look: { bloom: 0.6, vig: 0.36, warm: -0.02 } },
  };
  W.stages = W.sets.day.stages; W.spawn = W.sets.day.spawn; W.letterSpots = LS; W.hatSpot = W.sets.day.hatSpot; W.setStage = daySet; W.look = W.sets.day.look;
  W.objs = { bed: bed, sleeper: sleeper, balloon: balloon, obs: obs, SKY: SKY, choir: choir, setFill: setFill, setTime: function (n) { K.retime(W, TIMES[n]); }, FIELD: FIELD, LAND: LAND, moon: moon };
  return W;
});
