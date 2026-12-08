// ============================================================================
//  CHAPTER 8: GRUDGE CASTLE
//  The gray edge of Sprinkleton: scribble trees, crumpled-paper hills, a
//  gray moat, and the castle Mischa drew when she was little. Four challenges:
//    A. The Disguise: every word adds one ridiculous piece to Mischa's
//       Scribbler costume (wig, brows, sunglasses, mustache... lampshade).
//    B. Sneaking Past the Guards: tap the safe hiding spot, spell, tiptoe.
//       Two guard Scribblers sweep their lanterns around the courtyard.
//    C. The Scribbler Swarm: Biscuit's giant sprinkle shaker blasts one
//       Scribbler per word, and each one flutters away as a butterfly.
//    D. The Grand Grudge: every word is a kind word, carried up on a glowing
//       heart, and the Grudge gets a little smaller and a little less gray.
// ============================================================================
KIT.register("castle", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, S = SWEET;
  var W = K.World("castle"), r = C.rng(808), i, k, H = Math.PI / 2;
  var B0 = W.B0 = K.base({
    fog: "#8e8a9c", fogNear: 50, fogFar: 170,
    sky: { top: "#3e3a4e", mid: "#7a7690", bot: "#aaa6b8", sunDir: V(-0.3, 0.3, -0.9), sun: "#d8d4e8", sunSize: 0.6 },
    env: ["#8a86a0", "#b8b4c4", "#7a7888"],
    light: { sky: "#e8e4f4", ground: "#7a7888", hemi: 0.62, sun: "#f0ecff", sunI: 0.8, sunPos: V(-20, 40, 16), shadowR: 50 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.heightAt = function () { return 0; };
  var bridgeDown = false, inside = false;
  W.walkable = function (x, z) {
    if (Math.abs(x) > 42 || z > 32) return false;
    if (z > -8.6) return true;                                                   // the gray fields
    if (z > -14.5) return bridgeDown && Math.abs(x) < 1.8;                       // the moat and the drawbridge
    return inside && Math.abs(x) < 14.6 && z > -45;                              // the courtyard
  };
  var isla = function () { return GAME.isla; }, M = function (id) { return GAME.M[id]; };

  // every gray surface remembers the colour it will be once the Grudge is calm
  var BLOOM = [];
  function gm(gray, col, o) { var m = std(gray, o || { r: 0.9 }); BLOOM.push({ m: m, a: new T.Color(gray), b: new T.Color(col) }); return m; }
  function bloom(kk) { BLOOM.forEach(function (q) { q.m.color.copy(q.a).lerp(q.b, kk); }); }

  // ---- the ground: gray paper with pencil scribbles
  var paper = C.canvasTex(1024, 1024, function (g, w, h) {
    g.fillStyle = "#d8d6de"; g.fillRect(0, 0, w, h);
    var rr = C.rng(3); g.lineCap = "round";
    for (var q = 0; q < 140; q++) {
      g.strokeStyle = "rgba(60,56,80," + (0.08 + rr() * 0.14) + ")"; g.lineWidth = 1 + rr() * 2.5; g.beginPath();
      var x = rr() * w, y = rr() * h; g.moveTo(x, y);
      for (var s = 0; s < 8; s++) { x += (rr() - 0.5) * 60; y += (rr() - 0.5) * 30; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = "rgba(120,140,190,0.18)"; g.lineWidth = 2; for (q = 32; q < h; q += 48) { g.beginPath(); g.moveTo(0, q); g.lineTo(w, q); g.stroke(); }
  });
  paper.wrapS = paper.wrapT = T.RepeatWrapping; paper.repeat.set(10, 10);
  var groundM = new T.MeshStandardMaterial({ map: paper, roughness: 1, color: "#ffffff" }); BLOOM.push({ m: groundM, a: new T.Color("#ffffff"), b: new T.Color("#b8f0a0") });
  var ground = W.ground = mesh(new T.PlaneGeometry(240, 240), groundM, 0, 0, 0); ground.rotation.x = -H; ground.receiveShadow = true; scene.add(ground);

  // ---- the moat: dull gray water in front, a ditch all the way round
  var moatM = gm("#5a5870", "#5ab8f0", { r: 0.15, m: 0.2 });
  var moat = mesh(new T.PlaneGeometry(44, 5.4), moatM, 0, 0.04, -11.5); moat.rotation.x = -H; scene.add(moat);
  [-1, 1].forEach(function (s) { var side = mesh(new T.PlaneGeometry(4, 40), moatM, s * 20, 0.04, -32); side.rotation.x = -H; scene.add(side); });
  var moatBack = mesh(new T.PlaneGeometry(44, 4), moatM, 0, 0.05, -50); moatBack.rotation.x = -H; scene.add(moatBack);

  // ---- the castle: scribbly stone walls, four towers, a tall keep, a gate
  var stone = C.canvasTex(512, 512, function (g, w, h) {
    g.fillStyle = "#eceaf0"; g.fillRect(0, 0, w, h); var rr = C.rng(9); g.lineCap = "round";
    for (var row = 0; row < 8; row++) for (var col = 0; col < 5; col++) {
      var x0 = col * 104 + (row % 2) * 52 - 20, y0 = row * 64 + 4;
      g.fillStyle = ["#e0dee8", "#d8d6e2", "#e8e6ee"][(row + col) % 3]; g.fillRect(x0 + 3, y0 + 3, 98, 58);
      g.strokeStyle = "rgba(50,46,70,0.75)"; g.lineWidth = 3; g.beginPath();
      for (var p = 0; p < 2; p++) { g.moveTo(x0 + rr() * 4, y0 + rr() * 4); g.lineTo(x0 + 100 + rr() * 4, y0 + rr() * 4); g.lineTo(x0 + 100 + rr() * 4, y0 + 60 + rr() * 4); g.lineTo(x0 + rr() * 4, y0 + 60 + rr() * 4); g.closePath(); }
      g.stroke();
    }
  });
  stone.wrapS = stone.wrapT = T.RepeatWrapping;
  function stoneMat(rep, col) { var t = stone.clone(); t.needsUpdate = true; t.repeat.set(rep[0], rep[1]); var m = new T.MeshStandardMaterial({ map: t, roughness: 0.95, color: "#b8b6c4" }); BLOOM.push({ m: m, a: new T.Color("#b8b6c4"), b: new T.Color(col) }); return m; }
  var castle = new T.Group(); scene.add(castle);
  var roofM = gm("#4a4660", "#ff7ab8", { r: 0.6 }), roofM2 = gm("#4a4660", "#a87aff", { r: 0.6 }), flagM = gm("#2a2638", "#ffd84a", { r: 0.8 });
  // walls: front (with a gate gap), back, left, right
  function wall(x, z, w, d, h, col) {
    var m = mesh(new T.BoxGeometry(w, h, d), stoneMat([Math.max(1, w / 4), h / 4], col), x, h / 2, z); m.castShadow = m.receiveShadow = true; castle.add(m);
    // crenellations along the top
    var along = w > d, n = Math.floor((along ? w : d) / 1.6);
    for (var q = 0; q < n; q++) { var u = (q + 0.5) / n - 0.5; var c = mesh(new T.BoxGeometry(along ? 0.8 : w + 0.1, 0.8, along ? d + 0.1 : 0.8), m.material, x + (along ? u * w : 0), h + 0.4, z + (along ? 0 : u * d)); castle.add(c); }
    return m;
  }
  wall(-9.5, -14, 11, 1.4, 6, "#ffd0e4"); wall(9.5, -14, 11, 1.4, 6, "#ffd0e4"); wall(0, -46, 30, 1.4, 6, "#d8ccff"); wall(-15, -30, 1.4, 32, 6, "#c8ecff"); wall(15, -30, 1.4, 32, 6, "#c8ecff");
  K.box(W, -9.5, -14, 11, 1.6); K.box(W, 9.5, -14, 11, 1.6); K.box(W, 0, -46, 30, 1.6); K.box(W, -15, -30, 1.6, 32); K.box(W, 15, -30, 1.6, 32);
  // the gatehouse arch over the gap, with a sign Mischa wrote when she was little
  var arch = mesh(new T.BoxGeometry(8, 2.4, 1.8), stoneMat([2, 1], "#ffe4b0"), 0, 7.2, -14); castle.add(arch);
  [-1, 1].forEach(function (s) { var p = mesh(new T.CylinderGeometry(1.4, 1.6, 8.6, 16), stoneMat([2, 2], "#ffe4b0"), s * 4, 4.3, -14); p.castShadow = true; castle.add(p); var cap = mesh(new T.ConeGeometry(1.9, 2.6, 16), roofM, s * 4, 9.9, -14); castle.add(cap); });
  var signTex = C.canvasTex(512, 160, function (g, w, h) { g.fillStyle = "#f4f0e4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2a2638"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#2a2638"; g.font = "bold 62px Comic Sans MS, Chalkboard SE, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); g.translate(w / 2, h / 2); g.rotate(-0.03); g.fillText("NOBODY ALOWED", 0, 0); g.restore(); g.strokeStyle = "#e8564a"; g.lineWidth = 5; g.beginPath(); g.moveTo(250, 112); g.lineTo(292, 112); g.stroke(); });
  var sign = mesh(new T.PlaneGeometry(4.6, 1.44), new T.MeshStandardMaterial({ map: signTex, roughness: 0.9 }), 0, 7.2, -13.05); castle.add(sign);
  // the portcullis (a scribbled grid) and the drawbridge on chains
  var grid = new T.Group(); grid.position.set(0, 0, -14.2); castle.add(grid);
  var ironM = gm("#3a3648", "#c8a070", { r: 0.5, m: 0.4 });
  for (k = 0; k < 6; k++) { grid.add(mesh(new T.BoxGeometry(0.16, 6, 0.16), ironM, -3 + 0.6 + k * 0.96, 3, 0)); }
  for (k = 0; k < 5; k++) { grid.add(mesh(new T.BoxGeometry(5.6, 0.16, 0.16), ironM, 0, 0.8 + k * 1.2, 0)); }
  var bridgePivot = new T.Group(); bridgePivot.position.set(0, 0.3, -14.6); castle.add(bridgePivot);
  var plankTex = C.canvasTex(256, 512, function (g, w, h) { g.fillStyle = "#c8c4d0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#4a4660"; g.lineWidth = 5; for (var q = 0; q < 8; q++) { g.beginPath(); g.moveTo(0, q * 64); g.lineTo(w, q * 64 + 3); g.stroke(); } });
  var plankM = new T.MeshStandardMaterial({ map: plankTex, roughness: 0.9, color: "#ffffff" }); BLOOM.push({ m: plankM, a: new T.Color("#ffffff"), b: new T.Color("#ffd8a8") });
  var bridge = mesh(new T.BoxGeometry(3.6, 0.3, 6.2), plankM, 0, 0, 3.1); bridge.castShadow = bridge.receiveShadow = true; bridgePivot.add(bridge);
  function setBridge(kk) { bridgePivot.rotation.x = -(1 - kk) * 1.45; grid.position.y = kk * 5.6; bridgeDown = kk > 0.99; inside = kk > 0.99; }
  // four corner towers with pointy roofs and droopy gray flags
  var flags = [];
  [[-15, -14], [15, -14], [-15, -46], [15, -46]].forEach(function (p, q) {
    var tw2 = mesh(new T.CylinderGeometry(2.4, 2.7, 10, 20), stoneMat([3, 3], ["#ffd0e4", "#c8ecff", "#d8ccff", "#c8f0c8"][q]), p[0], 5, p[1]); tw2.castShadow = true; castle.add(tw2);
    castle.add(mesh(new T.ConeGeometry(3.1, 4.6, 20), q % 2 ? roofM2 : roofM, p[0], 12.3, p[1]));
    castle.add(mesh(new T.CylinderGeometry(0.05, 0.05, 2.4, 6), ironM, p[0], 15.6, p[1]));
    var fl = mesh(new T.PlaneGeometry(1.4, 0.8, 6, 1), flagM, p[0] + 0.7, 16.2, p[1]); fl.material.side = T.DoubleSide; castle.add(fl); flags.push(fl);
    K.round(W, p[0], p[1], 2.8);
  });
  // the keep: tallest tower of all, where the Grand Grudge sleeps
  var KEEP = V(0, 0, -40);
  var keep = mesh(new T.BoxGeometry(10, 10, 7), stoneMat([3, 3], "#ffe4f0"), KEEP.x, 5, KEEP.z); keep.castShadow = keep.receiveShadow = true; castle.add(keep);
  for (k = 0; k < 10; k++) { castle.add(mesh(new T.BoxGeometry(0.8, 0.8, 7.1), keep.material, -4.5 + k, 10.4, KEEP.z)); }
  var spire = mesh(new T.CylinderGeometry(2, 2.3, 7, 18), stoneMat([2, 2], "#ffe4f0"), KEEP.x, 13.5, KEEP.z); castle.add(spire);
  castle.add(mesh(new T.ConeGeometry(2.8, 5, 18), roofM2, KEEP.x, 19.5, KEEP.z));
  var crownSpot = V(KEEP.x, 22.2, KEEP.z);
  var door = mesh(new T.BoxGeometry(2.8, 4, 0.3), gm("#3a3648", "#c86a4a", { r: 0.8 }), KEEP.x, 2, KEEP.z + 3.55); castle.add(door);
  [-1, 1].forEach(function (s) { castle.add(mesh(new T.BoxGeometry(1.2, 1.6, 0.2), gm("#2a2638", "#ffe48a", { r: 0.5, e: "#000000" }), s * 2.8, 6.6, KEEP.z + 3.55)); });
  K.box(W, KEEP.x, KEEP.z, 10.6, 7.6);
  castle.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // ---- the gray lands: scribble trees, crumpled paper hills, gray drizzle
  var trunkM = gm("#4a4658", "#a8784a", { r: 0.9 });
  var leafMs = ["#ff9ac8", "#ffd86a", "#8ae0a0", "#9ac8ff"].map(function (c) { return gm("#2e2a3c", c, { r: 0.6 }); });
  var trees = [];
  for (k = 0; k < 34; k++) {
    var tx = -40 + r() * 80, tz = -60 + r() * 92;
    if (Math.abs(tx) < 22 && tz < -6 && tz > -54) continue; if (Math.abs(tx) < 5 && tz > -6) continue; if (Math.abs(tx - 6) < 5 && Math.abs(tz - 8) < 5) continue;
    var tr = new T.Group(); tr.position.set(tx, 0, tz); scene.add(tr); trees.push(tr);
    var hgt = 2.4 + r() * 1.6;
    var tk = mesh(new T.CylinderGeometry(0.14, 0.24, hgt, 7), trunkM, 0, hgt / 2, 0); tk.rotation.z = (r() - 0.5) * 0.2; tr.add(tk);
    for (var lq = 0; lq < 3; lq++) { var lp = mesh(CAST.scribbleLoop(1.0 + r() * 0.4, C.rng(k * 7 + lq), 14, 0.05), leafMs[k % 4], (r() - 0.5) * 0.6, hgt + 0.6 + lq * 0.35, (r() - 0.5) * 0.6); tr.add(lp); }
    K.round(W, tx, tz, 0.7);
  }
  var paperM = gm("#e4e2ea", "#fff4d8", { r: 0.9, flat: true });
  var crumples = [];
  for (k = 0; k < 22; k++) {
    var cx = (k % 2 ? 1 : -1) * (24 + r() * 16), cz = -60 + r() * 86, cs = 1.6 + r() * 2.6;
    var gq = new T.IcosahedronGeometry(1, 1), pp = gq.attributes.position;
    for (var v = 0; v < pp.count; v++) { var f = 0.72 + r() * 0.5; pp.setXYZ(v, pp.getX(v) * f, pp.getY(v) * f, pp.getZ(v) * f); }
    gq.computeVertexNormals();
    var cm = mesh(gq, paperM, cx, cs * 0.5, cz); cm.scale.setScalar(cs); cm.rotation.set(r() * 3, r() * 3, r() * 3); cm.castShadow = true; scene.add(cm); crumples.push(cm);
    K.round(W, cx, cz, cs * 0.9);
  }
  var drizzle = C.field({ n: 260, r: 40, y0: 0, y1: 22, size: 0.09, color: "#6a6680", op: 0.5, vy: -5, wander: 0.2 }); scene.add(drizzle); K.tickable(W, drizzle);
  var stormClouds = []; for (k = 0; k < 9; k++) { var cl = S.cloud(3 + r() * 2.5, "#6a667c", 0.95); cl.position.set(-70 + r() * 140, 28 + r() * 10, -110 + r() * 110); scene.add(cl); stormClouds.push(cl); }
  W.ticks.push(function (t, dt) {
    stormClouds.forEach(function (c, q) { c.position.x += dt * (0.5 + q % 3 * 0.3); if (c.position.x > 80) c.position.x = -80; });
    flags.forEach(function (fl, q) { var p = fl.geometry.attributes.position; for (var n = 0; n < p.count; n++) { var x = p.getX(n); p.setZ(n, Math.sin(t * 3 + x * 3 + q) * 0.12 * (x + 0.7)); } p.needsUpdate = true; });
  });

  // ======================================================================== A. the disguise
  // A dress-up trunk on a stump. Every word pops one piece onto Mischa.
  var DRESS = V(4.4, 0, 6.2);
  var stump = mesh(new T.CylinderGeometry(0.75, 0.85, 0.7, 16), trunkM, DRESS.x, 0.35, DRESS.z); stump.castShadow = true; scene.add(stump); K.round(W, DRESS.x, DRESS.z, 1);
  var trunk = new T.Group(); trunk.position.set(DRESS.x + 1.9, 0, DRESS.z + 0.2); trunk.rotation.y = -0.5; scene.add(trunk); K.round(W, trunk.position.x, trunk.position.z, 0.9);
  trunk.add(mesh(new T.BoxGeometry(1.5, 0.8, 0.9), std("#b86a8a", { r: 0.7 }), 0, 0.4, 0));
  [-0.5, 0.5].forEach(function (x) { trunk.add(mesh(new T.BoxGeometry(0.1, 0.82, 0.92), std("#ffd84a", { m: 0.5, r: 0.4 }), x, 0.4, 0)); });
  var lidPivot = new T.Group(); lidPivot.position.set(0, 0.8, -0.45); trunk.add(lidPivot);
  var lid = mesh(new T.BoxGeometry(1.5, 0.16, 0.9), std("#c87a9a", { r: 0.7 }), 0, 0.08, 0.45); lidPivot.add(lid);
  var trunkTag = K.label("DRESS-UP", "#ffe8f4", 2.2); trunkTag.position.set(0, 1.4, 0); trunk.add(trunkTag);
  // the pieces live on Mischa's head and body while we're here
  var headG = new T.Group(), bodyG = new T.Group();
  var greyM = std("#6a6678", { r: 0.9 }), darkM = std("#2a2636", { r: 0.5 }), inkM = CAST.inkMat();
  function tagTex(text, bg, fg, w, h) { return C.canvasTex(w || 256, h || 128, function (g, W2, H2) { g.fillStyle = bg; g.fillRect(0, 0, W2, H2); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; var lines = text.split("|"); g.font = "bold " + Math.floor(H2 / (lines.length + 1.2)) + "px Arial Rounded MT Bold, Arial, sans-serif"; lines.forEach(function (L, q) { g.fillText(L, W2 / 2, H2 / 2 + (q - (lines.length - 1) / 2) * H2 / (lines.length + 0.6)); }); }); }
  var PIECES = [];
  function piece(name, parent, build) { var g = new T.Group(); build(g); parent.add(g); g.userData.s0 = g.scale.clone(); g.visible = false; PIECES.push({ name: name, g: g }); return g; }
  // 1. a scribble wig
  piece("A scribble wig", headG, function (g) { g.position.set(0, 0.3, -0.02); for (var q = 0; q < 3; q++) { var l = mesh(CAST.scribbleLoop(0.26, C.rng(40 + q), 12, 0.03), inkM); l.scale.set(1.1, 0.5, 1); l.position.y = q * 0.05; g.add(l); } });
  // 2. enormous bushy eyebrows
  piece("Bushy eyebrows", headG, function (g) { g.position.set(0, 0.2, 0.3); [-1, 1].forEach(function (s) { var b = mesh(C.sphere(0.075, 12, 8), darkM, s * 0.12, 0, 0); b.scale.set(1.8, 0.6, 0.7); b.rotation.z = 0.35 * s; g.add(b); }); });
  // 3. sunglasses
  piece("Very cool sunglasses", headG, function (g) { g.position.set(0, 0.04, 0.34); [-1, 1].forEach(function (s) { var l = mesh(new T.CylinderGeometry(0.1, 0.1, 0.03, 18), std("#141018", { r: 0.15, m: 0.6 }), s * 0.12, 0, 0); l.rotation.x = H; g.add(l); }); g.add(mesh(new T.BoxGeometry(0.08, 0.025, 0.02), darkM, 0, 0.02, 0)); [-1, 1].forEach(function (s) { var arm = mesh(new T.BoxGeometry(0.02, 0.02, 0.3), darkM, s * 0.22, 0.01, -0.14); g.add(arm); }); });
  // 4. a magnificent mustache
  piece("A magnificent mustache", headG, function (g) { g.position.set(0, -0.11, 0.36); [-1, 1].forEach(function (s) { var m1 = mesh(C.sphere(0.06, 12, 8), darkM, s * 0.065, 0, 0); m1.scale.set(1.6, 0.7, 0.6); g.add(m1); var m2 = mesh(C.sphere(0.035, 10, 8), darkM, s * 0.15, 0.035, -0.01); g.add(m2); }); });
  // 5. a gray scribbly sweater
  var knit = C.canvasTex(128, 128, function (g, w, h) { g.fillStyle = "#7a7688"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a5668"; g.lineWidth = 4; for (var q = 0; q < 8; q++) { g.beginPath(); for (var x = 0; x <= w; x += 8) g.lineTo(x, q * 16 + 8 + ((x / 8) % 2) * 5); g.stroke(); } });
  piece("A gray sweater", bodyG, function (g) { var sw = mesh(new T.CylinderGeometry(0.25, 0.3, 0.42, 20), new T.MeshStandardMaterial({ map: knit, roughness: 1 }), 0, 0.42, 0); g.add(sw); var col = mesh(new T.TorusGeometry(0.2, 0.05, 8, 20), greyM, 0, 0.64, 0); col.rotation.x = H; g.add(col); });
  // 6. a droopy cape
  piece("A droopy cape", bodyG, function (g) { var cp = mesh(new T.PlaneGeometry(0.7, 0.75, 4, 4), std("#4a4660", { r: 0.8 }), 0, 0.36, -0.3); cp.material.side = T.DoubleSide; cp.rotation.x = 0.15; g.add(cp); });
  // 7. mittens
  piece("Grumpy mittens", bodyG, function (g) { [-1, 1].forEach(function (s) { g.add(mesh(C.sphere(0.09, 12, 10), greyM, s * 0.34, 0.36, 0.06)); }); });
  // 8. big gray boots over the sneakers
  piece("Big gray boots", bodyG, function (g) { [-1, 1].forEach(function (s) { var bt = mesh(new T.BoxGeometry(0.2, 0.18, 0.34), greyM, s * 0.12, 0.09, 0.05); g.add(bt); }); });
  // 9. a name tag
  piece("A name tag", bodyG, function (g) { var nt = mesh(new T.PlaneGeometry(0.34, 0.2), new T.MeshBasicMaterial({ map: tagTex("HELLO I'M|GRUMBLETON", "#ffffff", "#e83a5a", 256, 150) }), 0.06, 0.48, 0.31); g.add(nt); });
  // 10. a grumpy sign on a stick
  piece("A sign that says HMPH", bodyG, function (g) { g.position.set(0.42, 0, 0.1); g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 1.1, 6), std("#a8784a"), 0, 0.75, 0)); g.add(mesh(new T.PlaneGeometry(0.5, 0.3), new T.MeshBasicMaterial({ map: tagTex("HMPH.", "#f4f0e4", "#2a2638", 256, 150), side: T.DoubleSide }), 0, 1.35, 0.02)); });
  // 11. a tall top hat
  piece("A tall top hat", headG, function (g) { g.position.set(0, 0.42, -0.02); g.rotation.z = 0.12; g.add(mesh(new T.CylinderGeometry(0.26, 0.26, 0.03, 24), darkM, 0, 0, 0)); g.add(mesh(new T.CylinderGeometry(0.17, 0.17, 0.4, 24), darkM, 0, 0.2, 0)); g.add(mesh(new T.CylinderGeometry(0.172, 0.172, 0.06, 24), std("#7a7688"), 0, 0.06, 0)); });
  // 12. and, on top of the top hat, a lampshade
  piece("And a lampshade", headG, function (g) { g.position.set(0.05, 0.92, -0.02); g.rotation.z = -0.1; var ls = mesh(new T.CylinderGeometry(0.13, 0.3, 0.32, 20, 1, true), std("#fff0b8", { r: 0.8, e: "#ffd86a", ei: 0.15 }), 0, 0, 0); ls.material.side = T.DoubleSide; g.add(ls); for (var q = 0; q < 16; q++) { var a = q / 16 * Math.PI * 2; g.add(mesh(C.sphere(0.025, 6, 4), std("#ff7ab8"), Math.cos(a) * 0.3, -0.18, Math.sin(a) * 0.3)); } });
  function wear() { var m = M("mischa"); if (!m || !m.userData.parts) return; var P = m.userData.parts; if (headG.parent !== P.head) P.head.add(headG); if (bodyG.parent !== P.body) P.body.add(bodyG); }
  function showPieces(n) { PIECES.forEach(function (p, q) { p.g.visible = q < n; p.g.scale.copy(p.g.userData.s0); }); headG.visible = bodyG.visible = n > 0; }
  W.leave = function () { if (headG.parent) headG.parent.remove(headG); if (bodyG.parent) bodyG.parent.remove(bodyG); var m = M("mischa"); if (m) m.scale.setScalar(1); };
  var dresser = null;
  var stA = K.stage(W, {
    at: [0.4, 7.8], face: [DRESS.x, 1.6, DRESS.z], cam: [1.4, 2.5, 11.2, DRESS.x + 0.4, 2.15, DRESS.z],
    begin: function () {
      wear(); dresser = M("mischa");
      if (dresser) { dresser.position.set(DRESS.x, 0.7, DRESS.z); dresser.rotation.set(0, -0.35, 0); dresser.scale.setScalar(1.5); dresser.userData.mode = "scheme"; }
      AUDIO.sfx("squeak"); return tw(0.5, function (u) { lidPivot.rotation.x = -u * 1.9; });
    },
    target: function () { return DRESS.clone().add(V(0, 2.0, 0)); },
    hit: function (i) {
      var p = PIECES[(i - 1) % 12]; wear(); headG.visible = bodyG.visible = true; p.g.visible = true;
      AUDIO.sfx(i === 12 ? "honk" : i % 2 ? "pop" : "boing");
      var at = DRESS.clone().add(V(0, 2.2, 0));
      C.burst(scene, at, { color: S.BRIGHT[i % 8], n: 30, speed: 3, up: 2 });
      K.flashLabel(scene, p.name + "!", at.clone().add(V(0, 1.6, 0)), i === 12 ? "#ffe46a" : "#fff4fa", 3.4);
      if (dresser) dresser.userData.mode = i === 12 ? "cheer" : ["happy", "scheme", "point", "cheer"][i % 4];
      return tw(0.55, function (u) { var s = C.easeOut(u) * (1 + Math.sin(u * Math.PI) * 0.4); p.g.scale.copy(p.g.userData.s0).multiplyScalar(Math.max(0.001, s)); if (dresser) dresser.rotation.y = -0.35 + Math.sin(u * Math.PI * 2) * 0.3; });
    },
    win: function () {
      if (dresser) dresser.userData.mode = "cheer";
      AUDIO.sfx("fanfare");
      // the guards fall for it: the drawbridge comes down with a clatter
      return wait(0.5).then(function () { AUDIO.sfx("rumble"); return tw(1.6, function (u) { setBridge(C.easeOut(u)); lidPivot.rotation.x = -1.9 * (1 - u); }); }).then(function () {
        C.burst(scene, V(0, 0.5, -11), { color: "#d8d4e8", n: 60, speed: 4 });
        if (dresser) { dresser.scale.setScalar(1); dresser.userData.mode = "idle"; }
        return wait(0.4);
      });
    },
    reset: function () { wear(); showPieces(0); setBridge(0); lidPivot.rotation.x = 0; },
    done: function () { wear(); showPieces(12); setBridge(1); lidPivot.rotation.x = 0; },
  });

  // ======================================================================== B. sneaking past the guards
  var SPOTS = [
    [-3.2, -17.2, "barrel"], [-8.6, -18.6, "crates"], [-12, -23, "hay"], [-7.4, -26.4, "armor"], [-2.4, -23.6, "well"], [3.6, -21, "cart"],
    [9.6, -18, "barrels"], [12, -24.4, "statue"], [8, -28.6, "bush"], [3, -30.8, "buckets"], [-4.6, -32, "barrow"], [-0.6, -34.6, "banner"],
  ];
  var woodM = gm("#8a8494", "#c8945a", { r: 0.85 }), metalM = gm("#9a98a8", "#e8c87a", { r: 0.35, m: 0.6 }), hayM = gm("#b8b4a4", "#ffd86a", { r: 1 }), clothM = gm("#5a5670", "#e8564a", { r: 0.8 });
  var hide = SPOTS.map(function (s, q) {
    var g = new T.Group(); g.position.set(s[0], 0, s[1]); scene.add(g); var kind = s[2];
    if (kind === "barrel" || kind === "barrels") { (kind === "barrel" ? [[0, 0]] : [[-0.5, 0], [0.5, 0], [0, 0.6]]).forEach(function (b) { var br = mesh(new T.CylinderGeometry(0.5, 0.45, 1.2, 14), woodM, b[0], 0.6, b[1]); g.add(br); [0.25, 0.95].forEach(function (y) { var hb = mesh(new T.TorusGeometry(0.5, 0.04, 6, 18), metalM, b[0], y, b[1]); hb.rotation.x = H; g.add(hb); }); }); }
    else if (kind === "crates") { g.add(mesh(new T.BoxGeometry(1.2, 1.2, 1.2), woodM, 0, 0.6, 0)); g.add(mesh(new T.BoxGeometry(0.9, 0.9, 0.9), woodM, 0.3, 1.65, 0.1)); }
    else if (kind === "hay") { var hy = mesh(new T.BoxGeometry(2, 1.1, 1.2), hayM, 0, 0.55, 0); g.add(hy); g.add(mesh(new T.BoxGeometry(1.6, 0.9, 1.1), hayM, 0.2, 1.5, 0)); }
    else if (kind === "armor") { g.add(mesh(new T.CylinderGeometry(0.35, 0.4, 1.2, 12), metalM, 0, 1.1, 0)); g.add(mesh(C.sphere(0.32, 14, 10), metalM, 0, 2.0, 0)); g.add(mesh(new T.BoxGeometry(0.3, 0.06, 0.05), darkM, 0, 2.02, 0.3)); [-1, 1].forEach(function (sx) { g.add(mesh(new T.CylinderGeometry(0.1, 0.1, 0.9, 8), metalM, sx * 0.45, 0.45, 0)); g.add(mesh(new T.CylinderGeometry(0.09, 0.09, 0.9, 8), metalM, sx * 0.5, 1.2, 0)); }); g.add(mesh(new T.BoxGeometry(0.06, 2.6, 0.06), metalM, 0.7, 1.3, 0)); }
    else if (kind === "well") { var wl = mesh(new T.CylinderGeometry(1, 1.05, 0.9, 18, 1, true), stoneMat([2, 1], "#c8ecff"), 0, 0.45, 0); wl.material.side = T.DoubleSide; g.add(wl); g.add(mesh(new T.CylinderGeometry(0.92, 0.92, 0.1, 18), moatM, 0, 0.5, 0)); [-1, 1].forEach(function (sx) { g.add(mesh(new T.BoxGeometry(0.12, 1.8, 0.12), woodM, sx * 0.9, 1.3, 0)); }); var rf = mesh(new T.ConeGeometry(1.4, 0.8, 4), roofM, 0, 2.5, 0); rf.rotation.y = Math.PI / 4; g.add(rf); }
    else if (kind === "cart") { g.add(mesh(new T.BoxGeometry(2, 0.8, 1.2), woodM, 0, 0.9, 0)); [-1, 1].forEach(function (sx) { var wh = mesh(new T.CylinderGeometry(0.45, 0.45, 0.12, 14), woodM, sx * 0.7, 0.45, 0.66); wh.rotation.x = H; g.add(wh); }); }
    else if (kind === "statue") { g.add(mesh(new T.BoxGeometry(1.2, 0.8, 1.2), stoneMat([1, 1], "#fff0c8"), 0, 0.4, 0)); var sb = CAST.buildScribbler(77, 1.8); sb.position.y = 0.8; sb.traverse(function (o) { if (o.isMesh) o.material = stoneMat([1, 1], "#fff0c8"); }); g.add(sb); }
    else if (kind === "bush") { for (var bq = 0; bq < 3; bq++) g.add(mesh(CAST.scribbleLoop(0.8, C.rng(90 + bq), 12, 0.06), leafMs[bq % 4], (bq - 1) * 0.5, 0.8, 0)); }
    else if (kind === "buckets") { [[0, 0, 0], [0.55, 0, 0.1], [0.28, 0.6, 0.05]].forEach(function (b) { g.add(mesh(new T.CylinderGeometry(0.32, 0.25, 0.6, 12), metalM, b[0], b[1] + 0.3, b[2])); }); }
    else if (kind === "barrow") { var bw = mesh(new T.BoxGeometry(1.4, 0.6, 1), woodM, 0, 0.7, 0); bw.rotation.z = 0.15; g.add(bw); var wh2 = mesh(new T.CylinderGeometry(0.3, 0.3, 0.1, 12), woodM, 0.8, 0.3, 0); wh2.rotation.x = H; g.add(wh2); }
    else if (kind === "banner") { g.add(mesh(new T.BoxGeometry(0.12, 3.2, 0.12), woodM, -0.9, 1.6, 0)); g.add(mesh(new T.BoxGeometry(0.12, 3.2, 0.12), woodM, 0.9, 1.6, 0)); var bn = mesh(new T.PlaneGeometry(1.8, 2.4, 4, 6), clothM, 0, 1.8, 0.02); bn.material.side = T.DoubleSide; g.add(bn); }
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    K.round(W, s[0], s[1], 0.9);
    var hit = new T.Mesh(new T.SphereGeometry(1.3, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 1; g.add(hit);
    var gl = C.glowSprite("#7affb0", 3.4, 0); gl.position.y = 1.2; g.add(gl);
    return { g: g, hit: hit, gl: gl, used: false, kind: kind };
  });
  // the guards: two big Scribblers with lanterns that sweep the courtyard
  var guards = [[-6.5, -22], [6.5, -26]].map(function (p, q) {
    var gd = CAST.buildScribbler(300 + q, 2.2); gd.position.set(p[0], 0, p[1]); scene.add(gd);
    var lantern = new T.Group(); lantern.position.set(0.7, 1.4, 0.5); gd.add(lantern);
    lantern.add(mesh(new T.BoxGeometry(0.3, 0.4, 0.3), std("#ffe48a", { e: "#ffc840", ei: 1 }), 0, 0, 0));
    var beamM = new T.MeshBasicMaterial({ color: "#fff2a0", transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
    var beam = new T.Mesh(new T.ConeGeometry(2.2, 7, 24, 1, true), beamM); beam.rotation.x = -H; beam.position.set(0, -0.6, 3.6); lantern.add(beam);
    var hat = mesh(new T.CylinderGeometry(0.4, 0.5, 0.5, 12), std("#3a3648"), 0, 2.4, 0); gd.add(hat);
    gd.userData.spin = q ? -0.5 : 0.6; gd.userData.beam = beam; gd.userData.huh = 0;
    K.round(W, p[0], p[1], 1.2);
    return gd;
  });
  W.ticks.push(function (t, dt) {
    guards.forEach(function (gd, q) {
      if (!gd.visible) return; CAST.animate(gd, dt);
      if (gd.userData.huh > 0) { gd.userData.huh -= dt; return; }
      gd.rotation.y = Math.sin(t * gd.userData.spin + q * 2) * 1.6 + q * Math.PI;
    });
    hide.forEach(function (h) { if (h.lit) h.gl.material.opacity = 0.55 + Math.sin(t * 7) * 0.35; });
  });
  var sneakAt = 0;
  function sneakTo(h, q) {
    var I = isla(), from = I.position.clone(), to = h.g.position.clone().add(V(0.6, 0, 1.3));
    I.userData.mode = "walk"; I.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    var team = GAME.members().map(function (id) { return M(id); }).filter(function (m) { return m && m.parent; });
    var tf = team.map(function (m) { return m.position.clone(); });
    AUDIO.sfx("tick");
    return tw(0.9, function (u) {
      var e = C.ease(u); I.position.lerpVectors(from, to, e); I.position.y = Math.abs(Math.sin(u * Math.PI * 4)) * 0.12;
      team.forEach(function (m, n) { var a = n / Math.max(1, team.length) * Math.PI + 0.3, dst = to.clone().add(V(Math.cos(a) * 1.3 - 0.3, 0, Math.sin(a) * 0.9 + 0.4)); m.position.lerpVectors(tf[n], dst, C.ease(Math.min(1, u * 1.15))); m.userData.mode = u < 1 ? "walk" : "idle"; });
    }).then(function () { I.position.y = 0; I.userData.mode = "kneel"; I.rotation.y = Math.PI; team.forEach(function (m) { m.userData.mode = "idle"; }); });
  }
  var stB = K.stage(W, {
    at: [0, -12.4], face: [0, 1, -26], cam: [0, 14.5, -15.5, 0, -1.5, -29],
    choose: function () {
      var want = hide[sneakAt % 12], free = hide.filter(function (h) { return !h.used; });
      if (!free.length) return Promise.resolve();
      if (want.used) want = free[0];
      want.lit = true;
      function ask(first) {
        return GAME.pick(free.map(function (h) { return h.hit; }), first ? "Tap the GREEN hiding spot. It's safe!" : "Not that one! A guard will see you! Find the green one.", free.indexOf(want)).then(function (n) {
          var h = free[n];
          if (h === want) { AUDIO.sfx("choice"); want.lit = false; want.gl.material.opacity = 0; return; }
          // a guard swings round: "Hm?"
          AUDIO.sfx("squeak"); var gd = guards[n % 2]; gd.userData.huh = 1.2; gd.rotation.y = Math.atan2(h.g.position.x - gd.position.x, h.g.position.z - gd.position.z);
          K.flashLabel(scene, "Hm?", gd.position.clone().add(V(0, 4, 0)), "#ffe46a", 2.2);
          return ask(false);
        });
      }
      return ask(true);
    },
    target: function () { return hide[sneakAt % 12].g.position.clone().add(V(0, 1.2, 0)); },
    hit: function (i) { var h = hide[(i - 1) % 12]; h.used = true; h.lit = false; h.gl.material.opacity = 0; sneakAt = i; return sneakTo(h, i); },
    win: function () { isla().userData.mode = "cheer"; AUDIO.sfx("fanfare"); return wait(0.8); },
    reset: function () { sneakAt = 0; hide.forEach(function (h) { h.used = false; h.lit = false; h.gl.material.opacity = 0; }); },
    done: function () { sneakAt = 12; hide.forEach(function (h) { h.used = true; h.lit = false; h.gl.material.opacity = 0; }); },
  });

  // ======================================================================== C. the Scribbler swarm
  var FRONT = V(0, 0, -22.5);
  var shaker = new T.Group(); shaker.position.set(-2.4, 0, -21.0); scene.add(shaker);
  var shTex = S.stripes("#ff9ac8", "#fff4f8", 10, true);
  var shBody = new T.Group(); shBody.position.y = 1.0; shaker.add(shBody);
  shBody.add(mesh(new T.CylinderGeometry(0.55, 0.6, 1.6, 22), new T.MeshStandardMaterial({ map: shTex, roughness: 0.5 }), 0, 0, 0));
  shBody.add(mesh(new T.CylinderGeometry(0.58, 0.58, 0.35, 22), std("#e8e8f0", { m: 0.8, r: 0.25 }), 0, 0.95, 0));
  shBody.add(mesh(new T.SphereGeometry(0.58, 22, 12, 0, Math.PI * 2, 0, H), std("#e8e8f0", { m: 0.8, r: 0.25 }), 0, 1.1, 0));
  for (k = 0; k < 7; k++) { var ha = k / 7 * Math.PI * 2; shBody.add(mesh(C.sphere(0.06, 6, 4), std("#2a2636"), Math.cos(ha) * 0.3, 1.62, Math.sin(ha) * 0.3)); }
  [-1, 1].forEach(function (s) { var wh = mesh(new T.CylinderGeometry(0.4, 0.4, 0.14, 16), std("#ffd84a", { r: 0.5 }), s * 0.66, 0.4, 0); wh.rotation.z = H; shaker.add(wh); });
  shaker.add(mesh(new T.BoxGeometry(1.2, 0.2, 0.6), std("#a87aff"), 0, 0.42, 0));
  var shTag = K.label("SPRINKLE SHAKER 3000", "#ffe8f4", 3); shTag.position.set(0, 3.0, 0); shaker.add(shTag);
  K.round(W, shaker.position.x, shaker.position.z, 0.9);
  var swarm = [];
  for (k = 0; k < 12; k++) {
    var row = Math.floor(k / 4), col = k % 4;
    var sc = CAST.buildScribbler(500 + k, 1.25 + (k % 3) * 0.15);
    sc.userData.home = V((col - 1.5) * 3.0 + (row % 2) * 1.2, 0, -28 - row * 2.6);
    sc.position.copy(sc.userData.home); scene.add(sc); swarm.push(sc);
  }
  // order: front row first, from the middle out
  var ORDER = [1, 2, 0, 3, 5, 6, 4, 7, 9, 10, 8, 11];
  var flutter = [];
  function butterfly(at, q) {
    var g = new T.Group(); g.position.copy(at); scene.add(g);
    var wm = new T.MeshStandardMaterial({ color: S.BRIGHT[q % 8], emissive: S.BRIGHT[(q + 3) % 8], emissiveIntensity: 0.25, side: T.DoubleSide, roughness: 0.5 });
    var wings = [-1, 1].map(function (s) { var p = new T.Group(); g.add(p); var w1 = mesh(C.sphere(0.4, 12, 8), wm, s * 0.38, 0.1, 0); w1.scale.set(1, 0.08, 0.8); p.add(w1); var w2 = mesh(C.sphere(0.28, 12, 8), wm, s * 0.3, 0.1, -0.42); w2.scale.set(1, 0.08, 0.8); p.add(w2); return p; });
    var bod = mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 8), std("#2a2636"), 0, 0.1, -0.1); bod.rotation.x = H; g.add(bod);
    g.userData = { wings: wings, t: q, vx: (Math.random() - 0.5) * 1.4, vz: (Math.random() - 0.5) * 1.4 };
    flutter.push(g); return g;
  }
  W.ticks.push(function (t, dt) {
    swarm.forEach(function (sc, q) { if (!sc.visible || sc.userData.gone) return; CAST.animate(sc, dt); sc.position.x = sc.userData.home.x + Math.sin(t * 1.3 + q) * 0.25; });
    for (var q = flutter.length - 1; q >= 0; q--) {
      var b = flutter[q], u = b.userData; u.t += dt;
      u.wings[0].rotation.z = Math.sin(u.t * 18) * 0.9; u.wings[1].rotation.z = -Math.sin(u.t * 18) * 0.9;
      b.position.y += dt * 1.6; b.position.x += u.vx * dt + Math.sin(u.t * 3) * dt; b.position.z += u.vz * dt;
      if (b.position.y > 30) { scene.remove(b); flutter.splice(q, 1); }
    }
  });
  function sprinkleStream(from, to, q) {
    var bits = [], n = 40;
    for (var b = 0; b < n; b++) { var sp = mesh(new T.CylinderGeometry(0.04, 0.04, 0.22, 6), std(S.BRIGHT[(b + q) % 8], { r: 0.4 }), from.x, from.y, from.z); sp.rotation.set(Math.random() * 3, Math.random() * 3, 0); scene.add(sp); bits.push({ m: sp, d: b / n * 0.35, o: V((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8) }); }
    return tw(0.95, function (u) {
      bits.forEach(function (bt) { var e = Math.max(0, Math.min(1, (u - bt.d) / 0.6)); bt.m.visible = e > 0 && e < 1; bt.m.position.lerpVectors(from, to, e).addScaledVector(bt.o, Math.sin(e * Math.PI)); bt.m.position.y += Math.sin(e * Math.PI) * 2.2; bt.m.rotation.x += 0.3; });
    }).then(function () { bits.forEach(function (bt) { scene.remove(bt.m); }); });
  }
  var stC = K.stage(W, {
    at: [0.2, -21.2], face: [0, 1, -30], cam: [5.6, 5.4, -14.6, -0.6, 1.2, -30],
    begin: function () { swarm.forEach(function (sc) { sc.userData.mode = "walk"; }); return tw(1.2, function (u) { swarm.forEach(function (sc) { if (!sc.userData.gone) sc.position.z = sc.userData.home.z - 4 * (1 - u); }); }).then(function () { swarm.forEach(function (sc) { sc.userData.mode = "idle"; }); }); },
    target: function (q) { var sc = swarm[ORDER[q % 12]]; return sc.position.clone().add(V(0, 1, 0)); },
    hit: function (i) {
      var sc = swarm[ORDER[(i - 1) % 12]], from = shaker.position.clone().add(V(0, 2.6, 0)), to = sc.position.clone().add(V(0, 0.9, 0));
      AUDIO.sfx("launch");
      var shake = tw(0.5, function (u) { shBody.rotation.x = -Math.sin(u * Math.PI) * 0.7; shBody.rotation.z = Math.sin(u * Math.PI * 6) * 0.08; });
      return Promise.all([shake, sprinkleStream(from, to, i)]).then(function () {
        sc.userData.gone = true; sc.userData.mode = "hit"; CAST.cheerScribbler(sc, 1); AUDIO.sfx("giggle");
        C.burst(scene, to, { color: S.BRIGHT[i % 8], n: 60, speed: 5 });
        return tw(0.5, function (u) { sc.rotation.y += 0.5; sc.scale.setScalar(Math.max(0.01, 1 - u)); }).then(function () { sc.visible = false; butterfly(to, i); });
      });
    },
    win: function () { AUDIO.sfx("fanfare"); return wait(1.2); },
    reset: function () { swarm.forEach(function (sc) { sc.visible = true; sc.userData.gone = false; sc.scale.setScalar(1); sc.rotation.set(0, 0, 0); sc.position.copy(sc.userData.home); CAST.cheerScribbler(sc, 0); }); },
    done: function () { swarm.forEach(function (sc) { sc.visible = false; sc.userData.gone = true; }); },
  });

  // ======================================================================== D. the Grand Grudge
  var grudge = CAST.buildGrudge(); var GH = V(KEEP.x, 2.6, KEEP.z + 9.5); grudge.position.copy(GH); scene.add(grudge);
  var gP = grudge.userData.parts, gCloud = [];
  gP.body.children.forEach(function (o) { if (o.isMesh && o.material && o.material.isMeshStandardMaterial && o.material !== CAST.inkMat() && gCloud.indexOf(o.material) < 0) gCloud.push(o.material); });
  gP.face.position.z = 3.9; gP.face.scale.setScalar(1.25);
  var gCloudA = gCloud.map(function (m) { return m.color.clone(); }), gCloudB = [new T.Color("#d8c8ff"), new T.Color("#ffc8e4")];
  function calmGrudge(kk) {
    grudge.userData.calm = kk; var s = 1 - 0.55 * kk; grudge.scale.setScalar(s);
    grudge.position.y = GH.y - kk * 2.2;
    gCloud.forEach(function (m, q) { m.color.copy(gCloudA[q]).lerp(gCloudB[q % 2], kk); });
    if (gP.glow) gP.glow.material.color.set(kk > 0.5 ? "#ff9ad8" : "#8a3ab8");
    gP.loops.forEach(function (l, q) { if (!l.userData.happy) l.userData.happy = std(S.BRIGHT[q % 8], { r: 0.5, e: S.BRIGHT[q % 8], ei: 0.2 }); l.material = kk > 0.5 ? l.userData.happy : CAST.inkMat(); });
  }
  W.ticks.push(function (t, dt) { if (grudge.visible) CAST.animate(grudge, dt); });
  var lastWord = "";
  W.onWord = function (w) { lastWord = w; };
  function kindHeart(word, q) {
    var from = isla().position.clone().add(V(0, 1.6, 0)), to = grudge.position.clone().add(V(0, 5 * grudge.scale.y, 2 * grudge.scale.y));
    var h = mesh(new T.ExtrudeGeometry(CAST.heartShape ? CAST.heartShape(0.5) : new T.Shape(), { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), std(S.BRIGHT[q % 8], { e: S.BRIGHT[q % 8], ei: 0.5 }), from.x, from.y, from.z);
    h.geometry.center(); scene.add(h);
    var gl = C.glowSprite(S.BRIGHT[q % 8], 3, 0.8); h.add(gl);
    var tag = word ? K.label(word, "#fffaf0", 3.4) : null; if (tag) { tag.position.y = 1.1; h.add(tag); }
    AUDIO.sfx("sing", 72 + (q % 6) * 2);
    return tw(1.3, function (u) { var e = C.ease(u); h.position.lerpVectors(from, to, e); h.position.y += Math.sin(u * Math.PI) * 3; h.rotation.y = u * 6; h.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.4); })
      .then(function () { scene.remove(h); if (tag) tag.material.map.dispose(); return to; });
  }
  var stD = K.stage(W, {
    at: [0, -25.5], face: [0, 9, -41], cam: [2.4, 4.2, -16.8, 0, 9.0, -31],
    begin: function () { headG.visible = bodyG.visible = false; grudge.visible = true; grudge.userData.mode = "idle"; AUDIO.sfx("roar"); return wait(0.4); },
    target: function () { return grudge.position.clone().add(V(0, 5 * grudge.scale.y, 0)); },
    hit: function (i) {
      return kindHeart(lastWord, i).then(function (to) {
        AUDIO.sfx("chord"); C.burst(scene, to, { color: "#ffd8f0", n: 70, speed: 6, grav: 0 });
        var k0 = (i - 1) / 12, k1 = i / 12;
        // a few pages flutter loose and fall, already blank
        for (var q = 0; q < 3; q++) { var pg = gP.pages[(i * 3 + q) % gP.pages.length]; if (pg) pg.visible = i < 12; }
        return tw(0.8, function (u) { calmGrudge(C.lerp(k0, k1, C.easeOut(u))); grudge.rotation.z = Math.sin(u * Math.PI * 3) * 0.06 * (1 - u); });
      });
    },
    miss: function () { AUDIO.sfx("thunder"); var y0 = grudge.position.y; return tw(0.6, function (u) { grudge.position.y = y0 + Math.sin(u * Math.PI) * 0.6; }); },
    win: function () { AUDIO.sfx("swell"); gP.pages.forEach(function (p) { p.visible = false; }); return tw(1.2, function (u) { grudge.rotation.y = u * Math.PI * 2; }).then(function () { grudge.rotation.y = 0; return wait(0.4); }); },
    reset: function () { grudge.visible = true; calmGrudge(0); gP.pages.forEach(function (p) { p.visible = true; }); },
    done: function () { grudge.visible = true; calmGrudge(1); gP.pages.forEach(function (p) { p.visible = false; }); },
  });

  // ======================================================================== B2. the hall of grumpy portraits (inside the west wall)
  // Mischa's old grudge paintings. Every word repaints one with colour and a smile.
  var SUBJ = ["cat", "cloud", "frog", "marsh", "star", "bat", "toaster", "cake", "duck", "hamster", "sun", "moon"];
  function portraitTex(q, happy) {
    return C.canvasTex(256, 320, function (g, w, h) {
      var bg = happy ? ["#ffd0e4", "#c8ecff", "#fff0b0", "#d8ccff", "#c8f0c8", "#ffd8b8"][q % 6] : "#8a8698";
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      var cx = w / 2, cy = h * 0.5, R2 = 78, face = happy ? ["#ffb070", "#ffffff", "#7ad870", "#fff4ec", "#ffd84a", "#a87aff", "#c8c8d8", "#ff9ac8", "#ffe86a", "#ffc8a0", "#ffb84a", "#f4f0ff"][q] : "#5a5668";
      var kind = SUBJ[q];
      g.fillStyle = face; g.strokeStyle = "#2a2638"; g.lineWidth = 6;
      if (kind === "toaster" || kind === "cake") { g.beginPath(); g.rect(cx - 80, cy - 60, 160, 130); g.fill(); g.stroke(); }
      else if (kind === "star") { g.beginPath(); for (var a = 0; a < 10; a++) { var rr = a % 2 ? 40 : 92, an = a / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); }
      else { g.beginPath(); g.arc(cx, cy, R2, 0, Math.PI * 2); g.fill(); g.stroke(); }
      if (kind === "cat" || kind === "bat" || kind === "hamster") { [-1, 1].forEach(function (s2) { g.beginPath(); g.moveTo(cx + s2 * 30, cy - 66); g.lineTo(cx + s2 * 70, cy - 112); g.lineTo(cx + s2 * 74, cy - 40); g.closePath(); g.fill(); g.stroke(); }); }
      g.fillStyle = "#2a2638";
      [-1, 1].forEach(function (s2) { g.beginPath(); g.arc(cx + s2 * 28, cy - 12, 9, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.beginPath(); if (happy) { g.moveTo(cx + s2 * 14, cy - 34); g.quadraticCurveTo(cx + s2 * 28, cy - 44, cx + s2 * 42, cy - 34); } else { g.moveTo(cx + s2 * 12, cy - 40); g.lineTo(cx + s2 * 44, cy - 28); } g.stroke(); });
      g.lineWidth = 7; g.beginPath(); if (happy) g.arc(cx, cy + 14, 30, 0.15 * Math.PI, 0.85 * Math.PI); else g.arc(cx, cy + 52, 28, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke();
      if (happy) { g.fillStyle = "rgba(255,120,160,0.45)"; [-1, 1].forEach(function (s2) { g.beginPath(); g.arc(cx + s2 * 52, cy + 14, 14, 0, Math.PI * 2); g.fill(); }); }
      else { g.strokeStyle = "rgba(40,36,56,0.55)"; g.lineWidth = 3; for (var sc2 = 0; sc2 < 9; sc2++) { g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } }
    });
  }
  var hall = new T.Group(); scene.add(hall);
  var frameM = std("#c89a4a", { m: 0.5, r: 0.35 });
  var portraits = [];
  for (k = 0; k < 12; k++) {
    var pcol = k % 6, prow = Math.floor(k / 6), pz = -17.6 - pcol * 3.0, py = prow ? 4.15 : 1.95;
    var pf = new T.Group(); pf.position.set(-14.15, py, pz); pf.rotation.y = H; hall.add(pf);
    pf.add(mesh(new T.BoxGeometry(1.7, 2.1, 0.14), frameM, 0, 0, -0.04));
    var sad = new T.MeshStandardMaterial({ map: portraitTex(k, false), roughness: 0.9 });
    var glad = new T.MeshStandardMaterial({ map: portraitTex(k, true), roughness: 0.8, transparent: true, opacity: 0, emissive: "#ffffff", emissiveIntensity: 0.05 });
    pf.add(mesh(new T.PlaneGeometry(1.4, 1.8), sad, 0, 0, 0.04));
    var gp = mesh(new T.PlaneGeometry(1.4, 1.8), glad, 0, 0, 0.05); pf.add(gp);
    portraits.push({ g: pf, glad: glad });
  }
  var PORDER = [0, 6, 1, 7, 2, 8, 3, 9, 4, 10, 5, 11];
  function paintPortrait(p, kk) { p.glad.opacity = kk; }
  var brush = new T.Group(); brush.add(mesh(new T.CylinderGeometry(0.05, 0.05, 1.0, 8), std("#a8784a"), 0, 0, 0)); var bristle = mesh(new T.ConeGeometry(0.11, 0.3, 10), std("#ff7ab8"), 0, -0.6, 0); bristle.rotation.x = Math.PI; brush.add(bristle); brush.visible = false; scene.add(brush);
  var stB2 = K.stage(W, {
    at: [-8.6, -25.4], face: [-14, 3, -25.4], cam: [-3.0, 4.4, -23.4, -14.1, 3.0, -25.8],
    target: function (q) { return portraits[PORDER[q % 12]].g.position.clone().add(V(0.4, 0, 0)); },
    hit: function (i) {
      var p = portraits[PORDER[(i - 1) % 12]], at = p.g.position.clone().add(V(0.5, 0, 0)); brush.visible = true; AUDIO.sfx("splash");
      return tw(0.9, function (u) { brush.position.set(at.x + 0.2, at.y + Math.sin(u * Math.PI * 4) * 0.6, at.z + Math.cos(u * Math.PI * 4) * 0.5); brush.rotation.z = -0.6 + Math.sin(u * 20) * 0.3; paintPortrait(p, C.easeOut(u)); })
        .then(function () { brush.visible = false; AUDIO.sfx("giggle"); C.burst(scene, at, { color: S.BRIGHT[i % 8], n: 50, speed: 4 }); });
    },
    win: function () { AUDIO.sfx("fanfare"); return wait(1.0); },
    reset: function () { portraits.forEach(function (p) { paintPortrait(p, 0); }); },
    done: function () { portraits.forEach(function (p) { paintPortrait(p, 1); }); },
  });

  // ======================================================================== C2. the tower stairs (a candy spiral up to the keep)
  var STAIR = V(6.2, 0, -30.2), steps = [];
  for (k = 0; k < 12; k++) {
    var sa = 0.35 - k / 11 * Math.PI * 1.15, sr = 5.4;
    var stp = new T.Group(); stp.position.set(STAIR.x + Math.cos(sa) * sr, 0.45 + k * 0.5, STAIR.z + Math.sin(sa) * sr); stp.rotation.y = -sa; scene.add(stp);
    stp.add(mesh(new T.BoxGeometry(1.0, 0.3, 2.3), new T.MeshStandardMaterial({ map: S.stripes(S.BRIGHT[k % 8], "#fff4f8", 8, true), roughness: 0.5 }), 0, 0, 0));
    stp.add(mesh(new T.BoxGeometry(1.05, 0.1, 2.35), std("#fff4f8", { r: 0.4 }), 0, 0.19, 0));
    var sgl = C.glowSprite(S.BRIGHT[k % 8], 2.2, 0.35); sgl.position.y = -0.4; stp.add(sgl);
    stp.userData.y0 = stp.position.y; steps.push(stp);
  }
  var topDoor = mesh(new T.PlaneGeometry(1.6, 2.2), new T.MeshBasicMaterial({ color: "#ffe48a", transparent: true, opacity: 0 }), KEEP.x + 2.2, 7.2, KEEP.z + 3.6); scene.add(topDoor);
  var stC2 = K.reveal(W, {
    items: steps, at: [1.6, -19.6], face: [6, 4.5, -30], cam: [-11.5, 6.5, -16.5, 6.2, 7.5, -31], lift: 0.4, sfx: "place", color: "#ffe8f4",
    on: function (it, kk) { it.visible = true; it.scale.setScalar(Math.max(0.001, C.easeOut(kk))); it.position.y = it.userData.y0 - (1 - C.easeOut(kk)) * 1.5; },
    win: function () { AUDIO.sfx("fanfare"); return tw(1.0, function (u) { topDoor.material.opacity = u * 0.85; }).then(function () { return wait(0.4); }); },
    reset: function () { topDoor.material.opacity = 0; }, done: function () { topDoor.material.opacity = 0.85; },
  });

  // ---- after the Grudge is calm, the whole land blooms (the "calm" cutscene drives this)
  var TIMES = {
    gray: { top: "#3e3a4e", mid: "#7a7690", bot: "#aaa6b8", stars: 0, hemi: 0.62, sunI: 0.8, sunC: "#f0ecff", fog: "#8e8a9c", sunSize: 0.6, lamps: 0 },
    calm: { top: "#6ab0ff", mid: "#ffc8e8", bot: "#fff0d0", stars: 0, hemi: 0.6, sunI: 1.05, sunC: "#fff0d8", fog: "#f4d8f0", sunSize: 1.4, lamps: 0 },
  };
  function setColor(kk) {
    bloom(kk); drizzle.visible = kk < 0.5;
    stormClouds.forEach(function (c) { c.traverse(function (o) { if (o.material && o.material.color) o.material.color.set(kk > 0.5 ? "#fff4fa" : "#6a667c"); }); });
    K.retime(W, kk > 0.5 ? TIMES.calm : TIMES.gray);
  }
  // stages: 0 disguise, 1 sneak, 2 portraits, 3 swarm, 4 stairs, 5 the Grand Grudge
  function setStage(s) {
    wear(); showPieces(s >= 1 && s <= 4 ? 12 : 0);
    setBridge(s >= 1 ? 1 : 0);
    guards.forEach(function (g) { g.visible = s <= 1; });
    swarm.forEach(function (sc) { sc.visible = s === 3 && !sc.userData.gone; }); shaker.visible = s === 3;
    steps.forEach(function (st) { if (s !== 4) st.visible = false; }); topDoor.visible = s === 4;
    grudge.visible = s >= 5; if (s < 5) calmGrudge(0);
    setColor(0);
  }
  W.stages = [stA, stB, stB2, stC, stC2, stD];
  W.spawn = { x: 0, z: 22, face: Math.PI };
  W.letterSpots = [[-14, 12], [16, 8], [-24, -2], [26, 18], [-8, 24], [10, 26], [-28, 20]];
  W.hatSpot = [8, 2];
  W.setStage = setStage;
  W.reset = function () { setStage(0); };
  W.look = { bloom: 0.3, vig: 0.34, warm: -0.02 };
  W.objs = {
    castle: castle, keep: keep, KEEP: KEEP, crownSpot: crownSpot, grudge: grudge, calmGrudge: calmGrudge, bridge: setBridge, swarm: swarm, guards: guards,
    butterfly: butterfly, setColor: setColor, bloom: bloom, trees: trees, crumples: crumples, setTime: function (n) { K.retime(W, TIMES[n]); },
  };
  return W;
});
