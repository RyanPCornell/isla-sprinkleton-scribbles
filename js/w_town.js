// ============================================================================
//  CHAPTERS 3 AND 9: SPRINKLETON
//  A round town square of candy houses around the Wishing Fountain, with the
//  harbor to the south. Two sets:
//   "town" (chapter 3, daytime, everything gray):
//     A. Paint the Town: every word splashes the colour back onto one house.
//     B. The Tallest Cake: every word drops one more layer onto Biscuit's cake.
//     C. Scribbler Scramble: tap the glowing Scribbler, spell, and it turns
//        into a rainbow ribbon.
//   "jubilee" (chapter 9, the evening of the Rainbow Jubilee):
//     A. Mischa's Last Page: every word writes one kind line in her notebook.
//     B. The Fireworks Finale: every word launches one firework.
// ============================================================================
KIT.register("town", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, S = SWEET;
  var W = K.World("town"), r = C.rng(303), i, k, H = Math.PI / 2;
  var B0 = W.B0 = K.base({
    fog: "#ffe8f2", fogNear: 60, fogFar: 200,
    sky: { top: "#5ab0ff", mid: "#c8e4ff", bot: "#ffe4f0", sunDir: V(-0.3, 0.5, -0.8), sun: "#fff6d0", sunSize: 1 },
    env: ["#c8e4ff", "#ffe8f4", "#c8b8a8"],
    light: { sky: "#fff8f0", ground: "#c8b8a8", hemi: 0.55, sun: "#fff4dc", sunI: 1.0, sunPos: V(18, 42, 22), shadowR: 40 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  var R = 19, HARBOR = 27;
  W.heightAt = function (x, z) { return z > HARBOR ? -0.6 : 0; };
  W.walkable = function (x, z) { var d = Math.hypot(x, z); if (z > HARBOR - 0.3) return Math.abs(x) < 1.6 && z < HARBOR + 6; return (d < R - 2.6 || (Math.abs(x) < 3.6 && z > 0)) && d > 3.6; };

  // ---- the plaza: rings of pastel paving, then lawns, then the houses
  var plaza = new T.Group(); scene.add(plaza);
  var pave = C.canvasTex(1024, 1024, function (g) {
    g.fillStyle = "#f4e8e0"; g.fillRect(0, 0, 1024, 1024);
    for (var ring = 0; ring < 22; ring++) { var n = 10 + ring * 6; for (var q = 0; q < n; q++) { var a0 = q / n * 6.28, a1 = (q + 1) / n * 6.28, r0 = 30 + ring * 22, r1 = r0 + 20; g.fillStyle = ["#ffe0ea", "#fff4e0", "#e8f0ff", "#f0e8ff", "#fff0f4"][(q + ring) % 5]; g.beginPath(); g.arc(512, 512, r1, a0 + 0.01, a1 - 0.01); g.arc(512, 512, r0, a1 - 0.01, a0 + 0.01, true); g.closePath(); g.fill(); } }
  });
  var ground = W.ground = mesh(new T.CircleGeometry(R + 1, 64), new T.MeshStandardMaterial({ map: pave, roughness: 0.9 }), 0, 0, 0); ground.rotation.x = -H; ground.receiveShadow = true; plaza.add(ground);
  var lawn = mesh(new T.RingGeometry(R + 1, 90, 64), std("#9ae07a", { r: 1 }), 0, -0.02, 0); lawn.rotation.x = -H; lawn.receiveShadow = true; plaza.add(lawn);
  var road = mesh(new T.PlaneGeometry(6, 10), std("#f4e0d0", { r: 0.9 }), 0, 0.01, HARBOR - 4); road.rotation.x = -H; plaza.add(road);
  // the harbor: water, a dock, a little lighthouse striped like a candy
  var harbor = S.water(240, 120, { deep: "#5ab8f0", shallow: "#a8f0f4", flowX: 0.05, flowZ: 0.08 }); harbor.position.set(0, -0.15, HARBOR + 60); scene.add(harbor); K.tickable(W, harbor);
  var HB = K.Batch({ r: 0.85 });
  HB.add(new T.BoxGeometry(240, 1.2, 1.2), V(0, -0.5, HARBOR + 0.2), null, 1, "#e8d0c0");
  for (k = 0; k < 7; k++) HB.add(new T.BoxGeometry(3.2, 0.16, 0.9), V(0, 0.05, HARBOR + 0.8 + k * 0.95), null, 1, k % 2 ? "#f4d0b0" : "#ffe4c8");
  for (k = 0; k < 8; k++) HB.add(new T.CylinderGeometry(1.1 - k * 0.06, 1.15 - k * 0.06, 1.1, 18), V(-18, 0.55 + k * 1.1, HARBOR + 6), null, 1, k % 2 ? "#ff5a7a" : "#ffffff");
  HB.add(new T.CylinderGeometry(0.7, 0.7, 1.1, 16), V(-18, 9.6, HARBOR + 6), null, 1, "#fff4c0");
  HB.add(new T.ConeGeometry(1.0, 1.2, 16), V(-18, 10.8, HARBOR + 6), null, 1, "#ff5a7a");
  scene.add(HB.build());
  var beacon = C.glowSprite("#fff0a0", 5, 0.6); beacon.position.set(-18, 9.6, HARBOR + 6); scene.add(beacon);

  // ---- the twelve houses, all around the square, each facing the fountain
  var SHOPS = [
    { sign: "Biscuit's Bakery", wall: "#ffb8d0", roof: "#ff5a8a", kind: "gable", awning: ["#ff5a8a", "#ffffff"], topper: "cherry" },
    { sign: "Post Office", wall: "#fff0a0", roof: "#5ab0ff", kind: "gable", awning: ["#5ab0ff", "#ffffff"] },
    { sign: "Petal & Stem", wall: "#c8f0b8", roof: "#ff8ab8", kind: "cone", awning: ["#ff8ab8", "#ffffff"] },
    { sign: "Scoops", wall: "#b8f0e0", roof: "#ffffff", kind: "dome", icing: "#ff9ac8", topper: "cherry" },
    { sign: "Toy Shop", wall: "#ffd8a0", roof: "#a87aff", kind: "gable", awning: ["#a87aff", "#ffffff"] },
    { sign: "Library", wall: "#d8c8ff", roof: "#7a5ad8", kind: "gable", floors: 2 },
    { sign: "Town Hall", wall: "#fff4e0", roof: "#ffd84a", kind: "dome", floors: 2, topper: "star", w: 7 },
    { sign: "Cocoa Cafe", wall: "#e8c8a8", roof: "#c86a4a", kind: "gable", awning: ["#c86a4a", "#fff4e0"] },
    { sign: "Hat Shop", wall: "#ffc8e8", roof: "#5ad8c0", kind: "cone" },
    { sign: "Music", wall: "#a8e0ff", roof: "#ff7a6a", kind: "gable", awning: ["#ff7a6a", "#ffffff"] },
    { sign: "Candy", wall: "#ffe0f0", roof: "#ff4a8a", kind: "dome", icing: "#ffffff", topper: "cherry" },
    { sign: "Clock Tower", wall: "#f4e8d8", roof: "#6ab8ff", kind: "cone", floors: 3, w: 4, h: 7.5 },
  ];
  var houses = SHOPS.map(function (o, k) {
    var a = (k + 1) / 13 * Math.PI * 2;
    var h = S.own(S.house({ w: o.w || 5.2, d: 4.2, h: o.h || (o.floors === 2 ? 5.4 : 3.6), floors: o.floors || 1, wall: o.wall, roof: o.roof, roofKind: o.kind, awning: o.awning, sign: o.sign, topper: o.topper, icing: o.icing, chimney: k % 4 === 1 ? "#e8a0a0" : null, shutters: k % 3 === 0 ? "#ffffff" : null, curtain: S.PASTEL[k % 8] }));
    h.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); h.rotation.y = a + Math.PI; scene.add(h);
    h.userData.a = a; h.userData.k = k; K.round(W, h.position.x, h.position.z, 3.2);
    return h;
  });
  // the clock tower gets a clock face
  var clock = mesh(new T.CircleGeometry(0.9, 32), std("#ffffff", { r: 0.4 }), 0, 6.0, 2.13); houses[11].add(clock);
  [0, 1].forEach(function (q) { var hand = mesh(new T.BoxGeometry(0.06, q ? 0.7 : 0.5, 0.02), std("#3a2a4a"), 0, 0, 0.02); hand.geometry.translate(0, q ? 0.3 : 0.2, 0); hand.position.set(0, 6.0, 2.15); hand.rotation.z = q ? 0.6 : -1.9; houses[11].add(hand); });

  // ---- the backdrop: trees, lamps, flowers and hills (one batch, desaturated with its own colour-drain)
  var BD = new T.Group(); scene.add(BD);
  var B = K.Batch({ r: 0.85 });
  for (k = 0; k < 13; k++) {
    var a = (k + 0.5) / 13 * Math.PI * 2; if (Math.abs(Math.sin(a)) < 0.25 && Math.cos(a) > 0) continue;
    var tx = Math.sin(a) * (R - 0.4), tz = Math.cos(a) * (R - 0.4);
    if (k % 2) S.lollipopTree(B, tx, 0, tz, 0.85, S.BRIGHT[k % 8], "#ffffff"); else S.flossTree(B, tx, 0, tz, 0.8, S.PASTEL[k % 8], r);
    K.round(W, tx, tz, 0.6);
  }
  for (k = 0; k < 10; k++) { var la = k / 10 * Math.PI * 2 + 0.3; S.canePost(B, Math.sin(la) * 10.5, 0, Math.cos(la) * 10.5, 2.6, k % 2 ? "#ff4a6a" : "#5ab8ff"); K.round(W, Math.sin(la) * 10.5, Math.cos(la) * 10.5, 0.3); }
  // flower beds in a ring around the fountain
  for (k = 0; k < 40; k++) { var fa = k / 40 * Math.PI * 2; B.add(new T.SphereGeometry(0.22, 8, 6), V(Math.sin(fa) * 4.6, 0.12, Math.cos(fa) * 4.6), null, [1, 0.7, 1], S.BRIGHT[k % 8]); B.add(new T.SphereGeometry(0.3, 8, 6), V(Math.sin(fa) * 4.6, 0.06, Math.cos(fa) * 4.6), null, [1, 0.4, 1], "#6ac85a"); }
  // the far hills and the meadow beyond
  for (k = 0; k < 30; k++) { var ha = r() * 6.28, hr = 32 + r() * 30; if (Math.cos(ha) > 0.5) continue; var hx = Math.sin(ha) * hr, hz = Math.cos(ha) * hr; if (k % 3) S.lollipopTree(B, hx, 0, hz, 1 + r() * 0.6, S.BRIGHT[k % 8], "#ffffff"); else S.flossTree(B, hx, 0, hz, 1.1 + r() * 0.5, S.PASTEL[k % 8], r); }
  [[-80, -90, 40, "#c8f0b8"], [70, -100, 46, "#d8c8ff"], [120, 0, 36, "#ffc8e0"], [-120, 10, 40, "#fff0b0"]].forEach(function (h) { B.add(new T.SphereGeometry(h[2], 28, 14, 0, Math.PI * 2, 0, H), V(h[0], -2, h[1]), null, [1.5, 0.5, 1], h[3]); });
  BD.add(B.build());
  BD.add(S.flowerField({ n: 900, x0: -60, x1: 60, z0: -60, z1: HARBOR - 1, inside: function (x, z) { var d = Math.hypot(x, z); return d > R + 2 && d < 55; }, seed: 31 }));
  BD.add(C.grass({ n: 3000, x0: -60, x1: 60, z0: -60, z1: HARBOR - 1, colors: ["#8ad86a", "#a8e882", "#7ac85a"], h: 0.4, seed: 32, inside: function (x, z) { var d = Math.hypot(x, z); return d > R + 1.5 && d < 58; } }));
  var bdViv = C.Vivid(); bdViv.add(BD); bdViv.add(plaza);
  var clouds = []; for (k = 0; k < 9; k++) { var cl = S.cloud(2 + r() * 2, "#ffffff", 0.95); cl.position.set(-100 + r() * 200, 28 + r() * 16, -120 + r() * 160); scene.add(cl); clouds.push(cl); }

  // ---- the Wishing Fountain: three tiers like a cake, with water spilling over
  var fount = new T.Group(); scene.add(fount); K.round(W, 0, 0, 3.4);
  var FB = K.Batch({ r: 0.5 });
  FB.add(new T.CylinderGeometry(3.3, 3.4, 0.8, 40), V(0, 0.4, 0), null, 1, "#ffd8e8"); FB.add(new T.TorusGeometry(3.3, 0.2, 10, 48), V(0, 0.82, 0), [H, 0, 0], 1, "#ffffff");
  FB.add(new T.CylinderGeometry(0.5, 0.7, 2.2, 20), V(0, 1.6, 0), null, 1, "#fff4f8");
  FB.add(new T.CylinderGeometry(1.8, 1.4, 0.5, 32), V(0, 2.5, 0), null, 1, "#c8f0ff"); FB.add(new T.TorusGeometry(1.8, 0.14, 10, 40), V(0, 2.76, 0), [H, 0, 0], 1, "#ffffff");
  FB.add(new T.CylinderGeometry(0.35, 0.45, 1.3, 16), V(0, 3.4, 0), null, 1, "#fff4f8");
  FB.add(new T.CylinderGeometry(1.0, 0.8, 0.4, 28), V(0, 4.1, 0), null, 1, "#ffe8a8"); FB.add(new T.TorusGeometry(1.0, 0.11, 8, 32), V(0, 4.3, 0), [H, 0, 0], 1, "#ffffff");
  for (k = 0; k < 16; k++) { var da = k / 16 * Math.PI * 2; FB.add(new T.SphereGeometry(0.14, 8, 6), V(Math.cos(da) * 1.78, 2.6, Math.sin(da) * 1.78), null, [1, 1.7, 1], "#ffffff"); }
  fount.add(FB.build());
  var topStar = mesh(CAST.puffyStar(0.5, 0.22, 0.14, 0.06), std("#ffd84a", { e: "#ffc020", ei: 0.5, r: 0.3 }), 0, 5.0, 0); fount.add(topStar);
  var pool = S.water(6.4, 6.4, { deep: "#7ad8ff", shallow: "#c8f8ff", flowX: 0.1, flowZ: 0.1 }); pool.geometry = new T.CircleGeometry(3.15, 40); pool.position.set(0, 0.72, 0); fount.add(pool); K.tickable(W, pool);
  var bowl = S.water(3.4, 3.4, { deep: "#7ad8ff", shallow: "#c8f8ff" }); bowl.geometry = new T.CircleGeometry(1.65, 32); bowl.position.set(0, 2.72, 0); fount.add(bowl); K.tickable(W, bowl);
  var spray = C.field({ n: 160, r: 1.7, y0: 0.8, y1: 5.2, size: 0.12, color: "#e8fbff", op: 0.8, vy: -2.2, wander: 0.15 }); fount.add(spray); K.tickable(W, spray);
  var coins = []; for (k = 0; k < 14; k++) { var co = mesh(new T.CylinderGeometry(0.1, 0.1, 0.02, 12), std("#ffd84a", { m: 0.8, r: 0.3 }), Math.cos(k * 2.4) * (1 + k % 3 * 0.6), 0.74, Math.sin(k * 2.4) * (1 + k % 3 * 0.6)); fount.add(co); coins.push(co); }

  // ---- Biscuit, waiting by her bakery until she joins the team
  var bis = CAST.critter(CAST.PEOPLE.biscuit); scene.add(bis);
  var HA = houses[0].userData.a, TBL = V(Math.sin(HA) * 12.5, 0, Math.cos(HA) * 12.5), inward = V(-Math.sin(HA), 0, -Math.cos(HA)), side = V(inward.z, 0, -inward.x);
  bis.position.copy(TBL).addScaledVector(side, -1.8); bis.rotation.y = HA + Math.PI;
  W.ticks.push(function (t, dt) { if (bis.visible) CAST.animate(bis, dt); clouds.forEach(function (c, k) { c.position.x += dt * (0.5 + k % 3 * 0.3); if (c.position.x > 120) c.position.x = -120; }); topStar.rotation.y = t; beacon.material.opacity = 0.4 + Math.sin(t * 2) * 0.25; });

  // a camera that eases toward wherever the action is
  var camPos = V(0, 12, 26), camLook = V(0, 2, 0), wantPos = V(0, 12, 26), wantLook = V(0, 2, 0), camLive = false;
  W.ticks.push(function (t, dt) { if (!camLive) return; camPos.lerp(wantPos, Math.min(1, dt * 2.6)); camLook.lerp(wantLook, Math.min(1, dt * 2.6)); });
  function aim(p, l, snap) { wantPos.copy(p); wantLook.copy(l); if (snap) { camPos.copy(p); camLook.copy(l); } }

  // ======================================================================== town A. paint the town
  var painted = 0;
  function houseView(h) { var a = h.userData.a, P = h.position; return { pos: V(Math.sin(a) * (R - 21), 8.5, Math.cos(a) * (R - 21)).add(V(Math.cos(a) * 4.5, 0, -Math.sin(a) * 4.5)), look: P.clone().add(V(0, 1.4, 0)) }; }
  function paint(h, k) { S.gray(h, k); }
  var stA = K.stage(W, {
    at: [0, 7.5], face: [0, 2, 0], cam: [0, 12, 26, 0, 2, 0],
    begin: function () { camLive = true; var v = houseView(houses[painted % 12]); aim(v.pos, v.look, true); return wait(0.3); },
    target: function (k) { return houses[k % 12].position.clone().add(V(0, 2.6, 0)); },
    hit: function (i) {
      var h = houses[(i - 1) % 12], col = SHOPS[(i - 1) % 12];
      AUDIO.sfx("splash");
      [0, 1, 2].forEach(function (q) { C.burst(scene, h.position.clone().add(V((q - 1) * 1.6, 1.5 + q * 1.1, 0)), { color: [col.wall, col.roof, S.BRIGHT[i % 8]][q], n: 70, speed: 6 }); });
      return tw(0.9, function (q) { paint(h, 1 - C.easeOut(q)); h.scale.setScalar(1 + Math.sin(q * Math.PI) * 0.06); bdViv.set(C.lerp(0.25, 1, (i - 1 + q) / 12)); }).then(function () {
        painted = i; if (i < 12) { var v = houseView(houses[i % 12]); aim(v.pos, v.look); }
      });
    },
    win: function () { aim(V(0, 14, 24), V(0, 2, 0)); return wait(1.2).then(function () { camLive = false; }); },
    reset: function () { painted = 0; houses.forEach(function (h) { paint(h, 1); }); bdViv.set(0.25); },
    done: function () { houses.forEach(function (h) { paint(h, 0); }); bdViv.set(1); },
  });
  stA.enc.cam = { pos: camPos, look: camLook };

  // ======================================================================== town B. the tallest cake
  var table = new T.Group(); table.position.copy(TBL); scene.add(table); K.round(W, TBL.x, TBL.z, 1.7);
  table.add(mesh(new T.CylinderGeometry(1.7, 1.7, 0.12, 32), std("#ffffff", { r: 0.5 }), 0, 0.9, 0));
  table.add(mesh(new T.CylinderGeometry(1.75, 1.75, 0.3, 32, 1, true), new T.MeshStandardMaterial({ map: S.stripes("#ff8ab8", "#ffffff", 16, true), side: T.DoubleSide }), 0, 0.72, 0));
  table.add(mesh(new T.CylinderGeometry(0.15, 0.3, 0.85, 12), std("#ffffff"), 0, 0.42, 0));
  table.add(mesh(new T.CylinderGeometry(1.4, 1.2, 0.1, 32), std("#f4f0f8", { m: 0.6, r: 0.25 }), 0, 1.01, 0));
  var LAYC = [["#ffb8d0", "#ffffff"], ["#fff0a0", "#ff8ab8"], ["#c8f0b8", "#ffffff"], ["#d8c0ff", "#fff0a0"], ["#a8e0ff", "#ffffff"], ["#ffd8a0", "#ff6a9a"], ["#ffc8e8", "#a8e0ff"], ["#b8f0e0", "#ffffff"], ["#fff4e0", "#c86a4a"], ["#ffb8a8", "#ffffff"], ["#e8d8ff", "#ff8ab8"], ["#ffe8f0", "#ffd84a"]];
  var LH = 0.46, layers = LAYC.map(function (c, k) {
    var g = new T.Group(), rad = 1.25 - k * 0.06;
    g.add(mesh(new T.CylinderGeometry(rad, rad, LH * 0.82, 32), std(c[0], { r: 0.6 }), 0, LH * 0.41, 0));
    g.add(mesh(new T.CylinderGeometry(rad + 0.03, rad + 0.03, LH * 0.16, 32), std(c[1], { r: 0.4 }), 0, LH * 0.9, 0));
    for (var q = 0; q < 14; q++) { var a = q / 14 * Math.PI * 2, d = mesh(C.sphere(0.07 + (q % 3) * 0.025, 8, 6), std(c[1], { r: 0.4 }), Math.cos(a) * (rad + 0.02), LH * 0.78 - (q % 3) * 0.05, Math.sin(a) * (rad + 0.02)); d.scale.y = 1.8; g.add(d); }
    for (q = 0; q < 10; q++) { var b = q * 2.39; g.add(mesh(new T.BoxGeometry(0.1, 0.03, 0.03), std(S.BRIGHT[(q + k) % 8]), Math.cos(b) * rad * 0.6, LH * 0.99, Math.sin(b) * rad * 0.6)); }
    g.userData.y = 1.06 + k * LH; g.position.set(TBL.x, g.userData.y, TBL.z); g.visible = false; scene.add(g);
    return g;
  });
  var cherry = new T.Group(); cherry.add(mesh(C.sphere(0.3, 18, 14), std("#ff2a4a", { r: 0.2 }), 0, 0.3, 0)); cherry.add(mesh(new T.CylinderGeometry(0.025, 0.025, 0.5, 6), std("#5a8a3a"), 0.08, 0.7, 0)); cherry.position.set(TBL.x, 1.06 + 12 * LH, TBL.z); cherry.visible = false; scene.add(cherry);
  var candles = []; for (k = 0; k < 5; k++) { var ca = k / 5 * Math.PI * 2, cd = new T.Group(); cd.add(mesh(new T.CylinderGeometry(0.04, 0.04, 0.35, 8), std(S.BRIGHT[k % 8]), 0, 0.17, 0)); var fl = C.glowSprite("#ffc860", 0.5, 0.95); fl.position.y = 0.42; cd.add(fl); cd.position.set(TBL.x + Math.cos(ca) * 0.32, 1.06 + 12 * LH, TBL.z + Math.sin(ca) * 0.32); cd.visible = false; scene.add(cd); candles.push(cd); }
  var cakeN = 0, wobble = 0;
  W.ticks.push(function (t, dt) {
    wobble = Math.max(0, wobble - dt * 0.9);
    layers.forEach(function (g, k) { if (!g.visible) return; var sw = Math.sin(t * 5 + k * 0.2) * wobble * k * 0.012; g.position.x = TBL.x + sw * inward.z * 4; g.position.z = TBL.z - sw * inward.x * 4; g.rotation.z = sw * 0.3; });
  });
  function cakeView(n) { var top = 1.06 + n * LH; return { pos: TBL.clone().addScaledVector(inward, 9.5).addScaledVector(side, 2.6).add(V(0, top + 2.2, 0)), look: TBL.clone().add(V(0, top - 0.6, 0)) }; }
  var stB = K.stage(W, {
    at: [TBL.x + inward.x * 3.4 + side.x * 1.4, TBL.z + inward.z * 3.4 + side.z * 1.4], face: [TBL.x, 1.5, TBL.z], cam: [0, 10, 20, 0, 2, 0],
    begin: function () { camLive = true; var v = cakeView(Math.max(2, cakeN)); aim(v.pos, v.look, true); return wait(0.3); },
    target: function (k) { return V(TBL.x, 1.06 + (k % 12) * LH + LH, TBL.z); },
    hit: function (i) {
      var k = (i - 1) % 12, g = layers[k], y1 = g.userData.y; g.visible = true; AUDIO.sfx("pop", i);
      var v = cakeView(Math.max(2, k + 1.5)); aim(v.pos, v.look);
      return tw(0.55, function (q) { g.position.y = y1 + (1 - C.easeOut(q)) * 4.5; g.scale.set(1, 1, 1); }).then(function () {
        wobble = 1; AUDIO.sfx("place", i); C.burst(scene, V(TBL.x, y1 + LH, TBL.z), { color: LAYC[k][1], n: 26, speed: 3 });
        return tw(0.3, function (q) { var s = Math.sin(q * Math.PI) * 0.22; g.scale.set(1 + s, 1 - s, 1 + s); });
      }).then(function () { cakeN = i; if (i >= 12) { cherry.visible = true; candles.forEach(function (c) { c.visible = true; }); C.burst(scene, cherry.position.clone().add(V(0, 0.5, 0)), { color: "#ff7ab0", n: 90, speed: 6 }); } });
    },
    miss: function () { wobble = 1.6; AUDIO.sfx("squeak"); return wait(0.6); },
    win: function () { var v = cakeView(10); aim(v.pos.clone().add(V(0, 1.5, 0)).addScaledVector(inward, 3), v.look); AUDIO.sfx("fanfare"); return wait(1.4).then(function () { camLive = false; }); },
    reset: function () { cakeN = 0; layers.forEach(function (g) { g.visible = false; }); cherry.visible = false; candles.forEach(function (c) { c.visible = false; }); },
    done: function () { cakeN = 12; layers.forEach(function (g) { g.visible = true; g.position.y = g.userData.y; }); cherry.visible = true; candles.forEach(function (c) { c.visible = true; }); },
  });
  stB.enc.cam = { pos: camPos, look: camLook };

  // ======================================================================== town C. the Scribbler scramble
  var SPOTS = [[-6, -4], [5, -6], [-9, 3], [8, 2], [-3, -9], [3, -10], [-11, -5], [11, -4], [-7, 9], [7, 8], [-12, 2], [12, 5]];
  var grumps = SPOTS.map(function (p, k) { var s = CAST.buildScribbler(40 + k, 0.85 + (k % 3) * 0.12); s.position.set(p[0], 0, p[1]); s.userData.home = s.position.clone(); s.rotation.y = Math.atan2(-p[0], -p[1]) + Math.PI; scene.add(s); return s; });
  var WH = K.whack(W, grumps, { r: 1.1, hy: 0.8, color: "#ffe46a", gs: 3.2, label: "Tap the GLOWING Scribbler!", again: "Not that grump! Find the glowing one!" });
  W.ticks.push(function (t, dt) { grumps.forEach(function (g, k) { if (!g.visible || g.userData.gone) return; CAST.animate(g, dt); g.position.x = g.userData.home.x + Math.sin(t * 0.9 + k) * 0.6; g.position.z = g.userData.home.z + Math.cos(t * 0.7 + k * 2) * 0.6; }); });
  var ribbons = [];
  function ribbon(at, k) {
    var g = new T.Group(); g.position.copy(at); scene.add(g);
    for (var b = 0; b < 3; b++) { var pts = []; for (var q = 0; q <= 40; q++) { var u = q / 40; pts.push(V(Math.cos(u * 12 + b * 2.1) * (0.6 - u * 0.3), u * 5, Math.sin(u * 12 + b * 2.1) * (0.6 - u * 0.3))); } g.add(C.thread(pts, S.BRIGHT[(k + b * 3) % 8], { r: 0.07 })); }
    ribbons.push(g);
    return tw(1.4, function (q) { g.scale.setScalar(0.2 + q * 0.8); g.rotation.y = q * 4; g.position.y = at.y + q * 1.5; }).then(function () { return tw(0.6, function (q) { g.traverse(function (o) { if (o.material) { o.material.transparent = true; o.material.opacity = 1 - q; } }); }); }).then(function () { scene.remove(g); });
  }
  var stC = K.stage(W, {
    at: [0, 13.5], face: [0, 0, 0], cam: [0, 13, 27, 0, -1, 2],
    choose: WH.choose,
    target: function () { return WH.current ? WH.current.it.position.clone().add(V(0, 1, 0)) : V(0, 1, 0); },
    hit: function (i) {
      var q = WH.current, g = q ? q.it : grumps[(i - 1) % 12]; g.userData.gone = true;
      AUDIO.sfx("giggle"); if (CAST.cheerScribbler) CAST.cheerScribbler(g, 1);
      return tw(0.5, function (u) { g.scale.setScalar(Math.max(0.01, 1 - u)); g.rotation.y += 0.4; }).then(function () { g.visible = false; ribbon(g.position.clone(), i); C.burst(scene, g.position.clone().add(V(0, 0.8, 0)), { color: S.BRIGHT[i % 8], n: 70, speed: 6 }); });
    },
    win: function () { AUDIO.sfx("fanfare"); return wait(0.8); },
    reset: function () { WH.reset(); grumps.forEach(function (g) { g.visible = true; g.userData.gone = false; g.scale.setScalar(1); if (CAST.cheerScribbler) CAST.cheerScribbler(g, 0); }); },
    done: function () { WH.finish(); grumps.forEach(function (g) { g.visible = false; g.userData.gone = true; }); },
  });

  // ======================================================================== the Jubilee dressing: bunting, balloons, lanterns
  var party = new T.Group(); scene.add(party);
  for (k = 0; k < 12; k++) { var h1 = houses[k].position, h2 = houses[(k + 1) % 12].position; if (k === 11) continue; party.add(S.bunting(V(h1.x * 0.86, 4.4, h1.z * 0.86), V(h2.x * 0.86, 4.4, h2.z * 0.86), 0.9, 12)); }
  for (k = 0; k < 6; k++) { var ba = (k + 0.5) / 6 * Math.PI * 2; party.add(S.bunting(V(0, 6.2, 0), V(Math.sin(ba) * 13, 4.2, Math.cos(ba) * 13), 0.8, 10)); }
  var balloons = []; for (k = 0; k < 24; k++) { var bl = S.balloon(S.BRIGHT[k % 8], 1.6 + (k % 3) * 0.4); var bang = k / 24 * Math.PI * 2; bl.position.set(Math.sin(bang) * (R - 3.2), 0, Math.cos(bang) * (R - 3.2)); party.add(bl); balloons.push(bl); }
  var lanterns = []; for (k = 0; k < 18; k++) { var lt = C.glowSprite(["#ffd86a", "#ff9ac8", "#9ad8ff"][k % 3], 1.3, 0.85); var lA = k / 18 * Math.PI * 2; lt.position.set(Math.sin(lA) * 8, 5.2 + Math.sin(k) * 0.3, Math.cos(lA) * 8); party.add(lt); lanterns.push(lt); }
  var lamps = []; [[0, 6, 0], [10, 4, -8], [-10, 4, 8]].forEach(function (p) { var L = new T.PointLight("#ffd0a0", 0, 30, 2); L.position.set(p[0], p[1], p[2]); scene.add(L); lamps.push(L); });
  W.lamps = lamps;
  W.ticks.push(function (t) { if (!party.visible) return; balloons.forEach(function (b, k) { b.position.y = Math.sin(t * 1.2 + k) * 0.15; b.rotation.z = Math.sin(t * 0.9 + k) * 0.08; }); lanterns.forEach(function (l, k) { l.material.opacity = 0.7 + Math.sin(t * 3 + k) * 0.2; }); });

  // ======================================================================== jubilee A. Mischa's last page
  var lect = new T.Group(); lect.position.set(0, 0, 7.2); scene.add(lect); K.round(W, 0, 7.2, 1.0);
  lect.add(mesh(new T.CylinderGeometry(0.16, 0.3, 1.3, 12), std("#c89a7a"), 0, 0.65, 0));
  var book = new T.Group(); book.position.set(0, 1.5, 0); book.rotation.x = 0.55; lect.add(book);
  book.add(mesh(new T.BoxGeometry(3.1, 0.12, 2.1), std("#a87a5a"), 0, -0.18, 0));
  book.add(mesh(new T.BoxGeometry(2.9, 0.1, 1.9), std("#a87aff", { r: 0.5 }), 0, -0.06, 0));
  var LINES = ["Biscuit bakes cakes as tall as towers.", "Puff is the fluffiest friend in the sky.", "Snooze is brave, even half asleep.", "Twinkle and Glimmer make everything rhyme.", "Ferdinand is never on time. That's okay.", "The Mayor gives the best hugs.", "Pepper brings every letter with a smile.", "Coach Clover believes in everybody.", "The Scribblers just needed a friend.", "Isla can spell ANYTHING.", "Isla came all this way for me.", "I am fearsome. And kind. Mostly kind."];
  var pageCv = document.createElement("canvas"); pageCv.width = 1024; pageCv.height = 660;
  var pageTex = new T.CanvasTexture(pageCv);
  var written = 0, partial = 0;
  function drawPages() {
    var g = pageCv.getContext("2d");
    g.fillStyle = "#f6ecd8"; g.fillRect(0, 0, 1024, 660);
    g.fillStyle = "#f0e4d8"; g.fillRect(506, 0, 12, 660);
    g.strokeStyle = "#c8dcf4"; g.lineWidth = 2; for (var y = 110; y < 640; y += 84) { g.beginPath(); g.moveTo(24, y); g.lineTo(492, y); g.moveTo(532, y); g.lineTo(1000, y); g.stroke(); }
    g.fillStyle = "#a87aff"; g.font = "700 36px Fredoka"; g.textAlign = "center"; g.fillText("The Notebook of Friends", 256, 58); g.fillText("by Mischa Moonbat", 768, 58);
    g.textAlign = "left"; g.font = "700 27px Fredoka";
    for (var q = 0; q < 12; q++) {
      var txt = LINES[q], n = q < written ? txt.length : q === written ? Math.floor(txt.length * partial) : 0; if (!n) continue;
      var x = q < 6 ? 30 : 540, yy = 100 + (q % 6) * 84;
      g.fillStyle = ["#a8204e", "#1e56b0", "#1e7a3e", "#7a32b0", "#b05a10", "#26264e"][q % 6];
      g.fillText(txt.slice(0, n), x, yy);
      if (n === txt.length) { g.fillStyle = "#ff8ab8"; g.font = "700 22px Fredoka"; g.fillText("♥", x + g.measureText(txt).width + 34, yy); g.font = "700 27px Fredoka"; }
    }
    pageTex.needsUpdate = true;
  }
  drawPages();
  var pages = mesh(new T.PlaneGeometry(2.8, 1.8), new T.MeshStandardMaterial({ map: pageTex, roughness: 0.9 }), 0, 0.005, 0); pages.rotation.x = -H; book.add(pages);
  var quill = new T.Group(); quill.add(mesh(new T.CylinderGeometry(0.02, 0.01, 0.7, 6), std("#3a2a4a"), 0, 0.35, 0)); var feather = mesh(new T.ConeGeometry(0.12, 0.6, 8), std("#ff9ad0"), 0, 0.6, 0); feather.scale.z = 0.3; quill.add(feather); quill.position.set(0.6, 0.1, 0); quill.rotation.z = -0.5; book.add(quill);
  var stJA = K.stage(W, {
    at: [0, 10.4], face: [0, 1.5, 7.2], cam: [0.4, 5.4, 10.9, 0, 1.7, 6.8],
    target: function (k) { var q = k % 12; return lect.position.clone().add(V((q < 6 ? -0.7 : 0.7), 1.7, 0)); },
    hit: function (i) {
      var q = (i - 1) % 12; written = q; AUDIO.sfx("place", i);
      return tw(1.0, function (u) { partial = u; drawPages(); quill.position.set((q < 6 ? -1.3 : 0.1) + u * 1.0, 0.1 + Math.abs(Math.sin(u * 30)) * 0.04, -0.7 + (q % 6) * 0.25); }).then(function () { written = q + 1; partial = 0; drawPages(); });
    },
    win: function () { C.burst(scene, lect.position.clone().add(V(0, 2.2, 0)), { color: "#ff9ad0", n: 120, speed: 6 }); AUDIO.sfx("chord"); return wait(0.8); },
    reset: function () { written = 0; partial = 0; drawPages(); },
    done: function () { written = 12; partial = 0; drawPages(); },
  });

  // ======================================================================== jubilee B. the fireworks finale
  var stage2 = new T.Group(); scene.add(stage2);
  for (k = 0; k < 5; k++) { var tube = mesh(new T.CylinderGeometry(0.25, 0.3, 1.0, 12), std(S.BRIGHT[k * 2 % 8]), -6 + k * 3, 0.5, -9.5); stage2.add(tube); }
  var FWC = [["#ff5a8a", "#ffd0e0"], ["#ffd84a", "#fff4c0"], ["#5ab8ff", "#d0f0ff"], ["#a87aff", "#f0e0ff"], ["#6ad88a", "#e0ffe8"], ["#ff8a3a", "#ffe8c8"]];
  function shapeBurst(at, kind, cols) {
    var n = 70, pts = [];
    for (var q = 0; q < n; q++) {
      var u = q / n * Math.PI * 2, x, y;
      if (kind === 0) { x = 16 * Math.pow(Math.sin(u), 3) / 16; y = (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u)) / 16; }   // a heart
      else if (kind === 1) { var rr = (q % 2 ? 0.45 : 1); var su = Math.floor(q / 2) / 5 * Math.PI * 2 + (q % 2) * Math.PI / 5; x = Math.sin(su) * rr; y = Math.cos(su) * rr; }   // a star
      else { x = Math.cos(u); y = Math.sin(u); }   // a ring
      pts.push(V(x, y, 0));
    }
    var sprites = pts.map(function (p, q) { var s = C.glowSprite(q % 3 ? cols[0] : cols[1], 0.9, 1); s.position.copy(at); scene.add(s); return s; });
    return tw(1.6, function (u) { var sc = C.easeOut(Math.min(1, u * 1.6)) * 5; sprites.forEach(function (s, q) { s.position.set(at.x + pts[q].x * sc, at.y + pts[q].y * sc - u * u * 1.5, at.z); s.material.opacity = 1 - Math.max(0, u - 0.55) / 0.45; }); }).then(function () { sprites.forEach(function (s) { scene.remove(s); }); });
  }
  function firework(i) {
    var cols = FWC[i % FWC.length], x0 = -6 + (i % 5) * 3, from = V(x0, 1, -9.5), to = V(x0 * 1.8 + (r() - 0.5) * 4, 8.5 + r() * 3.5, -12 - r() * 5);
    var rocket = C.glowSprite(cols[1], 1.2, 1); scene.add(rocket); AUDIO.sfx("whoosh");
    var trail = C.field ? null : null;
    return tw(0.8, function (u) { rocket.position.lerpVectors(from, to, C.easeOut(u)); C.burst && u > 0.1 && Math.random() < 0.35 && C.burst(scene, rocket.position.clone(), { color: cols[1], n: 3, speed: 0.5, life: 0.5 }); }).then(function () {
      scene.remove(rocket); AUDIO.sfx("pop"); AUDIO.sfx("star");
      C.burst(scene, to, { color: cols[0], n: 160, speed: 9, grav: 2, life: 1.8 });
      C.burst(scene, to, { color: cols[1], n: 80, speed: 5, grav: 1, life: 1.6 });
      if (window.FX && FX.flash) FX.flash(0.12);
      if (i % 3 === 0) shapeBurst(to.clone().add(V(0, 0, 0.5)), (i / 3) % 3, cols);
    });
  }
  var stJB = K.stage(W, {
    at: [0, 12.5], face: [0, 12, -14], cam: [0, 2.6, 22, 0, 7.4, -8],
    target: function () { return V(0, 10, -14); },
    hit: function (i) { firework(i); return wait(0.9); },
    win: function () { for (var q = 0; q < 6; q++) (function (q) { setTimeout(function () { firework(q + 20); }, q * 260); })(q); return wait(2.6); },
  });

  // ======================================================================== jubilee B. the rainbow parade
  // Twelve candy floats roll in from the harbor road and around the square.
  var PR = 11.6, floats = [], pgrp = new T.Group(); scene.add(pgrp);
  function floatTop(q, col) {
    var g = new T.Group(), kind = q % 6;
    if (kind === 0) { var d = mesh(new T.TorusGeometry(0.55, 0.28, 12, 24), std("#ffb8dc", { r: 0.5 }), 0, 0.8, 0); g.add(d); }   // a donut
    else if (kind === 1) { g.add(mesh(new T.CylinderGeometry(0.5, 0.38, 0.5, 16), std("#c8a0ff"), 0, 0.5, 0)); g.add(mesh(C.sphere(0.55, 16, 10), std("#fff4f8"), 0, 0.95, 0)); g.add(mesh(C.sphere(0.13, 8, 6), std("#ff4a6a"), 0, 1.5, 0)); }   // a cupcake
    else if (kind === 2) { var st = mesh(CAST.puffyStar(0.6, 0.3, 0.16, 0.08), std("#ffd84a", { e: "#ffc020", ei: 0.4 }), 0, 1.0, 0); g.add(st); }   // a star
    else if (kind === 3) { g.add(mesh(new T.CylinderGeometry(0.06, 0.06, 1.2, 6), std("#ffffff"), 0, 0.8, 0)); var lp = mesh(new T.CylinderGeometry(0.55, 0.55, 0.16, 24), new T.MeshStandardMaterial({ map: S.stripes(col, "#ffffff", 8, true), roughness: 0.4 }), 0, 1.5, 0); lp.rotation.x = H; g.add(lp); }   // a lollipop
    else if (kind === 4) { [-0.35, 0, 0.35].forEach(function (x, n) { g.add(mesh(C.sphere(0.32, 12, 10), std(S.BRIGHT[(q + n * 2) % 8]), x, 0.7 + (n === 1 ? 0.3 : 0), 0)); }); }   // gumdrops
    else { g.add(mesh(new T.ConeGeometry(0.45, 1.0, 14), std("#ffe8c8"), 0, 0.7, 0)); g.add(mesh(C.sphere(0.42, 14, 10), std("#ff9ad0"), 0, 1.3, 0)); }   // an ice cream cone
    return g;
  }
  for (k = 0; k < 12; k++) {
    var fl = new T.Group(), col = S.BRIGHT[k % 8];
    fl.add(mesh(new T.BoxGeometry(1.6, 0.5, 2.2), new T.MeshStandardMaterial({ map: S.stripes(col, "#fff4f8", 6, false), roughness: 0.5 }), 0, 0.55, 0));
    [[-0.85, -0.7], [0.85, -0.7], [-0.85, 0.7], [0.85, 0.7]].forEach(function (w2) { var wh = mesh(new T.CylinderGeometry(0.28, 0.28, 0.14, 14), std("#ffffff"), w2[0], 0.28, w2[1]); wh.rotation.z = H; fl.add(wh); });
    var top = floatTop(k, col); top.position.y = 0.8; fl.add(top);
    var bl = S.balloon(S.BRIGHT[(k + 3) % 8], 1.4); bl.position.set(0.6, 0.8, -0.8); bl.scale.setScalar(0.7); fl.add(bl);
    fl.userData.a = Math.PI / 2 + 0.3 + k / 12 * Math.PI * 2 * 0.92; fl.scale.setScalar(1.6); fl.visible = false; pgrp.add(fl); floats.push(fl);
  }
  function ringPos(a) { return V(Math.cos(a) * PR, 0, Math.sin(a) * PR); }
  function parkFloat(fl, kk) {   // kk 0..1: from the harbor road (south) round the ring to its spot
    var a0 = Math.PI / 2, a1 = fl.userData.a, u = C.ease(kk);
    if (u < 0.25) { var z = C.lerp(24, PR, u / 0.25); fl.position.set(0, 0, z); fl.rotation.y = Math.PI; }
    else { var a = C.lerp(a0, a1, (u - 0.25) / 0.75); fl.position.copy(ringPos(a)); fl.rotation.y = -a; }
    fl.position.y = Math.abs(Math.sin(kk * 30)) * 0.06;
  }
  var paradeOn = false;
  W.ticks.push(function (t) { if (!paradeOn) return; floats.forEach(function (fl, q) { if (!fl.visible) return; var a = fl.userData.a + t * 0.12; fl.position.copy(ringPos(a)); fl.rotation.y = -a; fl.position.y = Math.abs(Math.sin(t * 6 + q)) * 0.05; }); });
  var stJP = K.stage(W, {
    at: [-2.6, 5.6], face: [0, 1, -6], cam: [0, 15, 14.5, 0, 4, -6],
    target: function (q) { var fl = floats[q % 12]; return ringPos(fl.userData.a).add(V(0, 1.4, 0)); },
    hit: function (i) {
      var fl = floats[(i - 1) % 12]; fl.visible = true; AUDIO.sfx("whoosh");
      return tw(1.4, function (u) { parkFloat(fl, u); }).then(function () { AUDIO.sfx("place", i); C.burst(scene, fl.position.clone().add(V(0, 1.6, 0)), { color: S.BRIGHT[i % 8], n: 40, speed: 4 }); });
    },
    win: function () { paradeOn = true; AUDIO.sfx("fanfare"); return wait(1.6); },
    reset: function () { paradeOn = false; floats.forEach(function (fl) { fl.visible = false; }); },
    done: function () { paradeOn = true; floats.forEach(function (fl) { fl.visible = true; }); },
  });

  // ======================================================================== jubilee C. the sky lanterns
  var skyL = [], lgrp = new T.Group(); scene.add(lgrp);
  for (k = 0; k < 12; k++) {
    var lg = new T.Group(), lc = ["#ffb070", "#ff9ac8", "#ffd86a", "#ffa0a0"][k % 4];
    var paperL = mesh(new T.CylinderGeometry(0.42, 0.3, 0.9, 12, 1, true), new T.MeshStandardMaterial({ color: lc, emissive: lc, emissiveIntensity: 0.9, transparent: true, opacity: 0.92, side: T.DoubleSide, roughness: 0.8 }), 0, 0, 0); lg.add(paperL);
    lg.add(mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 12), std("#fff4e0"), 0, 0.45, 0));
    var lgl = C.glowSprite("#ffd890", 2.4, 0.7); lg.add(lgl);
    var la = k / 12 * Math.PI * 2;
    lg.userData.to = V((k - 5.5) * 2.6 + Math.sin(la) * 1.2, 5.5 + (k % 4) * 1.5 + Math.abs(k - 5.5) * 0.35, 38 + (k % 3) * 4);   // out over the harbor
    lg.visible = false; lgrp.add(lg); skyL.push(lg);
  }
  var lanternsUp = false;
  W.ticks.push(function (t) { if (!lgrp.visible) return; skyL.forEach(function (lg, q) { if (!lg.visible || !lg.userData.up) return; lg.position.y = lg.userData.to.y + Math.sin(t * 0.8 + q) * 0.3; lg.rotation.y = t * 0.3 + q; }); });
  var stJL = K.stage(W, {
    at: [0.4, 22.4], face: [0, 6, 40], cam: [-1.6, 2.8, 17.2, 0, 8.6, 40],
    target: function (q) { return skyL[q % 12].userData.to.clone(); },
    hit: function (i) {
      var lg = skyL[(i - 1) % 12], from = V((i % 2 ? 1.0 : -1.0), 0.6, HARBOR + 1.5); lg.visible = true; lg.userData.up = false; AUDIO.sfx("sing", 72 + (i % 6) * 2);
      return tw(1.6, function (u) { lg.position.lerpVectors(from, lg.userData.to, C.easeOut(u)); lg.position.y = C.lerp(from.y, lg.userData.to.y, u); lg.position.x += Math.sin(u * 6) * 0.4 * (1 - u); lg.scale.setScalar(0.6 + u * 0.4); })
        .then(function () { lg.userData.up = true; C.burst(scene, lg.position.clone(), { color: "#ffe0a0", n: 30, speed: 2.5, grav: 0 }); });
    },
    win: function () { lanternsUp = true; AUDIO.sfx("chord"); return wait(1.4); },
    reset: function () { lanternsUp = false; skyL.forEach(function (lg) { lg.visible = false; lg.userData.up = false; }); },
    done: function () { lanternsUp = true; skyL.forEach(function (lg) { lg.visible = true; lg.userData.up = true; lg.position.copy(lg.userData.to); lg.scale.setScalar(1); }); },
  });

  // ---- the two sets
  var TIMES = {
    gray: { top: "#8aa0c0", mid: "#c8d0dc", bot: "#e8e4e8", stars: 0, hemi: 0.5, sunI: 0.9, sunC: "#f4f0f0", fog: "#e0e0e8", sunSize: 0.6, lamps: 0 },
    day: { top: "#5ab0ff", mid: "#c8e4ff", bot: "#ffe4f0", stars: 0, hemi: 0.55, sunI: 1.05, sunC: "#fff4dc", fog: "#ffe8f2", sunSize: 1, lamps: 0 },
    dusk: { top: "#1a1650", mid: "#a85aa8", bot: "#ffa88a", stars: 1.0, hemi: 0.42, sunI: 0.45, sunC: "#ff9a7a", fog: "#7a4a7a", sunSize: 1.4, lamps: 2.2 },
  };
  function townStage(s) {
    party.visible = false; lect.visible = false; stage2.visible = false;
    pgrp.visible = false; lgrp.visible = false;
    bis.visible = s < 2; grumps.forEach(function (g) { g.visible = s === 2 ? !g.userData.gone : false; });
    K.retime(W, s === 0 ? TIMES.gray : TIMES.day);
  }
  function jubileeStage(s) {
    party.visible = true; lect.visible = true; stage2.visible = true; bis.visible = false;
    pgrp.visible = true; lgrp.visible = true;
    grumps.forEach(function (g) { g.visible = false; });
    houses.forEach(function (h) { S.gray(h, 0); }); bdViv.set(1);
    layers.forEach(function (g) { g.visible = true; g.position.y = g.userData.y; }); cherry.visible = true; candles.forEach(function (c) { c.visible = true; });
    K.retime(W, TIMES.dusk);
  }
  var LETTERS = [[-8, 6], [9, -7], [-12, -8], [13, 8], [0, -14], [-14, 1], [6, 12]];
  W.sets = {
    town: { stages: [stA, stB, stC], spawn: { x: 0, z: 24, face: Math.PI }, letterSpots: LETTERS, hatSpot: [-11, 11], setStage: townStage, look: { bloom: 0.32, vig: 0.26 } },
    jubilee: { stages: [stJA, stJP, stJL, stJB], spawn: { x: 0, z: 24, face: Math.PI }, letterSpots: LETTERS, hatSpot: [11, -11], setStage: jubileeStage, look: { bloom: 0.5, vig: 0.3, warm: 0.03 },
      enter: function () { painted = 12; } },
  };
  W.stages = W.sets.town.stages; W.spawn = W.sets.town.spawn; W.letterSpots = LETTERS; W.hatSpot = W.sets.town.hatSpot; W.setStage = townStage;
  W.reset = function () {};
  W.look = W.sets.town.look;
  W.objs = { houses: houses, fount: fount, bis: bis, grumps: grumps, party: party, lect: lect, book: book, layers: layers, firework: firework, setTime: function (n) { K.retime(W, TIMES[n]); }, gray: function (k) { houses.forEach(function (h) { S.gray(h, k); }); bdViv.set(1 - k * 0.75); } };
  return W;
});
