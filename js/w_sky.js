// ============================================================================
//  CHAPTER 4: THE CLOUD KENNEL
//  A floating island of cloud high over Sprinkleton, where the cloud dogs
//  live in little cloud doghouses. Far below: the green land and the town.
//    A. The Cloud Race: one lap round the island on Puff's racing cloud,
//       through a ring per word, zapping storm Scribblers with rainbow.
//    B. The Rainbow Bridge: every word paints one half-band of the rainbow.
//    C. Cloud Sculptures: every word squishes a plain cloud into a sculpture.
// ============================================================================
KIT.register("sky", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, S = SWEET;
  var W = K.World("sky"), r = C.rng(404), i, k, H = Math.PI / 2;
  var B0 = W.B0 = K.base({
    fog: "#d8eeff", fogNear: 80, fogFar: 320,
    sky: { top: "#3a8ae8", mid: "#9ad0ff", bot: "#e8f6ff", sunDir: V(0.4, 0.4, -0.7), sun: "#fff8e0", sunSize: 1.3 },
    env: ["#9ad0ff", "#ffffff", "#c8e0f0"],
    light: { sky: "#ffffff", ground: "#c8e0ff", hemi: 0.62, sun: "#fff6e4", sunI: 1.0, sunPos: V(20, 40, 20), shadowR: 40 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.look = { bloom: 0.4, vig: 0.22 };
  var RI = 23;
  W.heightAt = function (x, z) { return 0; };
  W.walkable = function (x, z) { return Math.hypot(x, z) < RI - 1.2; };

  // ---- the island: a soft white top, a ring of puffs round the edge, a lumpy underside
  var cloudM = std("#ffffff", { r: 1, e: "#e8f4ff", ei: 0.12 });
  var topTex = C.canvasTex(512, 512, function (g) { g.fillStyle = "#f8fcff"; g.fillRect(0, 0, 512, 512); for (var q = 0; q < 260; q++) { var x = Math.random() * 512, y = Math.random() * 512, rr = 10 + Math.random() * 40, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, "rgba(200,225,255,0.35)"); gr.addColorStop(1, "rgba(200,225,255,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } });
  var ground = W.ground = mesh(new T.CircleGeometry(RI, 64), new T.MeshStandardMaterial({ map: topTex, roughness: 1, color: "#ffffff" }), 0, 0, 0); ground.rotation.x = -H; ground.receiveShadow = true; scene.add(ground);
  var B = K.Batch({ r: 1 });
  for (k = 0; k < 70; k++) { var a = k / 70 * Math.PI * 2, rr = RI + (k % 3) * 0.4; B.add(new T.SphereGeometry(1.4 + (k % 4) * 0.35, 14, 10), V(Math.sin(a) * rr, -0.3 + (k % 2) * 0.25, Math.cos(a) * rr), null, [1, 0.7, 1], k % 5 ? "#ffffff" : "#eef6ff"); }
  for (k = 0; k < 40; k++) { var ua = r() * 6.28, ur = r() * RI * 0.9; B.add(new T.SphereGeometry(3 + r() * 3, 14, 10), V(Math.sin(ua) * ur, -3 - r() * 4 - (RI - ur) * 0.15, Math.cos(ua) * ur), null, [1.2, 0.7, 1.2], "#e8f2ff"); }
  // the Cloud Kennel: little cloud doghouses with round doors and name plates
  var DOGS = ["PUFF", "NIMBUS", "DRIZZLE", "MISTY", "CUMULUS"];
  DOGS.forEach(function (n, q) {
    var a = -0.9 + q * 0.45, x = Math.sin(a) * 15, z = -Math.cos(a) * 15;
    B.add(new T.SphereGeometry(1.7, 18, 12), V(x, 0.9, z), null, [1, 0.95, 1], "#ffffff");
    B.add(new T.SphereGeometry(1.1, 14, 10), V(x - 0.8, 2.3, z), null, 1, "#ffffff"); B.add(new T.SphereGeometry(1.1, 14, 10), V(x + 0.8, 2.3, z), null, 1, "#f4f9ff"); B.add(new T.SphereGeometry(1.0, 14, 10), V(x, 2.8, z), null, 1, "#ffffff");
    B.add(new T.CircleGeometry(0.7, 20), V(x * 0.9, 0.75, z * 0.9), [0, Math.atan2(-x, -z), 0], 1, "#7aa8d8");
    K.round(W, x, z, 1.9);
  });
  // a launch pad for the race (striped like a candy)
  for (k = 0; k < 16; k++) B.add(new T.CylinderGeometry(2.6, 2.6, 0.12, 24, 1, false, k / 16 * Math.PI * 2, Math.PI / 8), V(0, 0.06, 18), null, 1, k % 2 ? "#ff8ab8" : "#ffffff");
  // the land far, far below
  B.add(new T.CircleGeometry(600, 40), V(0, -140, 0), [-H, 0, 0], 1, "#8ad87a");
  for (k = 0; k < 60; k++) B.add(new T.SphereGeometry(4 + r() * 6, 10, 8), V(-300 + r() * 600, -138, -300 + r() * 600), null, [1, 0.6, 1], S.BRIGHT[k % 8]);
  scene.add(B.build());
  // drifting clouds all around, above and below
  var drift = [];
  for (k = 0; k < 26; k++) { var cl = S.cloud(2 + r() * 4, k % 4 ? "#ffffff" : "#ffe8f4", 0.96); var da = r() * 6.28, dr = 45 + r() * 120; cl.position.set(Math.sin(da) * dr, -30 + r() * 70, Math.cos(da) * dr); scene.add(cl); drift.push(cl); }
  var flakes = C.field({ n: 160, r: 30, y0: 0.3, y1: 9, size: 0.14, color: "#ffffff", op: 0.6, wander: 0.4, vy: 0.08, pulse: true }); scene.add(flakes); K.tickable(W, flakes);
  W.ticks.push(function (t, dt) { drift.forEach(function (c, q) { c.position.x += dt * (1 + q % 3); if (c.position.x > 180) c.position.x = -180; }); });

  var camPos = V(), camLook = V(), wantPos = V(), wantLook = V(), camLive = false;
  W.ticks.push(function (t, dt) { if (camLive) { camPos.lerp(wantPos, Math.min(1, dt * 2.4)); camLook.lerp(wantLook, Math.min(1, dt * 2.4)); } });
  var isla = function () { return GAME.isla; }, M = function (id) { return GAME.M[id]; };

  // ======================================================================== A. the cloud race
  var racer = new T.Group(); scene.add(racer);
  var rc = S.cloud(1.3, "#ffffff", 1); rc.scale.set(1.1, 0.8, 1.6); racer.add(rc);
  var stripe = mesh(new T.TorusGeometry(1.5, 0.1, 8, 30), std("#ff8ab8", { e: "#ff8ab8", ei: 0.3 }), 0, 0.3, 0); stripe.rotation.x = H; stripe.scale.set(1, 1.5, 1); racer.add(stripe);
  var puffRide = CAST.critter(CAST.PEOPLE.puff); puffRide.position.set(0, 0.55, -1.6); puffRide.rotation.y = Math.PI; racer.add(puffRide);
  var trail = C.field({ n: 90, r: 1.2, y0: -0.4, y1: 0.4, size: 0.3, color: "#ffffff", op: 0.7, wander: 0.6 }); racer.add(trail); trail.position.z = 2.2;
  var PAD = V(0, 0.5, 18);
  racer.position.copy(PAD);
  var path = []; for (k = 0; k <= 16; k++) { var pa = k / 16 * Math.PI * 2, prr = k === 0 || k === 16 ? 21 : 33; path.push(V(Math.sin(pa) * prr, 1.5 + Math.sin(pa * 3) * 3.5 + (k === 0 || k === 16 ? -1 : 0), Math.cos(pa) * prr)); }
  // rings to fly through, one per checkpoint, and a finish arch on the launch pad
  var rings = []; var rcurve = new T.CatmullRomCurve3(path, false, "catmullrom", 0.4);
  for (k = 0; k < 12; k++) { var u = (k + 1) / 12.6, p = rcurve.getPointAt(u), tn = rcurve.getTangentAt(u); var ring = mesh(new T.TorusGeometry(2.4, 0.18, 10, 32), std(S.BRIGHT[k % 8], { e: S.BRIGHT[k % 8], ei: 0.35 })); ring.position.copy(p); ring.lookAt(p.clone().add(tn)); scene.add(ring); rings.push(ring); }
  var arch = S.rainbow(3.4, 0.35, Math.PI); arch.group.position.set(0, 0, 18); arch.group.rotation.y = H; scene.add(arch.group);
  var finish = K.label("FINISH", "#ffffff", 2.6); finish.position.set(0, 4.1, 18); scene.add(finish);
  function storm(q) {
    var g = new T.Group(), dark = S.cloud(1.0, "#7a7a96", 1); dark.scale.set(1.2, 0.8, 1.2); g.add(dark);
    var sc = CAST.buildScribbler(60 + q, 0.7); sc.position.y = 0.9; g.add(sc);
    var bolt = mesh(new T.ConeGeometry(0.18, 1.6, 4), std("#ffe84a", { e: "#ffd84a", ei: 1 }), 0.4, -1.2, 0); bolt.rotation.z = 0.3; g.add(bolt);
    g.userData.bolt = bolt; g.userData.sc = sc; return g;
  }
  var riders = [], racing = false;
  var stA = K.ride(W, {
    path: path, craft: racer, n: 12, at: [-2, 15], face: [0, 0, 18], camBack: 9.5, camUp: 4.2, camSide: 1.5, lookAhead: 8, lookUp: 1.4, hazSide: 4.2, hazUp: 1.5, swayAmt: 2.4, roll: 0.08, castUp: 2.4, flipZ: true, creep: 0.006, blast: true, blastColor: "#ffd0f4",
    hazard: storm,
    begin: function () {
      racing = true; riders = [];
      var I = isla(); racer.add(I); I.position.set(0, 0.6, 0.2); I.rotation.set(0, Math.PI, 0); riders.push(I);
      ["mischa", "biscuit"].forEach(function (id, q) { var m = M(id); if (m && m.parent) { racer.add(m); m.position.set(q ? 0.8 : -0.8, 0.6, 1.0); m.rotation.set(0, Math.PI, 0); m.userData.mode = q ? "cheer" : "scared"; riders.push(m); } });
      AUDIO.sfx("whoosh");
    },
    tick: function (t, dt, p, live) {
      CAST.animate(puffRide, dt); trail.userData.tick(t, dt);
      rings.forEach(function (rg, q) { rg.rotation.z += dt * 0.6; });
      if (live) B0.sky.position.copy(stA.enc.cam.pos); else B0.sky.position.set(0, 0, 0);
    },
    onDodge: function (q) { var rg = rings[q]; if (rg) { tw(0.6, function (u) { rg.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.4); }); C.burst(scene, rg.position, { color: S.BRIGHT[q % 8], n: 50, speed: 5, grav: 0 }); } AUDIO.sfx("star", q); },
    onBump: function () { var m = M("mischa"); if (m) m.userData.mode = "scared"; AUDIO.sfx("thunder"); },
    win: function () { racing = false; AUDIO.sfx("fanfare"); C.burst(scene, V(0, 3, 18), { color: "#ffd84a", n: 150, speed: 8 }); return wait(0.8); },
    reset: function () { racing = false; racer.position.copy(PAD); racer.rotation.set(0, 0, 0); },
    done: function () { racer.position.copy(PAD); racer.rotation.set(0, 0, 0); },
  });
  stA.enc.win = (function (w) { return function () { return w().then(function () {
    B0.sky.position.set(0, 0, 0); racer.position.copy(PAD); racer.rotation.set(0, 0, 0);
    riders.forEach(function (o, q) { scene.add(o); o.position.set(-2 + q * 1.2, 0, 15); o.rotation.set(0, 0, 0); o.userData.mode = "idle"; });
  }); }; })(stA.enc.win);
  W.ticks.push(function (t, dt) { if (!racing) { racer.position.y = PAD.y + Math.sin(t * 1.5) * 0.15; CAST.animate(puffRide, dt); } });

  // ======================================================================== B. the rainbow bridge
  var RBC = V(0, -10, -48), RBR = 34, BAND = 2.6;
  var COLS = ["#ff5a6a", "#ffa84a", "#ffe04a", "#6ad87a", "#5ab0ff", "#a87aff"];
  var halves = [];   // 12 pieces: band 0 left, band 0 right, band 1 left, ...
  COLS.forEach(function (c, b) {
    [0, 1].forEach(function (side) {
      var m = new T.Mesh(new T.TorusGeometry(RBR - b * BAND, BAND * 0.5, 10, 48, H), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.4, roughness: 0.45 }));
      m.position.copy(RBC); m.rotation.z = side ? 0 : H; m.scale.z = 2.4; scene.add(m);
      m.userData.side = side; m.userData.b = b; halves.push(m);
    });
  });
  // where the bridge meets the island: a cloud landing with a little gate
  var LB = K.Batch({ r: 1 });
  for (k = 0; k < 9; k++) LB.add(new T.SphereGeometry(2.2, 14, 10), V(-RBR + 8 + (k % 3) * 3, -1 + Math.floor(k / 3) * 0.3, RBC.z + 18 - Math.floor(k / 3) * 3), null, [1.2, 0.6, 1.2], "#ffffff");
  scene.add(LB.build());
  var sparkPath = [];
  var stB = K.stage(W, {
    at: [0, -16], face: [0, 8, -48], cam: [9, 3.2, 4, 0, 11, -48],
    target: function (q) { var m = halves[q % 12], a = m.userData.side ? Math.PI / 4 : Math.PI * 3 / 4, rad = RBR - m.userData.b * BAND; return V(RBC.x + Math.cos(a) * rad, RBC.y + Math.sin(a) * rad, RBC.z); },
    hit: function (i) {
      var m = halves[(i - 1) % 12]; AUDIO.sfx("chord", i);
      return tw(1.0, function (u) { S.gray(m, 1 - u); m.material.emissiveIntensity = 0.4 + Math.sin(u * Math.PI) * 0.8; }).then(function () {
        var a = m.userData.side ? Math.PI / 4 : Math.PI * 3 / 4, rad = RBR - m.userData.b * BAND;
        C.burst(scene, V(RBC.x + Math.cos(a) * rad, RBC.y + Math.sin(a) * rad, RBC.z), { color: COLS[m.userData.b], n: 80, speed: 7, grav: 0 });
      });
    },
    win: function () { halves.forEach(function (m) { m.material.emissiveIntensity = 0.7; }); AUDIO.sfx("fanfare"); return wait(1.0); },
    reset: function () { halves.forEach(function (m) { S.gray(m, 1); m.material.emissiveIntensity = 0.1; }); },
    done: function () { halves.forEach(function (m) { S.gray(m, 0); m.material.emissiveIntensity = 0.4; }); },
  });

  // ======================================================================== C. cloud sculptures
  // each sculpture is a list of puffs [x, y, z, r]; they start as one flat, boring cloud
  function body(x, y, z, sx, sy, sz, n) { var o = []; for (var q = 0; q < n; q++) { var u = n === 1 ? 0.5 : q / (n - 1); o.push([x + (u - 0.5) * sx, y + (u - 0.5) * sy, z + (u - 0.5) * sz, 0.5]); } return o; }
  var SCULPT = [
    // a dachshund: a long, long body
    body(0, 0.8, 0, 3.2, 0, 0, 7).concat([[1.9, 1.2, 0, 0.55], [2.4, 1.1, 0, 0.32], [1.8, 1.65, 0.3, 0.25], [1.8, 1.65, -0.3, 0.25], [-1.4, 0.2, 0.3, 0.2], [-1.4, 0.2, -0.3, 0.2], [1.3, 0.2, 0.3, 0.2], [1.3, 0.2, -0.3, 0.2], [-2.1, 1.1, 0, 0.18]]),
    // a chimpanzee, waving
    [[0, 1.0, 0, 0.75], [0, 2.1, 0, 0.6], [0, 2.0, 0.45, 0.32], [-0.62, 2.2, 0, 0.25], [0.62, 2.2, 0, 0.25], [-0.9, 1.6, 0, 0.25], [-1.2, 2.3, 0, 0.22], [0.9, 0.8, 0, 0.25], [-0.35, 0.2, 0, 0.3], [0.35, 0.2, 0, 0.3]],
    // a tiny cloud Mischa with huge sneakers
    [[0, 1.1, 0, 0.6], [0, 1.9, 0, 0.55], [-0.5, 2.5, 0, 0.22], [0.5, 2.5, 0, 0.22], [0, 2.3, 0, 0.5], [-0.9, 1.3, 0, 0.45], [0.9, 1.3, 0, 0.45], [-0.35, 0.25, 0.2, 0.42], [0.35, 0.25, 0.2, 0.42], [-0.35, 0.25, 0.6, 0.35], [0.35, 0.25, 0.6, 0.35]],
    // a whale with a spout
    body(0, 0.9, 0, 3, 0.2, 0, 5).concat([[1.6, 1.1, 0, 0.7], [-1.9, 1.3, 0, 0.3], [-2.2, 1.6, 0.3, 0.25], [-2.2, 1.6, -0.3, 0.25], [1.0, 2.0, 0, 0.18], [1.0, 2.5, 0, 0.22], [0.8, 2.8, 0, 0.18], [1.2, 2.8, 0, 0.18]]),
    // a teapot
    [[0, 1.0, 0, 0.85], [0, 1.9, 0, 0.35], [0, 2.25, 0, 0.18], [1.1, 1.2, 0, 0.25], [1.4, 1.5, 0, 0.2], [1.6, 1.8, 0, 0.18], [-1.0, 1.1, 0, 0.3], [-1.1, 1.5, 0, 0.18]],
    // a snail
    [[0, 1.2, 0, 0.75], [0.3, 1.25, 0, 0.45], [0.45, 1.3, 0, 0.25], [1.2, 0.35, 0, 0.3], [-1.0, 0.35, 0, 0.3], [0.1, 0.35, 0, 0.35], [1.5, 0.9, 0, 0.25], [1.5, 1.4, 0.15, 0.1], [1.5, 1.4, -0.15, 0.1]],
    // an elephant with a trunk
    [[0, 1.2, 0, 0.9], [1.1, 1.6, 0, 0.55], [1.2, 1.7, 0.6, 0.4], [1.2, 1.7, -0.6, 0.4], [1.6, 1.2, 0, 0.2], [1.75, 0.8, 0, 0.18], [1.7, 0.45, 0, 0.16], [-0.5, 0.3, 0.4, 0.3], [-0.5, 0.3, -0.4, 0.3], [0.5, 0.3, 0.4, 0.3], [0.5, 0.3, -0.4, 0.3]],
    // a castle
    [[0, 0.8, 0, 0.8], [-0.9, 1.2, 0, 0.4], [0.9, 1.2, 0, 0.4], [-0.9, 1.8, 0, 0.35], [0.9, 1.8, 0, 0.35], [-0.9, 2.3, 0, 0.2], [0.9, 2.3, 0, 0.2], [0, 1.7, 0, 0.5], [0, 2.3, 0, 0.3], [0, 2.75, 0, 0.18]],
    // a bunny
    [[0, 0.8, 0, 0.7], [0, 1.65, 0, 0.5], [-0.22, 2.3, 0, 0.17], [-0.24, 2.65, 0, 0.15], [0.22, 2.3, 0, 0.17], [0.24, 2.65, 0, 0.15], [-0.6, 0.4, 0, 0.25], [0, 0.6, -0.65, 0.25]],
    // a giraffe
    [[0, 1.2, 0, 0.6], [0.6, 1.2, 0, 0.5], [0.8, 1.8, 0, 0.22], [0.9, 2.3, 0, 0.2], [1.0, 2.8, 0, 0.2], [1.15, 3.2, 0, 0.32], [-0.3, 0.45, 0.25, 0.18], [0.8, 0.45, 0.25, 0.18], [-0.3, 0.45, -0.25, 0.18], [0.8, 0.45, -0.25, 0.18]],
    // a duck
    [[0, 0.8, 0, 0.7], [0.65, 1.55, 0, 0.42], [1.1, 1.5, 0, 0.18], [-0.7, 1.0, 0, 0.3]],
    // a cupcake with a cherry
    [[0, 0.5, 0, 0.6], [0, 1.1, 0, 0.75], [-0.4, 1.4, 0, 0.45], [0.4, 1.4, 0, 0.45], [0, 1.7, 0, 0.45], [0, 2.2, 0, 0.2]],
  ];
  var NAMES = ["A dachshund!", "A chimpanzee!", "Tiny Mischa!", "A whale!", "A teapot!", "A snail!", "An elephant!", "A castle!", "A bunny!", "A giraffe!", "A duck!", "A cupcake!"];
  var plinths = [], sculpts = [], blobs = [];
  var GC = V(-12, 0, 2);
  SCULPT.forEach(function (list, q) {
    var a = -1.2 + (q % 6) * 0.48, row = Math.floor(q / 6), rad = 6 + row * 3.6;
    var p = V(GC.x + Math.sin(a) * rad * 0.3 + (q % 6 - 2.5) * 0.0, 0, GC.z + (q % 6 - 2.5) * 2.7);
    p.x = GC.x - row * 4.6 + 1.6;
    var base = mesh(new T.CylinderGeometry(0.9, 1.0, 0.5, 20), std(S.PASTEL[q % 8], { r: 0.6 }), p.x, 0.25, p.z); scene.add(base); plinths.push(base); K.round(W, p.x, p.z, 1.1);
    var g = new T.Group(); g.position.set(p.x, 0.5, p.z); g.rotation.y = H; scene.add(g);
    var scM = std(["#ffb8d8", "#a8d8ff", "#c8b0ff", "#9ae8c8", "#ffd890", "#ffb0a0"][q % 6], { r: 0.9, e: "#ffffff", ei: 0.05 });
    list.forEach(function (pf) { g.add(mesh(C.sphere(pf[3], 16, 12), scM, pf[0] * 0.75, pf[1] * 0.75, pf[2] * 0.75)); });
    g.userData.s0 = g.scale.clone(); sculpts.push(g);
    var blob = S.cloud(0.55, "#ffffff", 1); blob.position.set(p.x, 0.75, p.z); blob.scale.set(1, 0.45, 1); scene.add(blob); blobs.push(blob);
    var tag = K.label(NAMES[q], "#fff4c8", 3.2); tag.position.set(p.x, 3.4, p.z); tag.visible = false; scene.add(tag); g.userData.tag = tag;
  });
  var stC = K.stage(W, {
    at: [-4, 2], face: [-12, 1, 2], cam: [1.5, 3.4, 5.5, -14, 2.4, 1.2],
    target: function (q) { return sculpts[q % 12].position.clone().add(V(0, 1, 0)); },
    hit: function (i) {
      var q = (i - 1) % 12, g = sculpts[q], b = blobs[q]; AUDIO.sfx("boing", i);
      return tw(0.35, function (u) { b.scale.set(1 + u * 0.6, 0.45 * (1 - u * 0.8), 1 + u * 0.6); }).then(function () {
        b.visible = false; g.visible = true; C.burst(scene, g.position.clone().add(V(0, 1, 0)), { color: "#ffffff", n: 60, speed: 4 });
        return tw(0.7, function (u) { var e = C.easeOut(u), wob = Math.sin(u * Math.PI * 3) * (1 - u) * 0.25; g.scale.set(e * (1 + wob), e * (1 - wob), e * (1 + wob)); });
      }).then(function () { g.userData.tag.visible = true; AUDIO.sfx("giggle"); });
    },
    win: function () { AUDIO.sfx("fanfare"); return wait(0.6); },
    reset: function () { sculpts.forEach(function (g, q) { g.visible = false; g.scale.setScalar(0.001); g.userData.tag.visible = false; blobs[q].visible = true; blobs[q].scale.set(1, 0.45, 1); }); },
    done: function () { sculpts.forEach(function (g, q) { g.visible = true; g.scale.setScalar(1); g.userData.tag.visible = true; blobs[q].visible = false; }); },
  });
  W.ticks.push(function (t) { blobs.forEach(function (b, q) { if (b.visible) b.position.y = 0.75 + Math.sin(t * 1.5 + q) * 0.06; }); });

  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 12, face: Math.PI };
  W.letterSpots = [[-10, -10], [10, -8], [14, 6], [-16, 10], [6, -16], [-6, 16], [16, -2]];
  W.hatSpot = [-14, -12];   // the cloud hat, in Puff's doghouse
  W.setStage = function (s) { puffRide.visible = s === 0; rings.forEach(function (rg) { rg.visible = s === 0; }); };
  W.objs = { racer: racer, puffRide: puffRide, halves: halves, sculpts: sculpts };
  return W;
});
