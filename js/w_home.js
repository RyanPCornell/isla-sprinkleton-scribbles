// ============================================================================
//  CHAPTER 1: HOME, SCOTTSDALE, ON A SATURDAY MORNING
//  A dollhouse of Isla's house on the cul-de-sac: the living room, the
//  kitchen (Dad's emergency pancakes), Isla's bedroom with the rattling
//  closet, the playroom upstairs, and the front yard.
//    A. Something in the Closet: every word yanks one thing out.
//    B. Mischa's Mess: every word whooshes one toy back to the shelf.
//    C. The Portal Machine: every word bolts one part onto the hula hoop.
//  Also the set for the opening cutscene and the portal cutscene.
// ============================================================================
KIT.register("home", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("home"), r = C.rng(55);
  var B0 = W.B0 = K.base({
    fog: "#f0e4d0", fogNear: 70, fogFar: 180,
    sky: { top: "#4a8ae8", mid: "#bcdcff", bot: "#f8e8d0", sunDir: V(0.4, 0.5, -0.6), sun: "#fff3c4", sunSize: 1 },
    env: ["#bcdcff", "#f8e8d0", "#a89070"],
    light: { sky: "#fff4e0", ground: "#a89070", hemi: 0.6, sun: "#fff0d4", sunI: 1.0, sunPos: V(-12, 40, 25), shadowR: 34 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky); W.look = { bloom: 0.3, vig: 0.3 };
  // Two stories. Downstairs (y = 0): the living room and the kitchen. Upstairs
  // (y = 3.6, over the left wing): Isla's bedroom and the playroom, reached by
  // the staircase along the living room's left wall.
  var U = 3.6, BX = -18.5, PX = -11.5;
  W.heightAt = function (x, z) {
    if (x < -8 && z < 2.2) return U;                                   // upstairs
    if (x >= -8 && x < -5.6 && z < -5) return U;                       // the landing
    if (x >= -8 && x < -5.6 && z <= 3.4) return C.clamp((3.4 - z) / 8.4, 0, 1) * U;   // the stairs
    return 0;
  };
  W.walkable = function (x, z) {
    if (x < -8 && z < 2.2) return x > -21.4 && z > -7.4 && z < 1.9;
    if (x < -8) return z > 2.6 && z < 15 && x > -21.4;                 // the front yard, in front of the garage
    return x > -8.2 && x < 15.4 && z > -7.4 && z < 15;
  };
  var ground = W.ground = mesh(new T.PlaneGeometry(240, 240), std("#6a9a4a", { r: 1 }), 0, -0.12, 0); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  var upFloor = mesh(new T.PlaneGeometry(14, 10.4), new T.MeshBasicMaterial({ visible: false }), -15, U + 0.01, -2.9); upFloor.rotation.x = -Math.PI / 2; scene.add(upFloor);
  var stairHit = mesh(new T.PlaneGeometry(2.4, 12), new T.MeshBasicMaterial({ visible: false }), -6.8, U / 2, -2); stairHit.rotation.x = -Math.PI / 2 + Math.atan2(U, 8.4); scene.add(stairHit);
  W.floors = [upFloor, stairHit, ground];
  var B = K.Batch({ r: 0.85 });
  // ---- the left wing: two stories. The ground floor is the garage (closed); upstairs is open, like a dollhouse
  B.add(new T.BoxGeometry(14, U, 10.4), V(-15, U / 2 - 0.05, -2.9), null, 1, "#e8d4b0");
  B.add(new T.BoxGeometry(5, 2.6, 0.1), V(-17, 1.3, 2.32), null, 1, "#c8c0b0");   // garage door
  for (var gi = 0; gi < 5; gi++) B.add(new T.BoxGeometry(5, 0.05, 0.12), V(-17, 0.3 + gi * 0.5, 2.36), null, 1, "#b0a898");
  B.add(new T.BoxGeometry(1.2, 2.2, 0.1), V(-11, 1.1, 2.32), null, 1, "#7a4a2a");   // the front door
  B.add(new T.BoxGeometry(14.2, 0.25, 10.6), V(-15, U - 0.125, -2.9), null, 1, "#9a7a5a");
  for (gi = 0; gi < 12; gi++) B.add(new T.BoxGeometry(0.08, 0.7, 0.08), V(-21.6 + gi * 1.2, U + 0.35, 2.05), null, 1, "#f4f0e8");   // railing
  B.add(new T.BoxGeometry(14, 0.08, 0.1), V(-15, U + 0.72, 2.05), null, 1, "#f4f0e8");
  for (var ti = 0; ti < 6; ti++) for (var tj = 0; tj < 9; tj++) { B.add(new T.BoxGeometry(1.15, 0.04, 1.12), V(-21.4 + ti * 1.17, U + 0.01, -7.4 + tj * 1.15), null, 1, (ti + tj) % 2 ? "#c8a8d8" : "#bc9ccc"); B.add(new T.BoxGeometry(1.15, 0.04, 1.12), V(-14.4 + ti * 1.17, U + 0.01, -7.4 + tj * 1.15), null, 1, (ti + tj) % 2 ? "#a8d8c8" : "#9cccbc"); }
  B.add(new T.BoxGeometry(0.3, 3, 6), V(-15, U + 1.5, -5), null, 1, "#e8dcf4");   // wall between bedroom and playroom
  // ---- Isla's bedroom back wall, built around a big window
  B.add(new T.BoxGeometry(7, 1.1, 0.3), V(BX, U + 0.55, -8), null, 1, "#e8dcf4"); B.add(new T.BoxGeometry(7, 0.6, 0.3), V(BX, U + 3.1, -8), null, 1, "#e8dcf4");
  B.add(new T.BoxGeometry(1.6, 1.7, 0.3), V(BX - 2.7, U + 1.95, -8), null, 1, "#e8dcf4"); B.add(new T.BoxGeometry(1.6, 1.7, 0.3), V(BX + 2.7, U + 1.95, -8), null, 1, "#e8dcf4");
  B.add(new T.BoxGeometry(3.8, 0.12, 0.4), V(BX, U + 1.1, -7.9), null, 1, "#ffffff");
  B.add(new T.BoxGeometry(7, 3.4, 0.3), V(PX, U + 1.7, -8), null, 1, "#fff0c8");
  B.add(new T.BoxGeometry(0.3, 3.4, 10.2), V(-22, U + 1.7, -2.9), null, 1, "#e8dcf4");
  K.box(W, -15, -5, 0.6, 6);
  // bedroom: bed, desk, the sock drawer (a dresser), a nightstand
  B.add(new T.BoxGeometry(2, 0.5, 3.2), V(-20.6, U + 0.3, -5.6), null, 1, "#f0e8f8"); B.add(new T.BoxGeometry(2, 0.3, 3.2), V(-20.6, U + 0.65, -5.6), null, 1, "#8ad0a0"); B.add(new T.BoxGeometry(1.4, 0.25, 0.6), V(-20.6, U + 0.9, -6.8), null, 1, "#ffffff");
  K.box(W, -20.6, -5.6, 2, 3.2);
  B.add(new T.BoxGeometry(2, 0.08, 0.9), V(-16.4, U + 0.8, -6.8), null, 1, "#c89a6a"); [[-17.3, -7.2], [-15.5, -7.2], [-17.3, -6.4], [-15.5, -6.4]].forEach(function (p) { B.add(new T.BoxGeometry(0.08, 0.8, 0.08), V(p[0], U + 0.4, p[1]), null, 1, "#c89a6a"); }); K.box(W, -16.4, -6.8, 2, 0.9);
  B.add(new T.BoxGeometry(1.6, 1.2, 0.7), V(BX, U + 0.6, -7.4), null, 1, "#e0b880"); [0.35, 0.75].forEach(function (y) { B.add(new T.BoxGeometry(1.4, 0.32, 0.05), V(BX, U + y, -7.02), null, 1, "#d0a870"); });
  B.add(new T.BoxGeometry(0.6, 0.6, 0.6), V(-21.2, U + 0.3, -7.1), null, 1, "#e0b880");
  // the playroom: a toy tractor, beanbags, a toy castle, stuffed animals, paper butterflies in the window
  [["#ff7a8a", -14.2, 1.0], ["#7ac8ff", -8.9, -0.6]].forEach(function (b) { B.add(new T.SphereGeometry(0.55, 14, 10), V(b[1], U + 0.35, b[2]), null, [1, 0.6, 1], b[0]); K.round(W, b[1], b[2], 0.55); });
  B.add(new T.BoxGeometry(0.7, 0.35, 0.45), V(-10, U + 0.25, -2.4), null, 1, "#3a9a3a"); [[-10.25, -2.6], [-9.75, -2.6], [-10.25, -2.2], [-9.75, -2.2]].forEach(function (w) { B.add(new T.CylinderGeometry(0.12, 0.12, 0.08, 12), V(w[0], U + 0.12, w[1]), [Math.PI / 2, 0, 0], 1, "#2a2a2a"); });
  B.add(new T.BoxGeometry(1.4, 0.8, 1.0), V(-13.4, U + 0.4, -2), null, 1, "#c8c0e8"); [[-14, -1.6], [-12.8, -1.6], [-14, -2.4], [-12.8, -2.4]].forEach(function (t) { B.add(new T.CylinderGeometry(0.18, 0.18, 1.2, 10), V(t[0], U + 0.6, t[1]), null, 1, "#b8b0e0"); B.add(new T.ConeGeometry(0.24, 0.4, 10), V(t[0], U + 1.4, t[1]), null, 1, "#e85a8a"); }); K.box(W, -13.4, -2, 1.6, 1.2);
  B.add(new T.BoxGeometry(3, 0.04, 2.4), V(PX, U + 0.03, -3.6), null, 1, "#ffcf6a");   // a sunny rug
  // ---- the staircase up the left wall of the living room, and the landing
  for (gi = 0; gi < 12; gi++) { var sz = 3.4 - gi * 0.7, sy = (gi + 1) * U / 12; B.add(new T.BoxGeometry(2.4, sy, 0.72), V(-6.8, sy / 2, sz - 0.35), null, 1, gi % 2 ? "#b8885a" : "#a87a4e"); }
  B.add(new T.BoxGeometry(2.4, U, 2.4), V(-6.8, U / 2, -6.2), null, 1, "#a87a4e");
  B.add(new T.BoxGeometry(0.08, 0.08, 9), V(-5.55, U * 0.55 + 0.9, -1), [Math.atan2(U, 8.4), 0, 0], 1, "#f4f0e8");   // banister
  // ---- downstairs: the living room and the kitchen
  K.room(B, null, { x: -2, z: -2, w: 12, d: 12, floor: "#a87a4e", floor2: "#9c6e44", wall: "#f2e6d0", left: false, right: false });
  K.room(B, W, { x: 10, z: -2, w: 12, d: 12, floor: "#e8e0d0", floor2: "#d8d0c0", wall: "#f8f0dc", left: false });
  K.box(W, -2, -8, 12, 0.6);
  B.add(new T.BoxGeometry(0.3, 3.4, 7), V(4, 1.7, -4.5), null, 1, "#f2e6d0"); K.box(W, 4, -4.5, 0.6, 7);
  // living room: settee with Grandma's blanket, the credenza, a TV, the rug, holiday lights
  B.add(new T.BoxGeometry(3.4, 0.5, 1.1), V(-1, 0.35, 1.2), null, 1, "#6a8ac8"); B.add(new T.BoxGeometry(3.4, 0.8, 0.3), V(-1, 0.8, 1.7), null, 1, "#5a7ab8");
  B.add(new T.BoxGeometry(0.3, 0.7, 1.1), V(-2.6, 0.5, 1.2), null, 1, "#5a7ab8"); B.add(new T.BoxGeometry(0.3, 0.7, 1.1), V(0.6, 0.5, 1.2), null, 1, "#5a7ab8");
  for (var i = 0; i < 6; i++) B.add(new T.BoxGeometry(0.5, 0.06, 1.2), V(-2.2 + i * 0.5, 0.62, 1.1), null, 1, ["#c83a3a", "#3a9a4a"][i % 2]);   // the crocheted blanket
  K.box(W, -1, 1.3, 3.6, 1.3);
  K.rug(B, -1, -2.5, 5, 3.4, "#c87a4a", "#e0a070");
  B.add(new T.BoxGeometry(3, 0.9, 0.7), V(-3.4, 0.45, -7.4), null, 1, "#7a4a2a"); K.box(W, -3.4, -7.4, 3, 0.8);   // the credenza
  B.add(new T.BoxGeometry(2.4, 0.7, 0.5), V(1.6, 0.35, -7.5), null, 1, "#3a3a40"); B.add(new T.BoxGeometry(2.6, 1.5, 0.12), V(1.6, 1.5, -7.55), null, 1, "#1a1a1e"); K.box(W, 1.6, -7.5, 2.6, 0.7);
  // kitchen: counters, the stove, the fridge, the table
  B.add(new T.BoxGeometry(8, 0.95, 0.9), V(10, 0.47, -7.3), null, 1, "#f4f0e8"); B.add(new T.BoxGeometry(8, 0.08, 1), V(10, 0.98, -7.3), null, 1, "#5a5a60"); K.box(W, 10, -7.3, 8, 1);
  B.add(new T.BoxGeometry(1.2, 2.2, 0.9), V(14.6, 1.1, -7.3), null, 1, "#e8ecf0");
  B.add(new T.BoxGeometry(1.3, 0.04, 0.8), V(8.5, 1.03, -7.3), null, 1, "#1a1a1e");
  K.table(B, W, 10, -1.5, 3, 1.6, 0.8, "#b8885a"); [[8.8, -0.4, Math.PI], [11.2, -0.4, Math.PI], [8.8, -2.6, 0], [11.2, -2.6, 0]].forEach(function (c) { K.chair(B, c[0], c[1], c[2], "#9a6a42"); });
  // the front yard: lawn, path, mailbox, fence, and the street with the neighbors' houses
  B.add(new T.BoxGeometry(46, 0.06, 0.2), V(-3, 0.03, 15.3), null, 1, "#d8d0c0");
  for (i = 0; i < 4; i++) B.add(new T.BoxGeometry(1.2, 0.05, 1.2), V(-4, 0.03, 5.5 + i * 2.4), null, 1, "#d8c8b0");
  B.add(new T.BoxGeometry(60, 0.04, 6), V(-3, 0.02, 19), null, 1, "#4a4a50");
  for (i = 0; i < 18; i++) B.add(new T.BoxGeometry(0.12, 1, 0.12), V(-19 + i * 1.9, 0.5, 4.6), null, 1, "#f4f0e8");
  B.add(new T.BoxGeometry(34, 0.08, 0.06), V(-3, 0.85, 4.6), null, 1, "#f4f0e8");
  B.add(new T.BoxGeometry(0.15, 1.1, 0.15), V(1, 0.55, 14), null, 1, "#5a5a5a"); B.add(new T.BoxGeometry(0.5, 0.35, 0.3), V(1, 1.2, 14), null, 1, "#3a5aa8");
  [[-18, 28, "#e8c8a0", "#8a4a3a"], [-4, 30, "#f0e0c8", "#5a6a8a"], [10, 28, "#d8e0e8", "#7a3a3a"]].forEach(function (h) {
    B.add(new T.BoxGeometry(9, 4, 6), V(h[0], 2, h[1]), null, 1, h[2]);
    B.add(new T.ConeGeometry(7, 3, 4), V(h[0], 5.5, h[1]), [0, Math.PI / 4, 0], [1, 1, 0.7], h[3]);
  });
  K.addPalm(B, -26, 0, 26, 1.2, r); K.addPalm(B, 20, 0, 25, 1.1, r);
  B.add(new T.SphereGeometry(4, 20, 14), V(0, -0.2, -60), null, [14, 4, 4], "#c8a078");   // Camelback mountains, far away
  scene.add(B.build());
  var gr = C.grass({ n: 2600, x0: -20, x1: 14, z0: 5, z1: 15, colors: ["#6aaa4a", "#5a9a3e", "#7ab852"], h: 0.4, seed: 8, inside: function (x, z) { return Math.abs(x + 4) > 0.8 && Math.abs(x + 17) > 2.9; } }); scene.add(gr);
  var bush = new T.Group(); bush.position.set(2.6, 0, 13.6); scene.add(bush); K.round(W, 2.6, 13.6, 0.9);
  for (i = 0; i < 9; i++) { var a = i / 9 * 6.28; var st = mesh(new T.CylinderGeometry(0.02, 0.04, 1.6, 4), std("#7a5a3a"), Math.cos(a) * 0.2, 0.7, Math.sin(a) * 0.2); st.rotation.set(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4); bush.add(st); }
  var palm = new T.Group(); palm.position.copy(bush.position); scene.add(palm); var PB = K.Batch({ r: 0.8 }); K.addPalm(PB, 0, 0, 0, 0.55, r); palm.add(PB.build()); palm.visible = false;
  // the juniper wreath on the front window, brass candlesticks, holiday lights
  var wreath = mesh(new T.TorusGeometry(0.4, 0.12, 8, 20), std("#2a6a3a"), -1, 2.3, -7.8); scene.add(wreath);
  var candle = mesh(new T.CylinderGeometry(0.06, 0.1, 0.4, 10), std("#d8a83a", { m: 0.8, r: 0.25 }), -4.6, 1.1, -7.4); scene.add(candle);
  var angel = mesh(new T.ConeGeometry(0.12, 0.35, 10), std("#f4f0e8", { r: 0.3 }), -3.4, 1.08, -7.4); scene.add(angel);
  var bowl = mesh(new T.SphereGeometry(0.2, 12, 8, 0, 6.28, 0, 1.6), std("#2a6ad8", { r: 0.1, m: 0.3 }), -2.4, 1.0, -7.4); scene.add(bowl);
  var lights = [];
  for (i = 0; i < 14; i++) { var lb = C.glowSprite(["#ff5a5a", "#5aff7a", "#ffd84a", "#5ab8ff"][i % 4], 0.5, 0.9); lb.position.set(-5.5 + i * 0.7, 3.0 + Math.sin(i) * 0.1, -7.7); scene.add(lb); lights.push(lb); }
  // the people of the house 
  var mom = TEAM.buildPerson({ hair: "wavy", hairColor: "#5a3a22", top: "#c84a6a", eyes: "#4a6a3a", scale: 1.2 });
  var dad = TEAM.buildPerson({ hair: "messy", hairColor: "#4a3020", top: "#3a6a9a", glasses: "#2a2a2a", eyes: "#4a3a2a", scale: 1.25 });
  mom.position.set(9, 0, -5.8); mom.rotation.y = Math.PI; dad.position.set(-1, 0.25, 1.25); dad.rotation.y = Math.PI;
  scene.add(mom); scene.add(dad); mom.visible = false; dad.visible = false;
  W.ticks.push(function (t, dt) { CAST.animate(mom, dt); CAST.animate(dad, dt); lights.forEach(function (l, k) { l.material.opacity = 0.6 + Math.sin(t * 3 + k) * 0.35; }); });
  // ---- the times of day
  var TIMES = {
    day: { top: "#4a8ae8", mid: "#bcdcff", bot: "#f8e8d0", stars: 0, hemi: 0.6, sunI: 1.0, sunC: "#fff0d4", fog: "#f0e4d0", sunSize: 1, lamps: 0 },
    morning: { top: "#6a9ae0", mid: "#ffd8b0", bot: "#ffe8c8", stars: 0, hemi: 0.6, sunI: 0.95, sunC: "#ffd8a8", fog: "#f8e0c8", sunSize: 1.2, lamps: 0.3 },
    evening: { top: "#2a2a6a", mid: "#e88a6a", bot: "#ffc890", stars: 0.3, hemi: 0.45, sunI: 0.6, sunC: "#ffa868", fog: "#c88a7a", sunSize: 1.6, lamps: 1.2 },
    night: { top: "#04061a", mid: "#141a44", bot: "#2a2a4a", stars: 1.3, hemi: 0.3, sunI: 0.35, sunC: "#8aa0e8", fog: "#141a3a", sunSize: 0, lamps: 1.6 },
  };
  var lamp1 = new T.PointLight("#ffc880", 0, 14, 2); lamp1.position.set(-1, 2.8, -2); scene.add(lamp1);
  var lamp2 = new T.PointLight("#ffd8a0", 0, 12, 2); lamp2.position.set(-15, U + 2.6, -3); scene.add(lamp2);
  var lamp3 = new T.PointLight("#ffe0b0", 0, 12, 2); lamp3.position.set(10, 2.8, -3); scene.add(lamp3);
  W.lamps = [lamp1, lamp2, lamp3];
  W.vivOverride = 1;
  W.vivid.add(scene);
  function setTime(n) { K.retime(W, TIMES[n]); }  // the family car in the driveway, and the desert garden
  var DB = K.Batch({ r: 0.9 });
  DB.add(new T.BoxGeometry(5.4, 0.06, 13.4), V(-17, 0.03, 9.1), null, 1, "#cfc8bc");
  [[-26, 9], [-23.5, 13], [11, 8], [13.5, 4.5]].forEach(function (p, k) { K.addCactus(DB, p[0], p[1], 0.8 + (k % 2) * 0.3); });
  scene.add(DB.build());
  var car = K.car({ color: "#5ab0e8" }); car.position.set(-17, 0, 9.2); scene.add(car); K.box(W, -17, 9.2, 2.2, 4.6);

  // ---- little helpers for small props (each one is its own group)
  function thing(parts) { var g = new T.Group(); parts.forEach(function (p) { var m = mesh(p[0], std(p[1], p[3] || {}), p[2][0], p[2][1], p[2][2]); if (p[4]) m.rotation.set(p[4][0], p[4][1], p[4][2]); m.castShadow = true; g.add(m); }); return g; }
  var B3 = function (w, h, d) { return new T.BoxGeometry(w, h, d); }, CY = function (a, b, h, n) { return new T.CylinderGeometry(a, b, h, n || 16); }, SP = function (r) { return new T.SphereGeometry(r, 18, 14); }, TO = function (R, r, arc) { return new T.TorusGeometry(R, r, 10, 28, arc); };
  var H = Math.PI / 2;

  // ---- Isla's bedroom gets cozy: fairy lights over the bed, posters, a round rug
  var fl = [];
  for (i = 0; i < 12; i++) { var fb = C.glowSprite(["#ffb8d8", "#fff0a0", "#b8e8ff", "#d8c0ff"][i % 4], 0.45, 0.9); fb.position.set(-21.7, U + 2.5 - Math.sin(i / 11 * Math.PI) * 0.35, -7.4 + i * 0.32); scene.add(fb); fl.push(fb); }
  var poster1 = K.picture(1.1, 1.4, 220, 280, function (g, w, h) { g.fillStyle = "#fff4fa"; g.fillRect(0, 0, w, h); ["#ff6a8a", "#ffb84a", "#ffe04a", "#6ad88a", "#5ab0ff", "#a87aff"].forEach(function (c, k) { g.strokeStyle = c; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h * 0.62, 90 - k * 14, Math.PI, 0); g.stroke(); }); g.fillStyle = "#c83a6a"; g.font = "700 28px Fredoka"; g.textAlign = "center"; g.fillText("BE BRAVE", w / 2, h * 0.86); });
  poster1.position.set(-21.82, U + 1.9, -3.4); poster1.rotation.y = H; scene.add(poster1);
  var poster2 = K.picture(1.0, 1.0, 220, 220, function (g, w, h) { g.fillStyle = "#1a2a5a"; g.fillRect(0, 0, w, h); for (var s = 0; s < 40; s++) { g.fillStyle = "#ffffff"; g.fillRect((s * 53) % w, (s * 97) % h, 3, 3); } g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(w * 0.62, h * 0.4, 40, 0, 6.28); g.fill(); g.fillStyle = "#1a2a5a"; g.beginPath(); g.arc(w * 0.7, h * 0.34, 36, 0, 6.28); g.fill(); g.fillStyle = "#fff4c8"; g.font = "700 26px Fredoka"; g.textAlign = "center"; g.fillText("SPELL IT!", w / 2, h * 0.88); });
  poster2.position.set(-16.4, U + 2.2, -7.83); scene.add(poster2);
  var rugR = mesh(new T.CircleGeometry(1.5, 32), std("#ffc8e0", { r: 1 }), -18.4, U + 0.04, -1.2); rugR.rotation.x = -H; scene.add(rugR);
  var rugR2 = mesh(new T.RingGeometry(1.1, 1.3, 32), std("#ffffff", { r: 1 }), -18.4, U + 0.05, -1.2); rugR2.rotation.x = -H; scene.add(rugR2);

  // ---- A. the closet: a tall white wardrobe on the bedroom's left wall, doors flung open, crammed full
  var closet = new T.Group(); closet.position.set(-21.3, U, -1.3); scene.add(closet); K.box(W, -21.3, -1.3, 1.1, 2.6);
  var wM = std("#fdf6ff", { r: 0.6 }), dM = std("#f0e0ff", { r: 0.6 });
  closet.add(mesh(B3(1.0, 3.0, 0.1), wM, 0, 1.5, -1.25)); closet.add(mesh(B3(1.0, 3.0, 0.1), wM, 0, 1.5, 1.25));
  closet.add(mesh(B3(0.1, 3.0, 2.6), wM, -0.5, 1.5, 0)); closet.add(mesh(B3(1.1, 0.14, 2.7), wM, 0, 3.05, 0));
  closet.add(mesh(B3(1.1, 0.12, 2.7), wM, 0, 0.06, 0));
  closet.add(mesh(B3(0.9, 2.9, 2.4), std("#3a2a4a", { r: 1 }), -0.05, 1.5, 0));   // the dark inside
  C.put(closet, mesh(CY(0.025, 0.025, 2.4, 8), std("#d8c8a0", { m: 0.7, r: 0.3 }), 0.05, 2.6, 0, null)).rotation.x = H;
  var doors = [];
  [-1, 1].forEach(function (s) {
    var hinge = new T.Group(); hinge.position.set(0.5, 0, s * 1.25); closet.add(hinge);
    var dr = mesh(B3(0.06, 2.85, 1.2), dM, 0, 1.5, -s * 0.6); hinge.add(dr);
    var kn = mesh(SP(0.06), std("#ffd84a", { m: 0.7, r: 0.3 }), 0.05, 1.5, -s * 1.1); hinge.add(kn);
    var hrt = mesh(new T.ShapeGeometry(CAST.heartShape(0.16)), std("#ff9ac8"), 0.04, 2.3, -s * 0.6); hrt.rotation.y = H; hinge.add(hrt);
    hinge.rotation.y = s * 1.75; doors.push(hinge);
  });
  // hanging clothes, crammed in
  for (i = 0; i < 7; i++) { var cl = mesh(B3(0.5, 0.9, 0.12), std(SWEET.PASTEL[i % 8], { r: 0.9 }), 0.05, 2.1, -1.0 + i * 0.33); cl.rotation.y = H + (i % 2 ? 0.2 : -0.2); closet.add(cl); }
  // two glowing eyes in the dark (somebody is hiding in there)
  var eyes = new T.Group(); eyes.position.set(0.3, 1.2, 0.2); closet.add(eyes);
  [-0.13, 0.13].forEach(function (z) { var e = mesh(SP(0.07), new T.MeshBasicMaterial({ color: "#fff6a0" }), 0, 0, z); e.scale.set(0.5, 1.2, 1); eyes.add(e); });
  var CLO = [
    thing([[SP(0.3), "#c89060", [0, 0.3, 0]], [SP(0.22), "#c89060", [0, 0.68, 0]], [SP(0.09), "#c89060", [-0.17, 0.86, 0]], [SP(0.09), "#c89060", [0.17, 0.86, 0]], [SP(0.08), "#f4dcc0", [0, 0.64, 0.19]], [SP(0.03), "#2a1a1a", [0, 0.68, 0.26]]]),   // a teddy bear
    thing([[SP(0.32), "#ffffff", [0, 0.32, 0]], [TO(0.32, 0.05), "#ff5a6a", [0, 0.32, 0], {}, [0, 0, 0]], [TO(0.32, 0.05), "#5ab0ff", [0, 0.32, 0], {}, [0, H, 0]], [TO(0.32, 0.05), "#ffd84a", [0, 0.32, 0], {}, [H, 0, 0]]]),   // a beach ball
    thing([[B3(0.22, 0.14, 0.42), "#ffd84a", [0, 0.07, 0.08]], [CY(0.12, 0.12, 0.5), "#ffd84a", [0, 0.35, -0.04]], [CY(0.13, 0.13, 0.04), "#ff8a3a", [0, 0.6, -0.04]]]),   // one rain boot
    thing([[SP(0.22), "#ffe04a", [0, 0.2, 0]], [SP(0.15), "#ffe04a", [0, 0.44, 0.08]], [B3(0.12, 0.05, 0.12), "#ff8a3a", [0, 0.42, 0.24]], [SP(0.03), "#1a1a1a", [0.07, 0.48, 0.18]], [SP(0.03), "#1a1a1a", [-0.07, 0.48, 0.18]]]),   // a rubber duck
    thing([[B3(0.7, 0.14, 0.5), "#ff8ab0", [0, 0.07, 0]], [B3(0.66, 0.14, 0.48), "#8ad8ff", [0.03, 0.21, 0], {}, [0, 0.15, 0]], [B3(0.62, 0.14, 0.46), "#c8a8ff", [-0.02, 0.35, 0], {}, [0, -0.1, 0]]]),   // a stack of sweaters
    thing([[TO(0.24, 0.03), "#5ad8a0", [0, 0.06, -0.2], {}, [H, 0, 0]], [CY(0.03, 0.035, 0.5), "#2a2a3a", [0, 0.05, 0.25], {}, [H, 0, 0]]]),   // a tennis racket
    thing([[SP(0.26), "#ffffff", [0, 0.3, 0]], [SP(0.17), "#ffffff", [0, 0.58, 0.16]], [new T.ConeGeometry(0.05, 0.25, 10), "#ffd84a", [0, 0.82, 0.2], { m: 0.5, r: 0.3 }], [SP(0.08), "#ff8ad0", [0, 0.68, 0.0]], [SP(0.07), "#b88aff", [0, 0.55, -0.06]], [SP(0.06), "#8ad8ff", [0, 0.42, -0.2]]]),   // a stuffed unicorn
    thing([[CY(0.04, 0.04, 0.6), "#e8c040", [0, 0.1, 0], { m: 0.85, r: 0.25 }, [0, 0, H]], [new T.ConeGeometry(0.16, 0.3, 16, 1, true), "#e8c040", [0.42, 0.1, 0], { m: 0.85, r: 0.25 }, [0, 0, -H]]]),   // a trumpet
    thing([[TO(0.22, 0.025), "#ff6ab0", [0, 0.03, 0], {}, [H, 0, 0]], [TO(0.17, 0.025), "#ff6ab0", [0, 0.06, 0], {}, [H, 0, 0]], [CY(0.04, 0.04, 0.2), "#ffffff", [0.3, 0.04, 0], {}, [0, 0, H]], [CY(0.04, 0.04, 0.2), "#ffffff", [-0.3, 0.04, 0.1], {}, [0, 0, H]]]),   // a jump rope
    thing([[new T.ConeGeometry(0.55, 0.35, 8), "#ff9ac8", [0, 0.55, 0]], [CY(0.02, 0.02, 0.9), "#5a3a5a", [0, 0.2, 0]], [TO(0.07, 0.02, Math.PI), "#5a3a5a", [0.07, -0.24, 0], {}, [0, 0, Math.PI]]]),   // a pink umbrella
    thing([[CY(0.15, 0.2, 0.08), "#a87aff", [0, 0.04, 0]], [CY(0.03, 0.03, 0.6), "#ffffff", [0, 0.34, 0]], [CY(0.18, 0.3, 0.3, 18), "#fff0a0", [0, 0.72, 0], { e: "#ffe08a", ei: 0.3 }]]),   // a lamp
    thing([[B3(0.24, 0.3, 0.46), "#ff7ab0", [0, 0.24, 0]], [B3(0.26, 0.05, 0.5), "#ffffff", [0, 0.07, 0]], [CY(0.06, 0.06, 0.06), "#5ad8c0", [0.13, 0.04, 0.16], {}, [0, 0, H]], [CY(0.06, 0.06, 0.06), "#5ad8c0", [-0.13, 0.04, 0.16], {}, [0, 0, H]], [CY(0.06, 0.06, 0.06), "#5ad8c0", [0.13, 0.04, -0.16], {}, [0, 0, H]], [CY(0.06, 0.06, 0.06), "#5ad8c0", [-0.13, 0.04, -0.16], {}, [0, 0, H]]]),   // a roller skate
  ];
  var LAND = [[-19.9, -3.4], [-18.6, -3.7], [-17.3, -3.2], [-19.0, -2.3], [-17.8, -2.0], [-20.0, 0.4], [-19.0, 1.2], [-17.9, 1.4], [-18.6, 0.1], [-16.8, -1.9], [-20.2, 1.5], [-17.4, -0.9]];
  var mouth = V(-21.0, U + 1.3, -1.3);
  CLO.forEach(function (it, k) { it.scale.setScalar(1.4); it.userData.land = V(LAND[k][0], U + 0.02, LAND[k][1]); it.userData.spin = (k % 2 ? 1 : -1) * (4 + k % 3); it.userData.yaw = k * 1.7; it.visible = false; scene.add(it); });
  var rattle = 0, closetLive = true;
  W.ticks.push(function (t, dt) {
    fl.forEach(function (l, k) { l.material.opacity = 0.55 + Math.sin(t * 2.5 + k) * 0.35; });
    if (closetLive) {
      var burst = (t % 3.2) < 0.5 ? 1 : 0; rattle = burst * Math.sin(t * 60) * 0.035;
      doors[0].rotation.y = -1.75 + rattle * 4; doors[1].rotation.y = 1.75 - rattle * 4; closet.position.x = -21.3 + rattle;
      eyes.scale.y = (t % 4.1) < 0.14 ? 0.1 : 1;
    }
  });
  var stA = K.reveal(W, {
    items: CLO, at: [-17.4, 0.9], face: [-21, U + 1.2, -1.3], cam: [-14.0, U + 4.0, 1.9, -20.0, U + 0.6, -1.5], lift: 0.6, color: "#ffc8ec", sfx: "boing", dur: 0.85,
    on: function (it, k) { it.visible = true; var u = C.easeOut(k); it.position.lerpVectors(mouth, it.userData.land, u); it.position.y += Math.sin(k * Math.PI) * 2.0; it.rotation.set((1 - u) * it.userData.spin, it.userData.yaw + (1 - u) * 3, 0); },
    onHit: function () { rattle = 0.1; },
    win: function () { closetLive = false; eyes.visible = false; C.burst(scene, mouth, { color: "#c8a8ff", n: 90, speed: 6 }); AUDIO.sfx("boing"); return wait(0.6); },
    reset: function () { closetLive = true; eyes.visible = true; },
    done: function () { closetLive = false; eyes.visible = false; },
  });

  // ---- B. Mischa's mess: the playroom toys are everywhere; each word whooshes one back to the shelf
  var SH = new T.Group(); SH.position.set(-11.6, U, -7.5); scene.add(SH); K.box(W, -11.6, -7.5, 5.6, 0.7);
  var shM = std("#ffd8ec", { r: 0.7 }), shM2 = std("#ffffff", { r: 0.6 });
  [-2.75, 2.75].forEach(function (x) { SH.add(mesh(B3(0.14, 2.6, 0.5), shM, x, 1.3, 0)); });
  [0.06, 0.8, 1.55, 2.3].forEach(function (y) { SH.add(mesh(B3(5.6, 0.08, 0.52), shM2, 0, y, 0)); });
  SH.add(mesh(B3(5.5, 2.6, 0.04), std("#fff6fb", { r: 0.9 }), 0, 1.3, -0.24));
  var label = K.label("MISCHA DID THIS", "#ffb8d8", 3.6); label.position.set(-11.6, U + 3.15, -7.4); scene.add(label);
  var TOY = [
    thing([[B3(0.34, 0.34, 0.34), "#ff5a6a", [0, 0.17, 0]], [B3(0.2, 0.2, 0.02), "#ffffff", [0, 0.17, 0.18]]]),
    thing([[B3(0.34, 0.34, 0.34), "#5ab0ff", [0, 0.17, 0]], [B3(0.2, 0.2, 0.02), "#ffffff", [0, 0.17, 0.18]]]),
    thing([[B3(0.34, 0.34, 0.34), "#ffd84a", [0, 0.17, 0]], [B3(0.2, 0.2, 0.02), "#ffffff", [0, 0.17, 0.18]]]),
    thing([[B3(0.5, 0.22, 0.24), "#ff6a8a", [0, 0.17, 0]], [CY(0.1, 0.1, 0.24), "#ff6a8a", [0.12, 0.3, 0]], [CY(0.05, 0.05, 0.16), "#2a2a3a", [0.18, 0.44, 0]], [CY(0.07, 0.07, 0.05), "#2a2a3a", [0.16, 0.07, 0.13], {}, [H, 0, 0]], [CY(0.07, 0.07, 0.05), "#2a2a3a", [-0.16, 0.07, 0.13], {}, [H, 0, 0]], [CY(0.07, 0.07, 0.05), "#2a2a3a", [0.16, 0.07, -0.13], {}, [H, 0, 0]], [CY(0.07, 0.07, 0.05), "#2a2a3a", [-0.16, 0.07, -0.13], {}, [H, 0, 0]]]),   // a toy train
    thing([[SP(0.2), "#7ae0a0", [0, 0.2, 0]], [TO(0.2, 0.03), "#ffffff", [0, 0.2, 0], {}, [H, 0, 0]]]),   // a ball
    thing([[B3(0.6, 0.06, 0.3), "#c89a6a", [0, 0.06, 0]]].concat(["#ff5a6a", "#ffa84a", "#ffe04a", "#6ad87a", "#5ab0ff", "#a87aff"].map(function (c, k) { return [B3(0.08, 0.03, 0.26 - k * 0.025), c, [-0.25 + k * 0.1, 0.11, 0]]; }))),   // a xylophone
    thing([[CY(0.03, 0.03, 0.5), "#ffffff", [0, 0.3, 0]], [CY(0.18, 0.18, 0.06), "#c89a6a", [0, 0.03, 0]], [TO(0.15, 0.06), "#ff5a6a", [0, 0.12, 0], {}, [H, 0, 0]], [TO(0.12, 0.055), "#ffd84a", [0, 0.23, 0], {}, [H, 0, 0]], [TO(0.09, 0.05), "#6ad87a", [0, 0.33, 0], {}, [H, 0, 0]], [TO(0.06, 0.045), "#5ab0ff", [0, 0.42, 0], {}, [H, 0, 0]]]),   // a ring stacker
    thing([[CY(0.1, 0.1, 0.4), "#ffffff", [0, 0.3, 0]], [new T.ConeGeometry(0.1, 0.2, 14), "#ff5a6a", [0, 0.6, 0]], [B3(0.3, 0.14, 0.03), "#ff5a6a", [0, 0.14, 0]], [B3(0.03, 0.14, 0.3), "#ff5a6a", [0, 0.14, 0]], [SP(0.04), "#5ab0ff", [0, 0.36, 0.09]]]),   // a toy rocket
    thing([[CY(0.2, 0.2, 0.24), "#ff9ac8", [0, 0.12, 0]], [CY(0.21, 0.21, 0.03), "#ffffff", [0, 0.25, 0]], [CY(0.015, 0.015, 0.3), "#c89a6a", [0.1, 0.36, 0], {}, [0, 0, 0.5]]]),   // a drum
    thing([[SP(0.2), "#8ad85a", [0, 0.2, 0]], [SP(0.13), "#8ad85a", [0, 0.42, 0.16]], [new T.ConeGeometry(0.08, 0.3, 8), "#8ad85a", [0, 0.16, -0.26], {}, [-H, 0, 0]]].concat([0, 1, 2].map(function (k) { return [new T.ConeGeometry(0.05, 0.1, 6), "#ffd84a", [0, 0.4 - k * 0.1, 0.02 - k * 0.12]]; }))),   // a dino
    thing([[B3(0.26, 0.28, 0.2), "#b8c8d8", [0, 0.2, 0], { m: 0.6, r: 0.3 }], [B3(0.2, 0.18, 0.18), "#b8c8d8", [0, 0.45, 0], { m: 0.6, r: 0.3 }], [SP(0.03), "#5af0ff", [0.05, 0.47, 0.1]], [SP(0.03), "#5af0ff", [-0.05, 0.47, 0.1]], [CY(0.01, 0.01, 0.12), "#2a2a3a", [0, 0.6, 0]], [SP(0.03), "#ff5a6a", [0, 0.67, 0]]]),   // a robot
    thing([[B3(0.4, 0.12, 0.18), "#5ab0ff", [0, 0.06, 0]], [CY(0.01, 0.01, 0.42), "#c89a6a", [0, 0.3, 0]], [new T.ConeGeometry(0.14, 0.3, 3), "#ffffff", [0.05, 0.3, 0]]]),   // a sailboat
  ];
  var MESS = [[-14.4, -6.2, 1.2], [-9.4, -5.8, 2.5], [-12.8, -4.8, 0.8], [-8.8, -3.6, 1.9], [-14.6, -0.2, 2.2], [-12.2, -0.6, 0.6], [-10.8, -4.6, 1.4], [-9.0, 1.2, 2.9], [-14.0, -3.8, 0.3], [-11.2, -6.4, 2.0], [-13.0, 1.4, 1.1], [-9.6, -1.2, 0.4]];
  TOY.forEach(function (it, k) {
    it.scale.setScalar(1.3);
    it.userData.home = V(-13.7 + (k % 4) * 1.4, U + [0.84, 1.59, 2.34][Math.floor(k / 4)], -7.45);
    it.userData.mess = V(MESS[k][0], U + 0.02, MESS[k][1]); it.userData.tumble = MESS[k][2];
    scene.add(it);
  });
  function messUp(it) { it.visible = true; it.position.copy(it.userData.mess); it.rotation.set(it.userData.tumble > 1.5 ? H : 0, it.userData.tumble * 2, it.userData.tumble > 2 ? H : 0); }
  // Mischa's snack wrappers, which she claims are "evidence"
  var wrappers = [];
  [[-12.6, -2.9], [-10.4, 0.4], [-13.9, -5.1], [-9.2, -4.6]].forEach(function (p, k) { var wr = mesh(B3(0.3, 0.02, 0.18), std(SWEET.BRIGHT[k * 2], { r: 0.4, m: 0.3 }), p[0], U + 0.03, p[1]); wr.rotation.y = k; scene.add(wr); wrappers.push(wr); });
  var stB = K.reveal(W, {
    items: TOY, at: [-11.5, 1.2], face: [-11.6, U + 1.4, -7.4], cam: [-11.6, U + 3.5, 7.4, -11.6, U + 1.1, -4.6], lift: 0.4, color: "#c8f0ff", sfx: "whoosh", dur: 0.8,
    on: function (it, k) { var u = C.ease(k); it.visible = true; it.position.lerpVectors(it.userData.mess, it.userData.home, u); it.position.y += Math.sin(k * Math.PI) * 1.6; var tb = it.userData.tumble; it.rotation.set((tb > 1.5 ? H : 0) * (1 - u), tb * 2 * (1 - u) + u * Math.PI * 2, (tb > 2 ? H : 0) * (1 - u)); },
    off: messUp,
    win: function () { wrappers.forEach(function (w) { w.visible = false; }); return wait(0.4); },
    reset: function () { wrappers.forEach(function (w) { w.visible = true; }); },
    done: function () { wrappers.forEach(function (w) { w.visible = false; }); },
  });

  // ---- C. the portal machine: a hula hoop on a red wagon in the living room. Each word bolts on one part.
  var PC = V(-1, 1.95, -4.3), PR = 1.3;
  var machine = new T.Group(); scene.add(machine); K.box(W, -1, -4.3, 3.2, 1.6);
  var wagon = new T.Group(); wagon.position.set(-1, 0, -4.3); machine.add(wagon);
  wagon.add(mesh(B3(2.4, 0.36, 1.2), std("#e83a4a", { r: 0.35, m: 0.2 }), 0, 0.42, 0));
  wagon.add(mesh(B3(2.5, 0.06, 1.3), std("#ffffff"), 0, 0.62, 0));
  [[-0.85, 0.62], [0.85, 0.62], [-0.85, -0.62], [0.85, -0.62]].forEach(function (w) { C.put(wagon, mesh(CY(0.2, 0.2, 0.1, 18), std("#2a2a30"), w[0], 0.2, w[1])).rotation.x = H; C.put(wagon, mesh(CY(0.08, 0.08, 0.12, 12), std("#e8e8f0", { m: 0.7, r: 0.3 }), w[0], 0.2, w[1])).rotation.x = H; });
  C.put(wagon, mesh(CY(0.03, 0.03, 1.2, 8), std("#2a2a30"), 1.7, 0.6, 0)).rotation.z = 1.1;
  // the hoop: striped pink and white, on two legs
  var hoop = new T.Group(); hoop.position.copy(PC); machine.add(hoop);
  for (i = 0; i < 16; i++) C.put(hoop, mesh(new T.TorusGeometry(PR, 0.08, 10, 8, Math.PI * 2 / 16 + 0.01), std(i % 2 ? "#ff7ab8" : "#ffffff", { r: 0.35 }), 0, 0, 0)).rotation.z = i / 16 * Math.PI * 2;
  [-1, 1].forEach(function (s) { var leg = mesh(CY(0.05, 0.05, 1.5, 8), std("#c8c8d0", { m: 0.7, r: 0.3 }), -1 + s * 0.75, 1.0, -4.3); leg.rotation.z = s * 0.35; machine.add(leg); });
  // the portal itself: a swirl that fills the hoop when the machine is finished
  var swirlTex = C.canvasTex(512, 512, function (g) {
    var gr = g.createRadialGradient(256, 256, 10, 256, 256, 256); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, "#ffd0f4"); gr.addColorStop(0.6, "#c88aff"); gr.addColorStop(1, "#6a3ad8"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    for (var a = 0; a < 6; a++) { g.strokeStyle = ["#ffffff", "#ffb8e8", "#8ae8ff"][a % 3]; g.globalAlpha = 0.7; g.lineWidth = 10; g.beginPath(); for (var s = 0; s < 120; s++) { var r = s * 2.1, th = a / 6 * 6.28 + s * 0.09; var x = 256 + Math.cos(th) * r, y = 256 + Math.sin(th) * r; if (s) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    g.globalAlpha = 1; for (var d = 0; d < 80; d++) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 0, 6.28); g.fill(); }
  });
  var disc = new T.Mesh(new T.CircleGeometry(PR - 0.05, 48), new T.MeshBasicMaterial({ map: swirlTex, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
  disc.position.copy(PC); scene.add(disc);
  var halo = C.glowSprite("#e8a8ff", 5.5, 0); halo.position.copy(PC); scene.add(halo);
  var portalOn = 0;
  // the parts box ("PORTAL PARTS. DO NOT TOUCH. THIS MEANS YOU, DAD.")
  var pbox = thing([[B3(1.0, 0.7, 0.8), "#d8a86a", [0, 0.35, 0]], [B3(1.02, 0.04, 0.3), "#c89858", [0, 0.71, 0.26], {}, [-0.6, 0, 0]], [B3(1.02, 0.04, 0.3), "#c89858", [0, 0.71, -0.26], {}, [0.6, 0, 0]]]);
  pbox.position.set(-4.8, 0, -1.4); pbox.rotation.y = 0.4; scene.add(pbox); K.box(W, -4.8, -1.4, 1.1, 0.9);
  var plab = K.label("PORTAL PARTS: DO NOT TOUCH", "#ffe68a", 3.4); plab.position.set(-4.8, 1.6, -1.4); scene.add(plab);
  var pmouth = V(-4.8, 0.9, -1.4);
  function rim(a, out) { return V(PC.x + Math.cos(a) * (PR + (out || 0)), PC.y + Math.sin(a) * (PR + (out || 0)), PC.z); }
  function spoon() { return thing([[CY(0.025, 0.025, 0.5, 8), "#d8dce8", [0, 0.25, 0], { m: 0.9, r: 0.2 }], [SP(0.09), "#d8dce8", [0, 0.55, 0], { m: 0.9, r: 0.2 }]]); }
  var PARTS = [
    [thing([[B3(0.6, 0.42, 0.36), "#d8dce8", [0, 0.21, 0], { m: 0.85, r: 0.2 }], [B3(0.36, 0.03, 0.06), "#2a2a30", [0, 0.43, 0.07]], [B3(0.36, 0.03, 0.06), "#2a2a30", [0, 0.43, -0.07]], [B3(0.06, 0.06, 0.06), "#ff5a6a", [0.31, 0.12, 0]], [B3(0.14, 0.14, 0.02), "#e8b870", [0.05, 0.5, 0.07]]]), V(-2.3, 0.65, -4.2), 0],   // the toaster (with toast)
    [thing([[CY(0.12, 0.1, 0.5), "#ff9ac8", [0, 0.2, 0], { r: 0.3 }, [0, 0, H]], [CY(0.14, 0.14, 0.06), "#2a2a30", [0.27, 0.2, 0], {}, [0, 0, H]], [B3(0.1, 0.32, 0.1), "#ff9ac8", [-0.1, 0.0, 0]]]), V(0.65, 1.2, -4.3), Math.PI],   // Mom's hair dryer, aimed at the hoop
    [spoon(), rim(2.35, 0.1), 2.35 - H],
    [spoon(), rim(0.8, 0.1), 0.8 - H],
    [spoon(), rim(3.7, 0.1), 3.7 - H],
    [thing([[CY(0.24, 0.24, 0.12, 24), "#ff5a6a", [0, 0.24, 0], {}, [H, 0, 0]], [CY(0.2, 0.2, 0.13, 24), "#ffffff", [0, 0.24, 0.005], {}, [H, 0, 0]], [B3(0.02, 0.14, 0.02), "#1a1a1a", [0, 0.28, 0.08]], [B3(0.1, 0.02, 0.02), "#1a1a1a", [0.04, 0.24, 0.08]], [SP(0.08), "#ffd84a", [-0.18, 0.46, 0], { m: 0.8, r: 0.3 }], [SP(0.08), "#ffd84a", [0.18, 0.46, 0], { m: 0.8, r: 0.3 }]]), V(-1, 3.2, -4.3), 0],   // the very confused alarm clock
    [thing([0, 1, 2, 3, 4, 5, 6].map(function (k) { return [TO(0.16, 0.025), SWEET.BRIGHT[k % 8], [0, k * 0.07, 0], {}, [H, 0, 0]]; })), rim(-0.25, 0.05), -0.25 - H],   // a slinky
    [thing([[new T.SphereGeometry(0.32, 20, 10, 0, Math.PI * 2, 0, H), "#c8ccd8", [0, 0, 0], { m: 0.8, r: 0.25, side: T.DoubleSide }, [Math.PI, 0, 0]], [TO(0.32, 0.03), "#a8acb8", [0, 0, 0], { m: 0.8 }, [H, 0, 0]]]), V(0.1, 0.98, -4.5), 0],   // a colander
    [thing([[SP(0.12), "#ffe04a", [0, 0.1, 0]], [CY(0.05, 0.06, 0.5, 10), "#ffe04a", [0, 0.2, 0.3], {}, [H, 0, 0]], [SP(0.08), "#ffe04a", [0, 0.24, 0.56]], [B3(0.05, 0.1, 0.07), "#ff5a3a", [0, 0.34, 0.58]], [new T.ConeGeometry(0.03, 0.08, 6), "#ff8a3a", [0, 0.24, 0.66], {}, [H, 0, 0]]]), V(-0.3, 0.68, -3.85), 0.4],   // a rubber chicken
    [(function () { var g = new T.Group(); for (var k = 0; k < 18; k++) { var a = k / 18 * Math.PI * 2, b = C.glowSprite(["#ff8ac8", "#ffe46a", "#8ae0ff", "#b88aff"][k % 4], 0.5, 0.95); b.position.set(Math.cos(a) * (PR + 0.08), Math.sin(a) * (PR + 0.08), 0.1); g.add(b); g.add(mesh(SP(0.05), std(["#ff8ac8", "#ffe46a", "#8ae0ff", "#b88aff"][k % 4], { e: ["#ff8ac8", "#ffe46a", "#8ae0ff", "#b88aff"][k % 4], ei: 0.8 }), b.position.x, b.position.y, 0.1)); } return g; })(), PC.clone(), 0],   // fairy lights round the hoop
    [thing([[CY(0.03, 0.03, 0.3, 8), "#e8a8c8", [0, 0.15, 0]]].concat([0, 1, 2, 3].map(function (k) { return [TO(0.12, 0.012, Math.PI * 2), "#d8dce8", [0, 0.44, 0], { m: 0.9, r: 0.2 }, [0, k * Math.PI / 4, 0]]; }))), rim(-1.0, 0.05), -1.0 - H],   // a whisk
    [thing([[CY(0.07, 0.08, 0.13, 16), "#e8ecf4", [0, 0.065, 0], { m: 0.95, r: 0.15 }], [SP(0.07), "#e8ecf4", [0, 0.13, 0], { m: 0.95, r: 0.15 }]]), V(-1, 3.72, -4.3), 0],   // the tiny silver thimble
  ];
  var pItems = PARTS.map(function (p) { var it = p[0]; it.userData.home = p[1]; it.userData.rz = p[2]; it.visible = false; scene.add(it); return it; });
  var stC = K.reveal(W, {
    items: pItems, at: [1.9, -1.2], face: [-1, 1.8, -4.3], cam: [3.8, 3.5, 3.6, -1.1, 1.8, -4.1], lift: 0.3, color: "#ffd0f8", sfx: "place", dur: 0.75,
    on: function (it, k) { var u = C.ease(k); it.visible = true; it.position.lerpVectors(pmouth, it.userData.home, u); it.position.y += Math.sin(k * Math.PI) * 1.8; it.rotation.set(0, (1 - u) * 6, it.userData.rz * u); },
    onHit: function (i) { if (i >= 12) { portalOn = 0.01; AUDIO.sfx("portal"); } },
    win: function () { C.burst(scene, PC, { color: "#e8b8ff", n: 140, speed: 7 }); return wait(1.0); },
    reset: function () { portalOn = 0; disc.material.opacity = 0; halo.material.opacity = 0; },
    done: function () { portalOn = 1; },
  });
  W.ticks.push(function (t, dt) {
    if (portalOn > 0 && portalOn < 1) portalOn = Math.min(1, portalOn + dt * 0.6);
    disc.material.opacity = portalOn * 0.95; disc.rotation.z -= dt * (0.8 + portalOn * 2.2); halo.material.opacity = portalOn * (0.55 + Math.sin(t * 4) * 0.15);
    var sc = 1 + Math.sin(t * 3) * 0.02 * portalOn; disc.scale.set(sc, sc, 1);
    if (pItems[5].visible) pItems[5].rotation.z = Math.sin(t * 30) * 0.06 * (portalOn > 0 ? 1 : 0.3);   // the alarm clock is very confused
  });

  W.stages = [stA, stB, stC];
  W.spawn = { x: -1, z: 9, face: Math.PI };
  W.letterSpots = [[-19, 0.4], [-3, -6.5], [12, 2], [-11, 13], [6, 11], [-12.8, -2.2], [10, -4]];
  W.hatSpot = [13.6, -4.2];   // the bow, in the kitchen by Dad's pancakes
  W.setStage = function (s) { setTime("morning"); bush.visible = true; palm.visible = false; };
  W.reset = function () {};
  W.look = { bloom: 0.34, vig: 0.28, warm: -0.01 };
  W.objs = { live: function (v) { closetLive = v; }, mom: mom, dad: dad, setTime: setTime, car: car, closet: closet, doors: doors, eyes: eyes, hoop: hoop, disc: disc, halo: halo, PC: PC, machine: machine, portal: function (v) { portalOn = v; } };
  return W;
});
