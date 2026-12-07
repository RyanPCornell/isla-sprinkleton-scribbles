// ============================================================================
//  CHAPTER 5: THE SPRINKLETON CUP
//  Sprinkleton Park on game day: bleachers full of critters, bunting, a
//  scoreboard. Three events:
//    A. Penalty Kicks: every word kicks one ball past Mischa, who dives left.
//       Every time.
//    B. Mini Golf Around the World: twelve holes, Senegal to Japan, each with
//       a postcard landmark. Every word is a hole in one.
//    C. The Tug of War: every word pulls the rope toward Sprinkleton, until
//       the Scribblers tumble into the pudding pit.
// ============================================================================
KIT.register("park", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, S = SWEET;
  var W = K.World("park"), r = C.rng(505), i, k, H = Math.PI / 2;
  var B0 = W.B0 = K.base({
    fog: "#f4f0ff", fogNear: 70, fogFar: 220,
    sky: { top: "#4aa8ff", mid: "#b8e0ff", bot: "#fff0e0", sunDir: V(-0.4, 0.5, -0.6), sun: "#fff4d0", sunSize: 1.1 },
    env: ["#b8e0ff", "#fff0e0", "#7ac85a"],
    light: { sky: "#fffaf0", ground: "#7ac85a", hemi: 0.58, sun: "#fff4dc", sunI: 1.05, sunPos: V(-18, 44, 24), shadowR: 50 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.look = { bloom: 0.34, vig: 0.24 };
  W.heightAt = function () { return 0; };
  W.walkable = function (x, z) { return Math.abs(x) < 44 && z > -26 && z < 22; };
  var isla = function () { return GAME.isla; }, M = function (id) { return GAME.M[id]; };

  // ---- the grounds: a striped pitch, the golf course, the tug-of-war lawn
  var pitchTex = C.canvasTex(512, 512, function (g) { for (var q = 0; q < 8; q++) { g.fillStyle = q % 2 ? "#7ad86a" : "#6ac85a"; g.fillRect(0, q * 64, 512, 64); } g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.strokeRect(40, 40, 432, 432); g.beginPath(); g.moveTo(40, 256); g.lineTo(472, 256); g.stroke(); g.beginPath(); g.arc(256, 256, 60, 0, 6.28); g.stroke(); g.strokeRect(150, 40, 212, 90); });
  var ground = W.ground = mesh(new T.PlaneGeometry(240, 240), std("#8ad86a", { r: 1 }), 0, -0.02, 0); ground.rotation.x = -H; ground.receiveShadow = true; scene.add(ground);
  var pitch = mesh(new T.PlaneGeometry(22, 22), new T.MeshStandardMaterial({ map: pitchTex, roughness: 1 }), 0, 0.01, -8); pitch.rotation.x = -H; pitch.receiveShadow = true; scene.add(pitch);
  var B = K.Batch({ r: 0.85 });
  // bleachers along the north, full of critters
  for (k = 0; k < 4; k++) B.add(new T.BoxGeometry(60, 0.6, 1.4), V(0, 0.3 + k * 0.6, -27 - k * 1.4), null, 1, k % 2 ? "#ffd0e0" : "#ffffff");
  for (k = 0; k < 4; k++) B.add(new T.BoxGeometry(60, 0.6 + k * 0.6, 0.2), V(0, (0.6 + k * 0.6) / 2, -26.3 - k * 1.4), null, 1, "#ff8ab8");
  // trees and gumdrops round the edge, a candy fence
  for (k = 0; k < 44; k++) { var ta = k / 44 * Math.PI * 2, tr = 50 + r() * 14, tx = Math.cos(ta) * tr, tz = Math.sin(ta) * tr * 0.7; if (k % 3) S.lollipopTree(B, tx, 0, tz, 1.2 + r() * 0.5, S.BRIGHT[k % 8], "#ffffff"); else S.flossTree(B, tx, 0, tz, 1.3, S.PASTEL[k % 8], r); }
  S.fence(B, [[-45, 23], [45, 23]], "#ffffff", 0.9);
  for (k = 0; k < 12; k++) S.canePost(B, -44 + k * 8, 0, 22.5, 2.4, k % 2 ? "#ff4a6a" : "#5ab8ff");
  scene.add(B.build());
  scene.add(C.grass({ n: 2600, x0: -44, x1: 44, z0: -24, z1: 22, colors: ["#8ad86a", "#a8e882", "#7ac85a"], h: 0.35, seed: 55, inside: function (x, z) { return !(Math.abs(x) < 11.5 && z < 3.5 && z > -19.5) && !(x > 12 && x < 40 && z > -16 && z < 4) && !(x < -10 && x > -42 && Math.abs(z) < 3); } }));
  scene.add(S.flowerField({ n: 500, x0: -44, x1: 44, z0: 8, z1: 22, seed: 56 }));
  // the crowd: little critters in the bleachers, bouncing
  var crowd = [];
  for (k = 0; k < 26; k++) { var row = k % 3, cx = -26 + Math.floor(k / 3) * 6.2 + row * 1.6; var cr = CAST.critter({ fur: S.PASTEL[(k * 3) % 8], light: "#ffffff", ear: ["cat", "bear", "bunny", "dog", "mouse", "sheep", "duck"][k % 7], outfit: { kind: ["scarf", "sweater", "vest"][k % 3], color: S.BRIGHT[k % 8], color2: "#ffffff" }, scale: 0.85 }); cr.position.set(cx, 0.6 + (row + 1) * 0.6, -27.2 - row * 1.4); scene.add(cr); crowd.push(cr); }
  var cheer = 0;
  W.ticks.push(function (t, dt) { cheer = Math.max(0, cheer - dt * 0.5); crowd.forEach(function (c, q) { c.userData.mode = cheer > 0.05 ? "cheer" : "idle"; CAST.animate(c, dt * 0.5); c.position.y = 0.6 + ((q % 3) + 1) * 0.6 + Math.abs(Math.sin(t * 8 + q)) * cheer * 0.4; }); });
  // bunting over the pitch and a big scoreboard
  scene.add(S.bunting(V(-30, 6, -25), V(30, 6, -25), 1.2, 30));
  var scoreCv = document.createElement("canvas"); scoreCv.width = 512; scoreCv.height = 256; var scoreTex = new T.CanvasTexture(scoreCv), score = 0;
  function drawScore() { var g = scoreCv.getContext("2d"); g.fillStyle = "#2a2050"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ffd84a"; g.font = "700 40px Fredoka"; g.textAlign = "center"; g.fillText("SPRINKLETON CUP", 256, 52); g.font = "700 96px Fredoka"; g.fillStyle = "#ff9ad0"; g.fillText(String(score), 140, 180); g.fillStyle = "#a8a8c8"; g.fillText("0", 372, 180); g.font = "600 28px Fredoka"; g.fillStyle = "#ffffff"; g.fillText("HOME", 140, 232); g.fillText("SCRIBBLERS", 372, 232); scoreTex.needsUpdate = true; }
  drawScore();
  var board = new T.Group(); board.position.set(15, 0, -22); scene.add(board);
  board.add(mesh(new T.BoxGeometry(0.4, 6, 0.4), std("#ffffff"), -2.5, 3, 0)); board.add(mesh(new T.BoxGeometry(0.4, 6, 0.4), std("#ffffff"), 2.5, 3, 0));
  board.add(mesh(new T.BoxGeometry(6.4, 3.4, 0.3), std("#ff8ab8"), 0, 6.2, 0)); board.add(mesh(new T.PlaneGeometry(6, 3), new T.MeshBasicMaterial({ map: scoreTex }), 0, 6.2, 0.17));
  K.box(W, 15, -22, 6.4, 0.6);

  // ======================================================================== A. penalty kicks
  var GOAL = V(0, 0, -18.6), SPOT = V(0, 0, -11);
  var goal = new T.Group(); goal.position.copy(GOAL); scene.add(goal); K.box(W, 0, -19.4, 8, 1.8);
  var postM = std("#ffffff", { r: 0.4 });
  goal.add(mesh(new T.CylinderGeometry(0.12, 0.12, 2.6, 12), postM, -3.6, 1.3, 0)); goal.add(mesh(new T.CylinderGeometry(0.12, 0.12, 2.6, 12), postM, 3.6, 1.3, 0));
  var bar = mesh(new T.CylinderGeometry(0.12, 0.12, 7.4, 12), postM, 0, 2.6, 0); bar.rotation.z = H; goal.add(bar);
  var netTex = C.canvasTex(256, 256, function (g) { g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3; for (var q = 0; q <= 256; q += 16) { g.beginPath(); g.moveTo(q, 0); g.lineTo(q, 256); g.moveTo(0, q); g.lineTo(256, q); g.stroke(); } });
  netTex.wrapS = netTex.wrapT = T.RepeatWrapping; netTex.repeat.set(4, 2);
  var netM = new T.MeshBasicMaterial({ map: netTex, transparent: true, side: T.DoubleSide, depthWrite: false });
  var netG = new T.PlaneGeometry(7.2, 2.6, 12, 6), net = mesh(netG, netM, 0, 1.3, -1.6); goal.add(net);
  var netBase = netG.attributes.position.array.slice();
  [-1, 1].forEach(function (s) { var sn = mesh(new T.PlaneGeometry(1.6, 2.6), netM, s * 3.6, 1.3, -0.8); sn.rotation.y = H; goal.add(sn); });
  var roof = mesh(new T.PlaneGeometry(7.2, 1.6), netM, 0, 2.6, -0.8); roof.rotation.x = H; goal.add(roof);
  var bulge = 0, bulgeX = 0;
  W.ticks.push(function (t, dt) { bulge = Math.max(0, bulge - dt * 1.5); var p = netG.attributes.position; for (var q = 0; q < p.count; q++) { var x = netBase[q * 3], y = netBase[q * 3 + 1]; var d = Math.exp(-((x - bulgeX) * (x - bulgeX) + (y + 0.3) * (y + 0.3)) / 1.4); p.setZ(q, -d * bulge * 1.2); } p.needsUpdate = true; });
  var ball = new T.Group(); scene.add(ball);
  var ballTex = C.canvasTex(256, 128, function (g) { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#ff7ab8"; for (var q = 0; q < 10; q++) { g.beginPath(); g.arc((q * 53) % 256, (q * 37) % 128, 14, 0, 6.28); g.fill(); } });
  ball.add(mesh(C.sphere(0.32, 20, 14), new T.MeshStandardMaterial({ map: ballTex, roughness: 0.5 })));
  ball.position.copy(SPOT).add(V(0, 0.32, 0));
  var keeper = null, keeperHome = GOAL.clone().add(V(0, 0, 0.8)), dive = 0;
  var stA = K.stage(W, {
    at: [1.2, -8.6], face: [0, 1, -18.6], cam: [5.2, 3.2, -4.6, -0.6, 0.5, -18],
    begin: function () { keeper = M("mischa"); if (keeper) { keeper.position.copy(keeperHome); keeper.rotation.set(0, 0, 0); keeper.userData.mode = "cheer"; } return wait(0.3); },
    target: function () { return GOAL.clone().add(V(0, 1.5, 0)); },
    hit: function (i) {
      var side = i % 3 === 0 ? -1 : 1, aim = V(side * (1.8 + r() * 1.2), 0.5 + r() * 1.5, GOAL.z - 0.8), from = SPOT.clone().add(V(0, 0.32, 0));
      var I = isla(); I.userData.mode = "walk";
      return tw(0.25, function (u) { I.position.x = 1.2 - u * 1.0; I.position.z = -8.6 - u * 2; }).then(function () {
        AUDIO.sfx("boing"); I.userData.mode = "cheer";
        var kp = keeper;
        if (kp) { kp.userData.mode = "fly"; }
        return tw(0.6, function (u) {
          ball.position.lerpVectors(from, aim, u); ball.position.y += Math.sin(u * Math.PI) * 1.2; ball.rotation.x -= 0.4;
          if (kp) { kp.position.x = keeperHome.x - C.easeOut(u) * 2.6; kp.position.y = Math.sin(u * Math.PI) * 0.9; kp.rotation.z = C.easeOut(u) * 1.3; }
        });
      }).then(function () {
        bulge = 1; bulgeX = aim.x; score = i; drawScore(); cheer = 1.2; AUDIO.sfx("fanfare");
        C.burst(scene, aim, { color: S.BRIGHT[i % 8], n: 60, speed: 6 });
        if (keeper) { keeper.userData.mode = "sulk"; keeper.position.y = 0; }
        return wait(0.45);
      }).then(function () {
        ball.position.copy(SPOT).add(V(0, 0.32, 0)); I.position.set(1.2, 0, -8.6);
        if (keeper) return tw(0.35, function (u) { keeper.position.x = keeperHome.x - 2.6 * (1 - u); keeper.rotation.z = 1.3 * (1 - u); }).then(function () { keeper.userData.mode = "cheer"; });
      });
    },
    miss: function () { if (keeper) { keeper.userData.mode = "happy"; setTimeout(function () { if (keeper) keeper.userData.mode = "cheer"; }, 900); } AUDIO.sfx("squeak"); return wait(0.6); },
    win: function () { cheer = 2; if (keeper) { keeper.userData.mode = "sad"; keeper.rotation.z = 0; } return wait(0.8); },
    reset: function () { score = 0; drawScore(); },
    done: function () { score = 12; drawScore(); },
  });

  // ======================================================================== B. mini golf around the world
  var HOLES = [
    { c: "Senegal", build: function (g) { g.add(mesh(new T.CylinderGeometry(0.35, 0.55, 1.4, 10), std("#b8885a"), 0, 0.7, 0)); for (var q = 0; q < 6; q++) { var a = q / 6 * 6.28; var br = mesh(new T.CylinderGeometry(0.05, 0.09, 0.8, 6), std("#a8784a"), Math.cos(a) * 0.3, 1.6, Math.sin(a) * 0.3); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(br); } g.add(mesh(C.sphere(0.6, 12, 8), std("#6ab85a"), 0, 2.0, 0)); } },   // a baobab
    { c: "Egypt", build: function (g) { g.add(mesh(new T.ConeGeometry(1.0, 1.3, 4), std("#f0d08a", { r: 0.8 }), 0, 0.65, 0)); } },
    { c: "Netherlands", build: function (g) { g.add(mesh(new T.CylinderGeometry(0.35, 0.5, 1.6, 8), std("#c86a4a"), 0, 0.8, 0)); g.add(mesh(new T.ConeGeometry(0.45, 0.5, 8), std("#5a3a2a"), 0, 1.85, 0)); var bl = new T.Group(); bl.position.set(0, 1.5, 0.4); g.add(bl); for (var q = 0; q < 4; q++) { var b = mesh(new T.BoxGeometry(0.18, 1.1, 0.03), std("#fff4e0"), 0, 0.55, 0); b.geometry.translate(0, 0, 0); var arm = new T.Group(); arm.rotation.z = q * H; arm.add(b); bl.add(arm); } g.userData.spin = bl; } },
    { c: "England", build: function (g) { g.add(mesh(new T.BoxGeometry(0.6, 2.2, 0.6), std("#e0c08a"), 0, 1.1, 0)); g.add(mesh(new T.CircleGeometry(0.22, 20), std("#ffffff"), 0, 1.8, 0.31)); g.add(mesh(new T.ConeGeometry(0.42, 0.7, 4), std("#5a6a5a"), 0, 2.55, 0)); } },
    { c: "France", build: function (g) { [[0.7, 0.4, 0.8], [0.4, 0.18, 0.9], [0.18, 0.04, 1.0]].reduce(function (y, s) { var m2 = mesh(new T.CylinderGeometry(s[1], s[0], s[2], 4, 1, true), std("#8a7a6a", { side: T.DoubleSide, flat: true }), 0, y + s[2] / 2, 0); m2.rotation.y = Math.PI / 4; g.add(m2); return y + s[2]; }, 0); } },
    { c: "Italy", build: function (g) { var tw2 = new T.Group(); tw2.rotation.z = 0.12; g.add(tw2); for (var q = 0; q < 5; q++) tw2.add(mesh(new T.CylinderGeometry(0.42, 0.42, 0.38, 14), std(q % 2 ? "#fff8ec" : "#f0e8dc"), 0, 0.2 + q * 0.4, 0)); } },
    { c: "Greece", build: function (g) { for (var q = 0; q < 4; q++) g.add(mesh(new T.CylinderGeometry(0.1, 0.1, 1.2, 10), std("#ffffff"), -0.6 + q * 0.4, 0.6, 0)); g.add(mesh(new T.BoxGeometry(1.6, 0.18, 0.5), std("#ffffff"), 0, 1.28, 0)); C.put(g, mesh(new T.ConeGeometry(0.9, 0.35, 3), std("#ffffff"), 0, 1.55, 0)).scale.set(1, 1, 0.3); } },
    { c: "India", build: function (g) { g.add(mesh(new T.BoxGeometry(1.4, 0.7, 1.0), std("#ffffff"), 0, 0.35, 0)); g.add(mesh(C.sphere(0.45, 16, 12), std("#ffffff"), 0, 0.95, 0)); g.add(mesh(new T.ConeGeometry(0.08, 0.3, 8), std("#ffd84a"), 0, 1.5, 0)); [-0.8, 0.8].forEach(function (x) { g.add(mesh(new T.CylinderGeometry(0.07, 0.08, 1.4, 8), std("#ffffff"), x, 0.7, -0.5)); }); } },
    { c: "China", build: function (g) { for (var q = 0; q < 6; q++) { g.add(mesh(new T.BoxGeometry(0.5, 0.6, 0.5), std("#b8a080"), -1.25 + q * 0.5, 0.3 + Math.sin(q) * 0.15, 0)); g.add(mesh(new T.BoxGeometry(0.16, 0.18, 0.52), std("#a89070"), -1.25 + q * 0.5, 0.68 + Math.sin(q) * 0.15, 0)); } } },
    { c: "Australia", build: function (g) { [0, 1, 2].forEach(function (q) { var s = mesh(C.sphere(0.6 - q * 0.1, 14, 10, 0, Math.PI), std("#ffffff", { side: T.DoubleSide }), -0.5 + q * 0.5, 0.05, 0); s.rotation.set(-0.3, H, 0); g.add(s); }); } },
    { c: "USA", build: function (g) { [-1, 1].forEach(function (s) { g.add(mesh(new T.BoxGeometry(0.16, 1.8, 0.16), std("#e05a3a"), s * 0.9, 0.9, 0)); }); var cab = []; for (var q = 0; q <= 16; q++) { var u = q / 16; cab.push(V(-1.6 + u * 3.2, 1.7 - Math.sin(u * Math.PI) * 0.9 + Math.abs(u - 0.5) * 0, 0)); } g.add(C.thread(cab, "#e05a3a", { r: 0.04 })); g.add(mesh(new T.BoxGeometry(3.2, 0.1, 0.4), std("#e05a3a"), 0, 0.5, 0)); } },
    { c: "Japan", build: function (g) { g.add(mesh(new T.ConeGeometry(1.1, 1.3, 20), std("#8a9ac8"), 0.5, 0.65, -0.6)); g.add(mesh(new T.ConeGeometry(0.42, 0.42, 20), std("#ffffff"), 0.5, 1.12, -0.6)); [-0.5, 0.5].forEach(function (x) { g.add(mesh(new T.CylinderGeometry(0.06, 0.07, 1.0, 8), std("#e83a3a"), x - 0.4, 0.5, 0.4)); }); g.add(mesh(new T.BoxGeometry(1.4, 0.1, 0.12), std("#e83a3a"), -0.4, 1.0, 0.4)); g.add(mesh(new T.BoxGeometry(1.2, 0.07, 0.1), std("#e83a3a"), -0.4, 0.82, 0.4)); } },
  ];
  var greens = [], balls = [], spins = [];
  var GX = 15, GZ = -12;
  HOLES.forEach(function (h, q) {
    var g = new T.Group(); g.position.set(GX + (q % 4) * 6.4, 0, GZ + Math.floor(q / 4) * 5.4); scene.add(g); greens.push(g);
    g.add(mesh(new T.BoxGeometry(5.2, 0.16, 3.6), std("#5ac86a", { r: 0.9 }), 0, 0.08, 0));
    [[0, 1.85, 5.4, 0.2], [0, -1.85, 5.4, 0.2], [2.65, 0, 0.2, 3.9], [-2.65, 0, 0.2, 3.9]].forEach(function (e) { g.add(mesh(new T.BoxGeometry(e[2], 0.3, e[3]), std(S.BRIGHT[q % 8]), e[0], 0.15, e[1])); });
    g.add(mesh(new T.CircleGeometry(0.16, 16), std("#1a1a1a"), 1.9, 0.17, 0));
    var cup = g.children[g.children.length - 1]; cup.rotation.set(-H, 0, 0);
    g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 1.3, 6), std("#ffffff"), 1.9, 0.8, 0));
    var fl = mesh(new T.PlaneGeometry(0.5, 0.32), std(S.BRIGHT[(q + 3) % 8], { side: T.DoubleSide }), 2.15, 1.3, 0); g.add(fl);
    var lm = new T.Group(); lm.position.set(0, 0.16, 0); lm.scale.setScalar(1.35); g.add(lm); h.build(lm); if (lm.userData.spin) spins.push(lm.userData.spin);
    var tag = K.label(h.c, "#ffffff", 2.2); tag.position.set(0, 2.2, 1.6); g.add(tag);
    var gb = mesh(C.sphere(0.13, 14, 10), std("#ffffff", { r: 0.3 })); gb.position.set(-1.9, 0.29, 0); g.add(gb); balls.push(gb);
    K.box(W, g.position.x, g.position.z, 5.4, 3.8);
  });
  W.ticks.push(function (t, dt) { spins.forEach(function (s) { s.rotation.z += dt * 1.6; }); });
  var gCamPos = V(), gCamLook = V(), gWantP = V(), gWantL = V(), gLive = false;
  W.ticks.push(function (t, dt) { if (gLive) { gCamPos.lerp(gWantP, Math.min(1, dt * 2.4)); gCamLook.lerp(gWantL, Math.min(1, dt * 2.4)); } });
  function holeView(q, snap) { var g = greens[q]; gWantP.copy(g.position).add(V(1.0, 6.0, 8.4)); gWantL.copy(g.position).add(V(0, 0.2, -0.6)); if (snap) { gCamPos.copy(gWantP); gCamLook.copy(gWantL); } }
  var stB = K.stage(W, {
    at: [24, -0.5], face: [24, 0, -10], cam: [24, 12, 12, 24, 0, -8],
    begin: function () { gLive = true; holeView(0, true); return wait(0.3); },
    target: function (q) { return greens[q % 12].position.clone().add(V(-1.9, 0.6, 0)); },
    hit: function (i) {
      var q = (i - 1) % 12, g = greens[q], b = balls[q]; AUDIO.sfx("place", i);
      var pts = [V(-1.9, 0.29, 0), V(-0.9, 0.29, 0.9), V(0, 0.29 + (q === 4 || q === 10 ? 0 : 0), 0.0), V(0.9, 0.29, -0.8), V(1.9, 0.29, 0)];
      var cv = new T.CatmullRomCurve3(pts);
      return tw(1.1, function (u) { b.position.copy(cv.getPointAt(C.ease(u))); }).then(function () {
        AUDIO.sfx("pop"); return tw(0.25, function (u) { b.position.y = 0.29 - u * 0.3; });
      }).then(function () {
        C.burst(scene, g.position.clone().add(V(1.9, 0.5, 0)), { color: S.BRIGHT[q % 8], n: 50, speed: 5 }); cheer = 0.8;
        var lbl = K.flashLabel ? K.flashLabel(scene, "HOLE IN ONE!", g.position.clone().add(V(1.9, 2.2, 0)), "#ffe46a", 3.4) : null;
        if (i < 12) holeView(i % 12);
      });
    },
    win: function () { gWantP.set(24, 12, 9); gWantL.set(24, 0, -8); AUDIO.sfx("fanfare"); return wait(1.2).then(function () { gLive = false; }); },
    reset: function () { balls.forEach(function (b) { b.position.set(-1.9, 0.29, 0); }); },
    done: function () { balls.forEach(function (b) { b.position.set(1.9, -0.05, 0); }); },
  });
  stB.enc.cam = { pos: gCamPos, look: gCamLook };

  // ======================================================================== C. the tug of war
  var LINE = -25, ROPE0 = -34, ROPE1 = -14;   // the centre line, and the rope's two ends
  var rope = mesh(new T.CylinderGeometry(0.09, 0.09, ROPE1 - ROPE0, 10), std("#e8c890", { r: 0.9 }), (ROPE0 + ROPE1) / 2, 1.0, 0); rope.rotation.z = H; scene.add(rope);
  var flag = mesh(new T.PlaneGeometry(0.5, 0.7), std("#ff4a8a", { side: T.DoubleSide }), LINE, 0.62, 0); scene.add(flag);
  var lineM = mesh(new T.PlaneGeometry(0.25, 6), std("#ffffff"), LINE, 0.02, 0); lineM.rotation.x = -H; scene.add(lineM);
  // the pudding pit behind the Scribblers
  var pit = mesh(new T.CircleGeometry(3.2, 32), std("#8a4a2a", { r: 0.25, m: 0.1 }), -39, 0.04, 0); pit.rotation.x = -H; scene.add(pit);
  var pitRim = mesh(new T.TorusGeometry(3.2, 0.3, 10, 36), std("#ffe0a8"), -39, 0.1, 0); pitRim.rotation.x = H; scene.add(pitRim);
  var pitSign = S.signpost("Pudding Pit", { w: 2.6 }); pitSign.position.set(-39, 0, -4.2); scene.add(pitSign);
  var bigs = [0, 1, 2, 3].map(function (q) { var s = CAST.buildScribbler(80 + q, 1.25 + (q % 2) * 0.2); s.position.set(-29 - q * 1.5, 0, (q % 2 ? 0.5 : -0.5)); s.rotation.y = H; s.userData.home = s.position.clone(); scene.add(s); return s; });
  var off = 0, pullers = [];
  W.ticks.push(function (t, dt) {
    bigs.forEach(function (s, q) { if (s.visible) { CAST.animate(s, dt); } });
    rope.position.x = (ROPE0 + ROPE1) / 2 + off; flag.position.x = LINE + off; flag.rotation.y = Math.sin(t * 4) * 0.3;
  });
  var tugCam = [-22, 5.4, 15, -23, 0.2, 0];
  var stC = K.stage(W, {
    at: [-15.2, 0.4], face: [-30, 1, 0], islaY: 0, cam: tugCam,
    begin: function () {
      off = 0; pullers = [isla()];
      var I = isla(); I.position.set(-15.2, 0, 0.4); I.rotation.y = -H;
      GAME.members().forEach(function (id, q) { var m = M(id); if (!m) return; m.position.set(-14 + q * 1.1, 0, q % 2 ? -0.5 : 0.5); m.rotation.y = -H; m.userData.mode = "cheer"; pullers.push(m); });
      pullers.forEach(function (p) { p.userData.x0 = p.position.x; });
      bigs.forEach(function (s) { s.userData.x0 = s.userData.home.x; s.position.copy(s.userData.home); });
      return wait(0.3);
    },
    target: function () { return V(LINE + off, 1.2, 0); },
    hit: function (i) {
      var from = off, to = Math.min(9, i * 0.75); AUDIO.sfx("whoosh");
      return tw(0.5, function (u) {
        var e = C.easeOut(u); off = C.lerp(from, to, e);
        pullers.forEach(function (p) { p.position.x = p.userData.x0 + off * 0.3; p.rotation.z = -Math.sin(u * Math.PI) * 0.25; });
        bigs.forEach(function (s, q) { s.position.x = s.userData.x0 + off; s.position.y = Math.abs(Math.sin(u * Math.PI)) * 0.2; s.rotation.z = Math.sin(u * Math.PI) * 0.3; });
      }).then(function () { cheer = 0.7; pullers.forEach(function (p) { p.rotation.z = 0; }); });
    },
    miss: function () { var from = off; AUDIO.sfx("squeak"); return tw(0.4, function (u) { off = from - Math.sin(u * Math.PI) * 0.6; bigs.forEach(function (s) { s.position.x = s.userData.x0 + off; }); }).then(function () { off = from; }); },
    win: function () {
      AUDIO.sfx("splash"); cheer = 2.5;
      return Promise.all(bigs.map(function (s, q) { var f = s.position.clone(), to = V(-39 + (q - 1.5) * 1.2, 0, (q % 2 ? 0.8 : -0.8)); return tw(0.9, function (u) { s.position.lerpVectors(f, to, u); s.position.y = Math.sin(u * Math.PI) * 2.6 - (u > 0.85 ? (u - 0.85) * 4 : 0); s.rotation.z = u * 3; }); })).then(function () {
        C.burst(scene, V(-39, 0.5, 0), { color: "#8a4a2a", n: 120, speed: 6 }); AUDIO.sfx("splash"); bigs.forEach(function (s) { s.position.y = -0.4; s.rotation.z = 0; }); return wait(0.8);
      });
    },
    reset: function () { off = 0; bigs.forEach(function (s) { s.visible = true; s.position.copy(s.userData.home); s.rotation.z = 0; }); },
    done: function () { off = 9; bigs.forEach(function (s, q) { s.position.set(-39 + (q - 1.5) * 1.2, -0.4, q % 2 ? 0.8 : -0.8); }); },
  });

  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 14, face: Math.PI };
  W.letterSpots = [[-20, 12], [20, 10], [-34, -14], [38, 8], [-8, 16], [8, -2]];
  W.hatSpot = [36, -20];
  W.setStage = function () {};
  W.objs = { goal: goal, greens: greens, bigs: bigs, crowd: crowd, board: board };
  return W;
});
