// ============================================================================
//  ISLA AND THE SPRINKLETON SCRIBBLES: THE CUTSCENES
//  Eleven animated story scenes, staged in the real chapter worlds, plus a
//  rainbow tunnel ("tunnel") for the trip through the portal. A small effects
//  kit (FX) adds puffs, sparkles, camera shake, screen flashes and dolly zooms.
// ============================================================================
(function () {
  var C = CORE, T = THREE, K = KIT, S = SWEET, V = function (x, y, z) { return new T.Vector3(x || 0, y || 0, z || 0); };
  var cam = C.camera, U = 3.6;
  function W(id) { return KIT.get(id); }
  function O(id) { return KIT.get(id).objs; }
  function M() { return GAME.M; }
  function who(id) { return id === "isla" ? GAME.isla : M()[id]; }
  function mode(id, m) { var f = who(id); if (f) f.userData.mode = m; }
  function faceTo(f, x, z) { f.rotation.y = Math.atan2(x - f.position.x, z - f.position.z); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function once(o, key, fn) { if (!o[key]) { o[key] = 1; fn(); } }
  var mesh = C.mesh, std = C.std;
  function dside(c) { var m = std(c, { r: 0.9 }); m.side = T.DoubleSide; return m; }

  // ======================================================================== the effects kit
  var FX = (function () {
    var parts = [], emitters = [], quake = 0, baseFov = null, flashEl = null;
    function flash(color, sec, peak) {
      if (!flashEl) { flashEl = document.createElement("div"); flashEl.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:40;opacity:0"; document.body.appendChild(flashEl); }
      flashEl.style.background = color || "#ffffff"; flashEl.style.transition = "none"; flashEl.style.opacity = peak == null ? 1 : peak;
      void flashEl.offsetWidth; flashEl.style.transition = "opacity " + (sec || 0.8) + "s ease-out"; flashEl.style.opacity = 0;
    }
    function puff(scene, at, o) {
      if (parts.length > 420) return;
      var col = new T.Color(o.color || "#ffffff");
      var m = new T.SpriteMaterial({ map: o.add ? C.glowTex : C.smokeTex, color: col, transparent: true, depthWrite: false, opacity: 0, blending: o.add ? T.AdditiveBlending : T.NormalBlending });
      m.rotation = Math.random() * 6.28;
      var s = new T.Sprite(m), g0 = o.size || 1; s.position.copy(at); s.scale.set(g0, g0, 1); scene.add(s);
      parts.push({ s: s, v: (o.v || V()).clone(), life: (o.life || 2) * rnd(0.8, 1.2), t: 0, g0: g0, g1: o.grow || g0 * 2.5, op: o.op == null ? 0.7 : o.op, drag: o.drag == null ? 0.5 : o.drag, rise: o.rise || 0, scene: scene });
    }
    function tick(dt) {
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.t += dt; var k = p.t / p.life;
        if (k >= 1) { p.scene.remove(p.s); p.s.material.dispose(); parts.splice(i, 1); continue; }
        p.v.multiplyScalar(Math.max(0, 1 - p.drag * dt)); p.v.y += p.rise * dt; p.s.position.addScaledVector(p.v, dt);
        var g = p.g0 + (p.g1 - p.g0) * (1 - Math.pow(1 - k, 2.2)); p.s.scale.set(g, g, 1);
        p.s.material.opacity = p.op * (k < 0.08 ? k / 0.08 : Math.pow(1 - (k - 0.08) / 0.92, 1.4));
      }
    }
    function applyShake() { if (quake > 0.001) { cam.position.x += rnd(-0.5, 0.5) * quake; cam.position.y += rnd(-0.5, 0.5) * quake; cam.rotation.z += rnd(-0.5, 0.5) * quake * 0.04; } quake = 0; }
    function fov(f) { if (baseFov == null) baseFov = cam.fov; cam.fov = f == null ? baseFov : f; cam.updateProjectionMatrix(); if (f == null) baseFov = null; }
    function clear() { parts.forEach(function (p) { p.scene.remove(p.s); p.s.material.dispose(); }); parts = []; quake = 0; }
    return { flash: flash, puff: puff, tick: tick, clear: clear, fov: fov, applyShake: applyShake, shake: function (a) { quake = Math.max(quake, a); } };
  })();
  window.FX = FX;
  var tick0 = CINE.tick, play0 = CINE.play;
  CINE.tick = function (dt) { tick0(dt); if (CINE.state.active) { FX.tick(dt); FX.applyShake(); } };
  CINE.play = function (n) {
    FX.clear();
    return play0(n).then(function () {
      FX.clear(); FX.fov(null); if (GAME.isla) { GAME.isla.visible = true; GAME.isla.scale.setScalar(1); }
      ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"].forEach(function (id) { var f = M()[id]; if (f) { f.rotation.z = 0; f.scale.setScalar(id === "snooze" ? 0.9 : id === "glimmer" ? 0.9 : 1); } });
      if (FX._restore) { FX._restore.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); FX._restore = null; }
    });
  };
  function onEnd(fn) { (FX._restore = FX._restore || []).push(fn); }
  function temp(scene, obj) { scene.add(obj); onEnd(function () { if (obj.parent) obj.parent.remove(obj); }); return obj; }
  function orbit(c, r, h, a0, a1, look) { return function (k) { var a = C.lerp(a0, a1, k); cam.position.set(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r); cam.lookAt(look || c); }; }
  function say(scene, text, at, color, w) { K.flashLabel(scene, text, at, color || "#fff4fa", w || 4); }
  function sparkle(scene, at, color, n) { for (var q = 0; q < (n || 1); q++) FX.puff(scene, at.clone().add(V(rnd(-0.6, 0.6), rnd(-0.6, 0.6), rnd(-0.6, 0.6))), { v: V(rnd(-2, 2), rnd(0, 3), rnd(-2, 2)), size: 0.4, grow: 0.1, life: 1.2, color: color || "#fff0a0", op: 0.9, add: true }); }
  // an umbrella Isla can hold over her head
  function umbrella() {
    var g = new T.Group(), cols = ["#ff6ab4", "#ffd84a", "#7ae0a0", "#7ab8ff", "#c88aff", "#ff9a6a"];
    for (var q = 0; q < 6; q++) { var seg = mesh(new T.ConeGeometry(1.1, 0.55, 3, 1, true, q / 6 * Math.PI * 2, Math.PI * 2 / 6), std(cols[q], { r: 0.5 }), 0, 2.5, 0); seg.material.side = T.DoubleSide; g.add(seg); }
    g.add(mesh(new T.CylinderGeometry(0.025, 0.025, 1.6, 6), std("#2a2636"), 0, 1.8, 0));
    g.add(mesh(new T.TorusGeometry(0.1, 0.025, 6, 12, Math.PI), std("#2a2636"), 0.1, 1.0, 0));
    g.position.set(0.25, 0, 0.1); g.userData.umb = true; return g;
  }
  // a plump little cloud for riding on
  function rideCloud(scale) { var g = new T.Group(); var c = S.cloud(scale || 2.2, "#ffffff", 1); g.add(c); return g; }
  function parentsOn(scene, at) {
    var o = O("home"); [o.mom, o.dad].forEach(function (p, q) { var w = p.parent, vis = p.visible; temp(scene, p); p.visible = true; p.position.set(at[q][0], at[q][1], at[q][2]); p.rotation.y = at[q][3] || 0; onEnd(function () { if (w) w.add(p); p.visible = vis; }); });
  }

  // ======================================================================== the rainbow tunnel (built once)
  var TUN = null;
  function tunnel() {
    if (TUN) return TUN;
    var scene = new T.Scene(); scene.background = new T.Color("#2a0a4a"); scene.fog = new T.Fog("#3a0a5a", 30, 120);
    scene.add(new T.HemisphereLight("#ffffff", "#ff9ad8", 1.1)); var dl = new T.DirectionalLight("#ffffff", 0.8); dl.position.set(3, 5, 4); scene.add(dl);
    var rings = [], cols = S.BRIGHT, L = 260;
    for (var q = 0; q < 70; q++) { var r = mesh(new T.TorusGeometry(9 + Math.sin(q) * 1.2, 0.35, 8, 48), new T.MeshBasicMaterial({ color: cols[q % 8], transparent: true, opacity: 0.85 }), 0, 0, -q * (L / 70)); scene.add(r); rings.push(r); }
    var stuff = [];
    for (q = 0; q < 60; q++) {
      var a = rnd(0, 6.28), rr = rnd(3, 7.5), z = -rnd(10, L), o;
      if (q % 3 === 0) { o = new T.Group(); o.add(mesh(new T.TorusGeometry(1.2, 0.55, 14, 28), std("#e8b878", { r: 0.6 }))); var ic = mesh(new T.TorusGeometry(1.2, 0.58, 14, 28, Math.PI * 1.1), std(cols[q % 8], { r: 0.4 })); ic.position.z = 0.08; o.add(ic); }
      else if (q % 3 === 1) { o = mesh(new T.CylinderGeometry(0.28, 0.28, 2.2, 10), std(cols[q % 8], { r: 0.4 })); }
      else { o = mesh(CAST.puffyStar(0.9, 0.4, 0.2, 0.08), std(cols[q % 8], { e: cols[q % 8], ei: 0.5 })); }
      o.position.set(Math.cos(a) * rr, Math.sin(a) * rr, z); o.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); o.userData.spin = V(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2)); scene.add(o); stuff.push(o);
    }
    var sparks = C.field({ n: 400, r: 10, y0: -10, y1: 10, size: 0.18, color: "#fff4ff", op: 0.9, wander: 0.4, pulse: true }); sparks.scale.z = 1; scene.add(sparks);
    var rider = new T.Group(); scene.add(rider);
    TUN = { scene: scene, rings: rings, stuff: stuff, rider: rider, L: L, sparks: sparks,
      env: function () { return { scene: scene, look: { bloom: 0.9, vig: 0.4 }, tick: function (dt) {
        var t = CINE.state.time; rings.forEach(function (r, q) { r.rotation.z = t * 0.3 + q * 0.2; r.scale.setScalar(1 + Math.sin(t * 3 + q * 0.4) * 0.06); });
        stuff.forEach(function (o) { o.rotation.x += o.userData.spin.x * dt; o.rotation.y += o.userData.spin.y * dt; });
        sparks.position.copy(rider.position); if (sparks.userData.tick) sparks.userData.tick(t, dt);
        CHARS.animIsla(GAME.isla, dt); GAME.tickTeam(dt);
      } }; } };
    return TUN;
  }

  // ======================================================================== 1. A Rattle in the Closet (the very start)
  CINE.def("intro", function (h) {
    var H = h.env("home");
    var CL = V(-21.3, U, -1.3);
    return [
      { env: H, dur: 9, cap: 0, music: "home", start: function () { var w = W("home"), o = O("home"); o.setTime("morning"); o.live(false); o.doors.forEach(function (d) { d.rotation.y = 0; }); o.eyes.visible = false; h.put("isla", w.scene, -20.4, U + 0.55, -5.0, Math.PI / 2, "sit"); hideTeam(); },
        cam: orbit(V(-6, 2, -2), 26, 9, 0.9, 0.35, V(-8, 3, -2)) },
      { env: H, dur: 9, cap: 1, start: function () { mode("isla", "sit"); },
        update: function (k, dt) {
          var o = O("home"), s = W("home").scene;
          var rattle = k > 0.25 ? Math.sin(k * 140) * 0.08 * (k < 0.9 ? 1 : 0) : 0;
          o.doors.forEach(function (d, q) { d.rotation.y = (q ? 1 : -1) * Math.abs(rattle) * 2; });
          o.closet.rotation.z = rattle * 0.3;
          if (k > 0.35) once(this, "_r", function () { AUDIO.sfx("rumble"); });
          if (k > 0.7) once(this, "_t", function () { AUDIO.sfx("hit"); FX.flash("#c88aff", 0.9, 0.7); FX.shake(0.25); for (var q = 0; q < 16; q++) FX.puff(s, CL.clone().add(V(0.8, 0.2, rnd(-1, 1))), { v: V(rnd(0.5, 3), rnd(0, 1), rnd(-1.5, 1.5)), size: 0.6, grow: 2, life: 1.6, color: "#c88aff", op: 0.7, add: true }); faceTo(GAME.isla, CL.x, CL.z); say(s, "!!!", GAME.isla.position.clone().add(V(0, 1.8, 0)), "#ffe46a", 1.6); });
        },
        end: function () { var o = O("home"); o.doors.forEach(function (d, q) { d.rotation.y = 0; }); o.closet.rotation.z = 0; },
        cam: h.cm([-16.4, U + 2.6, -2.8], [-17.2, U + 2.2, -2.4], [-21, U + 1.3, -2.6], [-21, U + 1.2, -1.6]) },
      { env: H, dur: 9, cap: 2, start: function () { var s = W("home").scene, o = O("home"); o.eyes.visible = true; var m = h.put("mischa", s, CL.x + 1.4, U, CL.z + 0.2, Math.PI / 2, "cheer"); m.visible = false; O("home").doors.forEach(function (d) { d.rotation.y = 0; }); },
        update: function (k) {
          var s = W("home").scene, o = O("home"), m = M().mischa;
          o.eyes.scale.y = (k * 9 % 1.4) < 0.1 ? 0.1 : 1;
          if (k > 0.35) once(this, "_m", function () { AUDIO.sfx("squeak"); say(s, "...need a toaster. And a hula hoop. And a SPOON.", CL.clone().add(V(1.4, 2.4, 0)), "#e8d8ff", 5.4); });
          if (k > 0.6) once(this, "_p", function () { o.doors.forEach(function (d, q) { d.rotation.y = (q ? 1 : -1) * 0.6; }); m.visible = true; o.eyes.visible = false; AUDIO.sfx("boing"); C.burst(s, CL.clone().add(V(0.8, 0.8, 0)), { color: "#c88aff", n: 40, speed: 3 }); });
        },
        end: function () { var o = O("home"); o.doors.forEach(function (d) { d.rotation.y = 0; }); },
        cam: h.cm([-15.4, U + 1.9, 0.6], [-16.6, U + 1.5, 0.0], [-21.3, U + 1.3, -1.3], [-20.8, U + 0.9, -1.2]) },
    ];
  });
  function hideTeam() { ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"].forEach(function (id) { var f = M()[id]; if (f && f.parent) f.parent.remove(f); }); }

  // ======================================================================== 2. Through the Portal (end of chapter 1)
  CINE.def("portal", function (h) {
    var H = h.env("home"), TN = function () { return tunnel().env(); }, MD = h.env("meadow");
    var PC = null, books = [];
    function machinePC() { return O("home").PC.clone(); }
    return [
      // the switch: toaster pops, hair dryer roars, the hoop begins to spin
      { env: H, dur: 8, cap: 0, music: "mischief", start: function () {
          var w = W("home"), s = w.scene, o = O("home"); o.setTime("day"); PC = machinePC(); hideTeam(); o.portal(0); o.disc.material.opacity = 0; o.halo.material.opacity = 0;
          h.put("isla", s, PC.x + 3.4, 0, PC.z + 2.0, -2.0, "idle"); h.put("mischa", s, PC.x - 1.8, 0, PC.z + 1.2, 0.6, "scheme");
          // books on the bookshelf, ready to float
          books = []; for (var q = 0; q < 10; q++) { var b = temp(s, mesh(new T.BoxGeometry(0.5, 0.7, 0.14), std(S.BRIGHT[q % 8], { r: 0.7 }), PC.x - 4 + q * 0.3, 0.9 + (q % 3) * 0.2, PC.z + 1.5)); b.userData.p0 = b.position.clone(); books.push(b); }
          onEnd(function () { var o2 = O("home"); o2.portal(0); o2.disc.material.opacity = 0; o2.halo.material.opacity = 0; o2.hoop.rotation.z = 0; });
        },
        update: function (k, dt) {
          var s = W("home").scene, o = O("home");
          if (k > 0.15) once(this, "_s", function () { mode("mischa", "cast"); AUDIO.sfx("tick"); say(s, "CLICK.", PC.clone().add(V(-1.8, 2.2, 1.2)), "#ffe46a", 2.4); });
          if (k > 0.3) once(this, "_t", function () { AUDIO.sfx("pop"); say(s, "POP!", PC.clone().add(V(0.8, 2.6, 0.4)), "#ffb070", 2.4); });
          if (k > 0.45) once(this, "_h", function () { AUDIO.sfx("whoosh"); say(s, "VRRRRRRR!", PC.clone().add(V(-0.8, 3.2, 0.4)), "#a8e0ff", 3.4); });
          if (k > 0.55) { o.hoop.rotation.z += dt * (2 + (k - 0.55) * 30); FX.shake(0.03); }
        },
        cam: h.cm([PC0(0) + 5, 2.4, PC0(2) + 7], [PC0(0) + 3.6, 2.0, PC0(2) + 5.6], [PC0(0), 1.6, PC0(2)], [PC0(0), 1.9, PC0(2)]) },
      // faster and faster, until it's a swirling doorway of light
      { env: H, dur: 7, cap: 1, start: function () { O("home").portal(0.01); AUDIO.sfx("portal"); mode("isla", "cheer"); },
        update: function (k, dt) { var s = W("home").scene, o = O("home"); o.hoop.rotation.z += dt * 18; if (Math.random() < 0.6) sparkle(s, PC.clone().add(V(rnd(-1.3, 1.3), rnd(-1.3, 1.3), 0.3)), S.BRIGHT[Math.floor(rnd(0, 8))], 1); FX.shake(0.04 + k * 0.05); },
        cam: function (k) { cam.position.set(PC.x + Math.sin(-0.4 + k * 0.8) * 6, 2.2, PC.z + Math.cos(-0.4 + k * 0.8) * 6); cam.lookAt(PC.x, PC.y, PC.z); } },
      // books float off the shelves; everything flaps; Isla's hair stands up
      { env: H, dur: 7, cap: 2, start: function () { AUDIO.sfx("rumble"); },
        update: function (k, dt) {
          var o = O("home"); o.hoop.rotation.z += dt * 22;
          books.forEach(function (b, q) { var u = Math.max(0, k * 1.4 - q * 0.04); b.position.copy(b.userData.p0).lerp(PC, Math.min(0.85, u * 0.7)); b.position.y += Math.sin(u * 3 + q) * 0.6 + u * 1.2; b.rotation.x += dt * (2 + q * 0.3); b.rotation.y += dt * 3; });
          var I = GAME.isla; I.rotation.z = Math.sin(k * 40) * 0.05; I.position.x = C.lerp(PC.x + 3.4, PC.x + 2.8, k); FX.shake(0.08);
          var m = M().mischa; m.userData.mode = "scared"; m.position.x = C.lerp(PC.x - 1.8, PC.x - 1.3, k);
        },
        cam: h.cm([PC0(0) - 0.4, 2.0, PC0(2) + 8.2], [PC0(0) + 0.4, 1.7, PC0(2) + 6.8], [PC0(0) + 0.4, 1.7, PC0(2)], [PC0(0) + 0.6, 1.8, PC0(2)]) },
      // "One! Two!" and then they're pulled in
      { env: H, dur: 6, cap: 3, start: function () { var s = W("home").scene; say(s, "ONE!", PC.clone().add(V(-1.4, 2.8, 1)), "#ffe46a", 2.6); },
        update: function (k, dt) {
          var s = W("home").scene, o = O("home"), I = GAME.isla, m = M().mischa; o.hoop.rotation.z += dt * 26;
          if (k > 0.3) once(this, "_2", function () { say(s, "TWO!", PC.clone().add(V(-1.4, 2.8, 1)), "#ffe46a", 2.6); });
          if (k > 0.55) { var u = (k - 0.55) / 0.45; I.userData.mode = "fly"; m.userData.mode = "scared"; I.position.lerpVectors(V(PC.x + 2.8, 0, PC.z + 2.0), V(PC.x, PC.y - 0.8, PC.z), C.easeIn ? C.easeIn(u) : u * u); m.position.lerpVectors(V(PC.x - 1.3, 0, PC.z + 1.2), V(PC.x, PC.y, PC.z), u * u); I.rotation.z = u * 6; m.rotation.z = -u * 8; I.scale.setScalar(1 - u * 0.8); m.scale.setScalar(1 - u * 0.8); FX.fov(55 - u * 25); }
          if (k > 0.97) once(this, "_f", function () { FX.flash("#ffffff", 1.2, 1); AUDIO.sfx("whoosh"); });
        },
        end: function () { FX.fov(null); },
        cam: h.cm([PC0(0) + 3.2, 1.8, PC0(2) + 7], [PC0(0) + 0.6, 1.9, PC0(2) + 3.2], [PC0(0), 1.7, PC0(2)], [PC0(0), 1.95, PC0(2)]), cut: true },
      // the rainbow tunnel: giant donuts, sprinkles the size of canoes
      { env: TN, dur: 9, cap: 4, music: "action", start: function () { var tn = tunnel(), I = GAME.isla, m = M().mischa; tn.rider.position.set(0, 0, 0); tn.rider.add(I); tn.rider.add(m);
          I.position.set(-0.7, 0, 0); I.rotation.set(-1.2, Math.PI, 0); I.scale.setScalar(1); I.userData.mode = "fly"; m.position.set(0.8, 0.3, 0.2); m.rotation.set(-1.2, Math.PI, 0); m.scale.setScalar(1); m.userData.mode = "scared"; FX.fov(78);
          onEnd(function () { FX.fov(null); }); },
        update: function (k, dt) { var tn = tunnel(); tn.rider.position.z = -k * tn.L * 0.45; tn.rider.position.x = Math.sin(k * 9) * 1.4; tn.rider.position.y = Math.cos(k * 7) * 1.0; tn.rider.rotation.z = Math.sin(k * 5) * 0.4; },
        cam: function (k) { var p = tunnel().rider.position; cam.position.set(p.x * 0.6, p.y * 0.6 + 1.2, p.z + 5.5); cam.lookAt(p.x, p.y, p.z - 6); } },
      // candy-colored stars whirl past; Mischa screams the whole way
      { env: TN, dur: 8, cap: 5, start: function () { var tn = tunnel(); say(tn.scene, "AAAAAAAAAAAAAAAAAAH", tn.rider.position.clone().add(V(1, 1.6, -1)), "#ffd0f0", 6); AUDIO.sfx("squeak"); },
        update: function (k, dt) { var tn = tunnel(), z0 = -tn.L * 0.45; tn.rider.position.z = z0 - k * tn.L * 0.4; tn.rider.rotation.z += dt * 1.2; tn.rider.position.x = Math.sin(k * 6) * 1.6;
          if (k > 0.45) once(this, "_a", function () { say(tn.scene, "...AAAAAAAAAAAAAAAH", tn.rider.position.clone().add(V(0, 1.6, -3)), "#ffd0f0", 6); });
          if (k > 0.8) once(this, "_b", function () { say(tn.scene, "(breath) AAAAAAAAH", tn.rider.position.clone().add(V(-1, 1.6, -3)), "#ffd0f0", 5); }); },
        cam: function (k) { var p = tunnel().rider.position, a = k * 3; cam.position.set(p.x + Math.sin(a) * 4, p.y + Math.cos(a) * 3, p.z - 4); cam.lookAt(p.x, p.y, p.z); } },
      // out into a pink sky, high above a new world
      { env: MD, dur: 7, cap: 6, music: "hopeful", start: function () { var s = W("meadow").scene, I = GAME.isla, m = M().mischa; FX.flash("#ffffff", 1.4, 1);
          h.put("isla", s, 0, 60, 0, 0, "fly"); h.put("mischa", s, 1.2, 60.6, 0.3, 0, "scared"); I.rotation.set(0.6, 0, 0); m.rotation.set(0, 0, 0.6); },
        update: function (k, dt) { var I = GAME.isla, m = M().mischa; I.position.y = 60 - k * 12; m.position.y = 60.6 - k * 12; I.rotation.x += dt * 2; m.rotation.z += dt * 3; },
        cam: function (k) { var I = GAME.isla.position; cam.position.set(I.x + 6, I.y + 2.5, I.z + 9); cam.lookAt(I.x, I.y - 4 - k * 10, I.z - 12); } },
      // Isla opens her umbrella. Mischa grabs on.
      { env: MD, dur: 10, cap: 7, start: function () { var I = GAME.isla, m = M().mischa, u = umbrella(); I.add(u); onEnd(function () { if (u.parent) u.parent.remove(u); }); I.rotation.set(0, 0.4, 0); I.userData.mode = "cheer"; m.rotation.set(0, 0, 0); m.userData.mode = "scared"; AUDIO.sfx("pop");
          this._u = u; },
        update: function (k, dt) { var I = GAME.isla, m = M().mischa, y = C.lerp(48, W("meadow").heightAt(0, 24) + 0.05, C.easeOut(k)); I.position.set(Math.sin(k * 5) * 2.4, y, 24 - (1 - k) * 4); if (k < 0.98) { m.position.copy(I.position).add(V(0.25, 2.1, 0.1)); m.rotation.y = I.rotation.y; } I.rotation.y = 0.4 + Math.sin(k * 5) * 0.5;
          if (k > 0.98) once(this, "_l", function () { I.userData.mode = "idle"; m.position.copy(I.position).add(V(1.1, 0, 0.3)); m.userData.mode = "happy"; AUDIO.sfx("boing"); }); },
        cam: function (k) { var I = GAME.isla.position; cam.position.set(I.x + 3.6 - k * 0.8, I.y + 1.4 + k * 0.6, I.z + 5.2 - k); cam.lookAt(I.x, I.y + 1.3 - k * 0.6, I.z - 1); } },
      // Sprinkleton, and the gray creeping in at the edges
      { env: MD, dur: 9, cap: 8, start: function () { var I = GAME.isla, m = M().mischa; I.userData.mode = "idle"; I.rotation.set(0, Math.PI, 0); m.rotation.set(0, Math.PI, 0); m.position.copy(I.position).add(V(1.1, 0, 0.3)); m.userData.mode = "point"; I.children.forEach(function (c) { if (c.userData.umb) c.visible = false; }); },
        cam: function (k) { cam.position.set(-4 + k * 6, 5 + k * 3, 30 + k * 4); cam.lookAt(2, 2, -40 - k * 80); } },
    ];
  });
  function PC0(i) { var p = KIT.get("home").objs.PC; return [p.x, p.y, p.z][i]; }

  // ======================================================================== 3. The Scribblers (end of chapter 2: across to the gray town)
  CINE.def("scribbles", function (h) {
    var TW = h.env("town");
    return [
      { env: TW, dur: 9, cap: 0, music: "spooky", start: function () { var w = W("town"), o = O("town"); if (w.sets && w.sets.town) { w.sets.town.setStage(0); } o.gray(1); o.setTime("gray"); h.actors(w.scene, 0, 0, 25, Math.PI, "idle", ["mischa"]); },
        cam: h.cm([6, 2.6, 34], [3, 3.6, 31], [0, 2, 0], [0, 3, -4]) },
      { env: TW, dur: 10, cap: 1, start: function () { var o = O("town"); o.grumps.forEach(function (g, q) { g.visible = true; g.userData.mode = "walk"; g.userData.cine = g.position.clone(); }); onEnd(function () { O("town").grumps.forEach(function (g) { if (g.userData.cine) g.position.copy(g.userData.cine); g.userData.mode = "idle"; }); }); },
        update: function (k, dt) { var o = O("town"), s = W("town").scene; o.grumps.forEach(function (g, q) { g.position.z = g.userData.cine.z + Math.sin(k * 3 + q) * 1.2; g.position.x = g.userData.cine.x + k * 2 * (q % 2 ? 1 : -1); CAST.animate(g, dt); });
          if (k > 0.3) once(this, "_h", function () { say(s, "HMPH.", o.grumps[0].position.clone().add(V(0, 2, 0)), "#d8d4e8", 2.4); AUDIO.sfx("scribble"); });
          if (k > 0.6) once(this, "_g", function () { say(s, "GRUMBLE.", o.grumps[3].position.clone().add(V(0, 2, 0)), "#d8d4e8", 3); AUDIO.sfx("scribble"); }); },
        cam: function (k) { var g = O("town").grumps[2].position; cam.position.set(g.x - 4 + k * 8, 1.6, g.z + 5); cam.lookAt(g.x, 0.7, g.z); } },
      { env: TW, dur: 9, cap: 2, start: function () { mode("mischa", "scared"); mode("isla", "idle"); },
        cam: function (k) { var I = GAME.isla.position; cam.position.set(I.x + 2.6, 1.8, I.z - 3 + k * 0.6); cam.lookAt(I.x - 0.4, 1.0, I.z); } },
      { env: TW, dur: 7, cap: 3, start: function () { var o = O("town"), g = o.grumps[0], s = W("town").scene; this._g = g; g.position.set(0, 0, 21.5); g.rotation.y = 0; g.userData.mode = "idle"; },
        update: function (k) { var s = W("town").scene, g = this._g; if (k > 0.45) once(this, "_p", function () { AUDIO.sfx("splat"); say(s, "PBBBBBT!", g.position.clone().add(V(0, 1.6, 0.4)), "#ff9ad8", 3); g.userData.mode = "cheer"; mode("mischa", "grump"); }); },
        cam: h.cm([2.2, 1.2, 25.5], [1.4, 1.0, 24.6], [0, 0.7, 21.5], [0, 0.7, 21.5]) },
    ];
  });

  // ======================================================================== 4. Up to the Clouds (end of chapter 3)
  CINE.def("skyward", function (h) {
    var TW = h.env("town"), SK = h.env("sky"), cl = null;
    return [
      { env: TW, dur: 8, cap: 0, music: "hopeful", start: function () { var w = W("town"), s = w.scene, o = O("town"); if (w.sets && w.sets.town) w.sets.town.setStage(3); o.gray(0); o.setTime("day"); h.actors(s, 0, 0, 8, 0, "idle", ["mischa", "biscuit"]); mode("biscuit", "cheer");
          cl = temp(s, rideCloud(1.4)); cl.position.set(0, 30, 4); AUDIO.sfx("whoosh"); },
        update: function (k) { cl.position.y = C.lerp(30, 0.6, C.easeOut(k)); if (k > 0.2) once(this, "_w", function () { AUDIO.sfx("honk"); say(W("town").scene, "FWEEEET!", M().biscuit.position.clone().add(V(0, 2, 0)), "#fff4c8", 3); }); },
        cam: h.cm([-5, 1.8, 15], [-4.4, 2.6, 14], [0, 6, 4], [0, 1.4, 5]) },
      { env: TW, dur: 8, cap: 1, start: function () { var I = GAME.isla, s = W("town").scene; [I, M().mischa, M().biscuit].forEach(function (f, q) { cl.add(f); f.position.set(-1 + q, 0.95, 0.3); f.rotation.set(0, Math.PI * 0.1, 0); }); onEnd(function () { [GAME.isla, M().mischa, M().biscuit].forEach(function (f) { if (f.parent === cl) cl.remove(f); }); }); mode("isla", "cheer"); mode("mischa", "happy"); },
        update: function (k) { var b = k < 0.3 ? Math.abs(Math.sin(k * 20)) * 0.6 * (1 - k / 0.3) : 0; cl.position.y = 0.6 + b + Math.max(0, k - 0.3) * 30; },
        cam: function (k) { cam.position.set(-5 + k * 2, cl.position.y + 3.2, 13); cam.lookAt(0, cl.position.y + 0.8, 4); } },
      { env: TW, dur: 8, cap: 2, update: function (k) { cl.position.y = 22 + k * 20; },
        cam: function (k) { cam.position.set(Math.sin(k * 1.2) * 10, cl.position.y + 8, 4 + Math.cos(k * 1.2) * 10); cam.lookAt(0, 0, 0); } },
      { env: SK, dur: 9, cap: 3, music: "home", start: function () { var w = W("sky"), s = w.scene, o = O("sky"); h.actors(s, 0, 0.5, 14, Math.PI, "cheer", ["mischa", "biscuit"]); o.racer.visible = true; this._r0 = o.racer.position.clone(); var r0 = this._r0; onEnd(function () { o.racer.position.copy(r0); }); },
        update: function (k, dt) { var o = O("sky"), a = k * 6.28; o.racer.position.set(Math.sin(a) * 14, 3 + Math.sin(a * 2), Math.cos(a) * 14 - 6); o.racer.rotation.y = a + Math.PI / 2; },
        cam: function (k) { cam.position.set(8 - k * 16, 6, 24); cam.lookAt(0, 2, -4); } },
    ];
  });

  // ======================================================================== 5. Game Day (end of chapter 4)
  CINE.def("cupday", function (h) {
    var PK = h.env("park");
    return [
      { env: PK, dur: 9, cap: 0, music: "party", start: function () { var s = W("park").scene; h.actors(s, 0, 0, 12, Math.PI, "cheer", ["mischa", "biscuit", "puff"]); var cl = temp(s, rideCloud(2.2)); this._c = cl; AUDIO.sfx("crowd"); },
        update: function (k) { var cl = this._c; cl.position.set(C.lerp(-40, 0, k), C.lerp(26, 8, k), C.lerp(-10, 6, k)); },
        cam: function (k) { cam.position.set(-20 + k * 14, 18 - k * 6, 28); cam.lookAt(0, 2, -6); } },
      { env: PK, dur: 9, cap: 1, start: function () { var o = O("park"); AUDIO.sfx("crowd"); (o.bigs || []).forEach(function (b) { b.visible = true; b.userData.mode = "idle"; }); },
        update: function (k, dt) { var o = O("park"), s = W("park").scene; (o.bigs || []).forEach(function (b) { CAST.animate(b, dt); }); if (k > 0.5) once(this, "_h", function () { if (o.bigs && o.bigs[0]) say(s, "HMPH!", o.bigs[0].position.clone().add(V(0, 4, 0)), "#d8d4e8", 3); }); },
        cam: function (k) { var b = (O("park").bigs || [])[0], p = b ? b.position : V(-25, 0, 0); cam.position.set(p.x + 8 - k * 4, 4, p.z + 12); cam.lookAt(p.x - 2, 1.6, p.z); } },
      { env: PK, dur: 8, cap: 2, start: function () { var s = W("park").scene; var b = new T.Group(); b.add(mesh(C.sphere(0.28, 16, 12), std("#5ab8ff", { r: 0.6 }))); b.add(mesh(C.sphere(0.19, 14, 10), std("#5ab8ff", { r: 0.6 }), 0, 0.26, 0.14)); var bk = mesh(new T.ConeGeometry(0.06, 0.18, 8), std("#ffb84a"), 0, 0.24, 0.34); bk.rotation.x = Math.PI / 2; b.add(bk);
          [-1, 1].forEach(function (q) { b.add(mesh(C.sphere(0.04, 8, 6), std("#1a1a2a"), q * 0.08, 0.32, 0.28)); var w = mesh(C.sphere(0.16, 10, 8), std("#3a8ae8"), q * 0.26, 0.02, 0); w.scale.set(0.4, 0.8, 1.1); b.add(w); });
          b.position.set(4, 6, 4); b.rotation.y = 0.6; this._bird = temp(s, b); },
        update: function (k, dt) { var s = W("park").scene, b = this._bird;
          if (k > 0.2) once(this, "_w", function () { AUDIO.sfx("honk"); FX.shake(0.3); say(s, "TWEEEEEEEET!", V(0, 4, 8), "#fff4c8", 5); });
          if (k > 0.25) { b.position.y = Math.max(0.3, 6 - (k - 0.25) * 30); b.rotation.z = b.position.y > 0.31 ? (k - 0.25) * 20 : 0.4; }
          if (k > 0.6) once(this, "_b", function () { AUDIO.sfx("squeak"); say(s, "(annoyed bird noises)", b.position.clone().add(V(0, 1.2, 0)), "#a8e0ff", 4); }); },
        cam: h.cm([6.6, 1.5, 7.6], [6.0, 1.2, 6.8], [4, 2.6, 4], [4, 0.6, 4]) },
    ];
  });

  // ======================================================================== 6. Up Slumber Hill (end of chapter 5)
  var SUNSET = { top: "#3a3a8a", mid: "#ff9a7a", bot: "#ffd0a0", stars: 0.2, hemi: 0.5, sunI: 0.75, sunC: "#ffa870", fog: "#e8a8b8", sunSize: 1.8, lamps: 0 };
  CINE.def("sunset", function (h) {
    var SL = h.env("slumber");
    return [
      { env: SL, dur: 9, cap: 0, music: "goodbye", start: function () { var w = W("slumber"); w.sets.day.setStage(0); K.retime(w, SUNSET); h.actors(w.scene, 0, w.heightAt(0, 18), 18, Math.PI, "walk", ["mischa", "biscuit", "puff"]); onEnd(function () { O("slumber").setTime("day"); }); },
        update: function (k) { var w = W("slumber"), I = GAME.isla; I.position.z = 18 - k * 8; I.position.y = w.heightAt(0, I.position.z); GAME.placeTeam(w.scene, I.position, Math.PI, w.heightAt); },
        cam: function (k) { cam.position.set(9 - k * 4, 6, 26 - k * 6); cam.lookAt(0, 2, 2 - k * 6); } },
      { env: SL, dur: 8, cap: 1, start: function () { var s = W("slumber").scene; ["mischa", "biscuit", "puff"].forEach(function (id) { mode(id, "idle"); }); mode("isla", "idle"); },
        update: function (k) { var s = W("slumber").scene, I = GAME.isla; if (k > 0.3) once(this, "_y", function () { say(s, "*yaaaawn*", M().puff.position.clone().add(V(0, 1.6, 0)), "#e8dcff", 3); }); if (k > 0.65) once(this, "_z", function () { say(s, "I'm not sleepy. YOU'RE sleepy.", M().mischa.position.clone().add(V(0, 1.8, 0)), "#e8dcff", 4.5); }); },
        cam: function (k) { var I = GAME.isla.position; cam.position.set(I.x + 4 - k, I.y + 1.8, I.z + 4.5); cam.lookAt(I.x, I.y + 0.9, I.z); } },
      { env: SL, dur: 9, cap: 2, start: function () { AUDIO.sfx("snore"); },
        update: function (k) { if (k > 0.5) once(this, "_s", function () { AUDIO.sfx("snore"); }); },
        cam: function (k) { var b = O("slumber").bed.position; cam.position.set(b.x + 6 - k * 3, b.y + 3 - k, b.z + 6 - k * 2); cam.lookAt(b.x, b.y + 1, b.z); } },
    ];
  });

  // ======================================================================== 7. Nightfall (end of chapter 6)
  var DUSK = { top: "#1a1a5a", mid: "#8a6aa8", bot: "#e8a8a8", stars: 0.8, hemi: 0.42, sunI: 0.5, sunC: "#c8a8ff", fog: "#6a5a8a", sunSize: 0.6, lamps: 0.6 };
  CINE.def("nightfall", function (h) {
    var SL = h.env("slumber");
    return [
      { env: SL, dur: 9, cap: 0, music: "goodbye", start: function () { var w = W("slumber"), o = O("slumber"); w.sets.day.setStage(2); K.retime(w, DUSK); o.setFill(1); o.balloon.visible = true; o.balloon.position.copy(o.FIELD).add(V(0, 12, 0)); hideTeam(); GAME.isla.visible = false;
          onEnd(function () { o.balloon.position.copy(o.LAND); }); },
        update: function (k) { var o = O("slumber"); o.balloon.position.lerpVectors(o.FIELD.clone().add(V(0, 12, 0)), o.LAND.clone().add(V(0, 8, 0)), k * 0.7); },
        cam: function (k) { var p = O("slumber").balloon.position; cam.position.set(p.x + 14, p.y + 2, p.z + 12); cam.lookAt(p.x, p.y + 3, p.z); } },
      { env: SL, dur: 9, cap: 1, start: function () { var w = W("slumber"); w.sets.stars.setStage(0); var o = O("slumber"); o.balloon.visible = true; o.SKY.visible = true; },
        update: function (k) { var o = O("slumber"); o.balloon.position.lerpVectors(o.LAND.clone().add(V(0, 8, 0)), o.LAND.clone().add(V(0, 4, 0)), k); },
        cam: function (k) { var o = O("slumber").SKY.position; cam.position.set(4, 8 + k * 4, -30); cam.lookAt(o.x, o.y - 4 + k * 4, o.z); } },
      { env: SL, dur: 8, cap: 2, update: function (k) { var o = O("slumber"); o.balloon.position.lerpVectors(o.LAND.clone().add(V(0, 4, 0)), o.LAND, C.easeOut(k)); },
        cam: function (k) { var b = O("slumber").obs.position; cam.position.set(b.x + 18 - k * 4, b.y + 6, b.z + 16 - k * 3); cam.lookAt(b.x + 4, b.y + 3, b.z + 3); } },
      { env: SL, dur: 9, cap: 3, start: function () { var w = W("slumber"), s = w.scene, L = O("slumber").LAND; h.actors(s, L.x - 3, w.heightAt(L.x - 3, L.z + 3), L.z + 3, Math.PI, "idle", ["mischa", "biscuit", "puff", "snooze"]);
          var t1 = h.put("twinkle", s, L.x - 6, 14, L.z - 2, 0, "cheer"), t2 = h.put("glimmer", s, L.x - 1, 15, L.z - 2, 0, "cheer"); },
        update: function (k, dt) { var L = O("slumber").LAND, s = W("slumber").scene, t1 = M().twinkle, t2 = M().glimmer, y = W("slumber").heightAt(L.x - 4.5, L.z + 1) + C.lerp(12, 1.6, C.easeOut(k));
          t1.position.set(L.x - 4.5 + Math.sin(k * 14) * 1.5, y, L.z + 1 + Math.cos(k * 14) * 1.5); t2.position.set(L.x - 4.5 - Math.sin(k * 14) * 1.5, y + 0.4, L.z + 1 - Math.cos(k * 14) * 1.5);
          sparkle(s, t1.position, "#ffe46a", 1); sparkle(s, t2.position, "#ffb8e8", 1);
          if (k > 0.5) once(this, "_g", function () { AUDIO.sfx("giggle"); say(s, "Hee hee!", t1.position.clone().add(V(0, 1.4, 0)), "#ffe46a", 2.6); }); },
        cam: function (k) { var L = O("slumber").LAND, hw = W("slumber").heightAt; cam.position.set(L.x + 1.5, hw(L.x + 1.5, L.z + 9) + 2.2, L.z + 9); cam.lookAt(L.x - 4.5, hw(L.x - 4.5, L.z + 1) + 1.6 + (1 - k) * 5, L.z + 1); } },
    ];
  });

  // ======================================================================== 8. Grudge Castle (end of chapter 7)
  CINE.def("castle", function (h) {
    var CS = h.env("castle"), cl = null;
    return [
      { env: CS, dur: 9, cap: 0, music: "spooky", start: function () { var w = W("castle"); w.setStage(0); var s = w.scene; hideTeam(); cl = temp(s, rideCloud(1.5)); cl.position.set(-30, 18, 50);
          [GAME.isla, M().mischa, M().biscuit, M().puff].forEach(function (f, q) { s.add(f); cl.add(f); f.visible = true; f.position.set(-1.2 + q * 0.8, 1.0, 0.3); f.rotation.set(0, Math.PI, 0); f.userData.mode = "idle"; });
          onEnd(function () { [GAME.isla, M().mischa, M().biscuit, M().puff].forEach(function (f) { if (f.parent === cl) cl.remove(f); }); }); },
        update: function (k) { cl.position.set(C.lerp(-30, 0, k), C.lerp(18, 12, k), C.lerp(50, 30, k)); cl.rotation.y = C.lerp(-0.6, 0, k); },
        cam: function (k) { var p = cl.position; cam.position.set(p.x + 5, p.y + 3, p.z + 9); cam.lookAt(p.x, p.y, p.z - 10); } },
      { env: CS, dur: 9, cap: 1, start: function () { AUDIO.sfx("rain"); },
        update: function (k) { cl.position.set(0, C.lerp(12, 6, k), C.lerp(30, 20, k)); },
        cam: function (k) { cam.position.set(14 - k * 8, 4, 18 - k * 4); cam.lookAt(-6, 2, 0); } },
      { env: CS, dur: 9, cap: 2, update: function (k) { cl.position.set(0, C.lerp(6, 1.2, C.easeOut(k)), 20); },
        cam: function (k) { cam.position.set(0, 3 + k * 2, 24 - k * 4); cam.lookAt(0, 6 + k * 3, -20); } },
      { env: CS, dur: 9, cap: 3, start: function () { var o = O("castle"), g = o.grudge; g.visible = true; o.calmGrudge(0); g.scale.setScalar(0.5); this._p = g.position.clone(); var p0 = this._p; g.position.set(o.KEEP.x, 17.5, o.KEEP.z); g.scale.setScalar(1.15); onEnd(function () { g.position.copy(p0); g.scale.setScalar(1); W("castle").setStage(0); }); },
        update: function (k) { var g = O("castle").grudge; g.userData.parts.eyes.forEach(function (e) { e.e.scale.y = k > 0.7 ? 0.7 : 0.05; }); if (k > 0.7) once(this, "_b", function () { AUDIO.sfx("thunder"); FX.flash("#ff5ad0", 0.6, 0.35); }); },
        end: function () { O("castle").grudge.userData.parts.eyes.forEach(function (e) { e.e.scale.y = 0.7; }); },
        cam: function (k) { var c = O("castle").KEEP; cam.position.set(c.x + 7, 3 + k * 2, c.z + 62 - k * 12); cam.lookAt(c.x, 17 + k * 2, c.z); } },
    ];
  });

  // ======================================================================== 9. The Grand Grudge (before the last castle challenge)
  CINE.def("grudge", function (h) {
    var CS = h.env("castle");
    return [
      { env: CS, dur: 8, cap: 0, music: "guards", start: function () { var w = W("castle"), o = O("castle"); w.setStage(3); var g = o.grudge; g.visible = true; o.calmGrudge(0); g.scale.setScalar(0.1); g.position.set(o.KEEP.x, 10, o.KEEP.z); h.actors(w.scene, 0, 0, -25.5, Math.PI, "idle", ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"]); AUDIO.sfx("rumble"); },
        update: function (k) { var o = O("castle"); FX.shake(0.15); o.keep.position.x = Math.sin(k * 80) * 0.08; },
        end: function () { O("castle").keep.position.x = 0; },
        cam: function (k) { var c = O("castle").KEEP; cam.position.set(6, 2, -16); cam.lookAt(c.x, 8 + k * 6, c.z); } },
      { env: CS, dur: 9, cap: 1, update: function (k) { var o = O("castle"), g = o.grudge; g.scale.setScalar(C.lerp(0.1, 1, C.easeOut(k))); g.position.lerpVectors(V(o.KEEP.x, 10, o.KEEP.z), V(o.KEEP.x, 2.6, o.KEEP.z + 9.5), C.ease(k)); if (k > 0.6) once(this, "_r", function () { AUDIO.sfx("roar"); FX.flash("#ff5ad0", 0.6, 0.3); }); },
        cam: function (k) { cam.position.set(2.4, 3 + k * 1.4, -14 - k * 2); cam.lookAt(0, 9 + k * 0.5, -31); } },
      { env: CS, dur: 8, cap: 2, start: function () { ["mischa", "biscuit", "puff", "snooze"].forEach(function (id) { mode(id, "scared"); }); mode("isla", "idle"); },
        update: function (k) { FX.fov(55 + k * 14); },
        end: function () { FX.fov(null); },
        cam: function (k) { var I = GAME.isla.position; cam.position.set(I.x + 1.2 - k * 0.6, 1.0, I.z + 3.6 - k * 1.2); cam.lookAt(0, 8, -31); } },
    ];
  });

  // ======================================================================== 10. The Color Comes Back (end of chapter 8)
  CINE.def("calm", function (h) {
    var CS = h.env("castle"), TW = h.env("town");
    return [
      { env: CS, dur: 9, cap: 0, music: "goodbye", start: function () { var w = W("castle"), o = O("castle"); w.setStage(3); o.calmGrudge(1); var g = o.grudge; g.visible = true; h.actors(w.scene, 0, 0, -25.5, Math.PI, "idle", ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"]);
          var m = M().mischa; m.position.set(0.9, 0, -26.6); m.rotation.y = Math.PI; m.userData.mode = "sad";
          var pg = temp(w.scene, mesh(new T.PlaneGeometry(0.5, 0.62), dside("#fffaf0"), 0.9, 8, -27)); this._pg = pg; },
        update: function (k, dt) { var o = O("castle"), g = o.grudge, pg = this._pg; g.scale.setScalar(Math.max(0.01, 0.45 * (1 - k * 1.4))); if (k > 0.7) g.visible = false;
          for (var q = 0; q < 2; q++) if (Math.random() < 0.5 && g.visible) FX.puff(W("castle").scene, g.position.clone().add(V(rnd(-2, 2), rnd(3, 6), rnd(-1, 1))), { v: V(rnd(-2, 2), rnd(-1, 1), rnd(-2, 2)), size: 0.5, grow: 0.2, life: 2, color: "#fff4fa", op: 0.9, add: true });
          pg.position.set(0.9 + Math.sin(k * 12) * 0.6, C.lerp(8, 1.2, k), -26.9); pg.rotation.set(Math.sin(k * 9) * 0.8, k * 4, 0);
          if (k > 0.96) once(this, "_c", function () { M().mischa.userData.mode = "idle"; AUDIO.sfx("chord"); }); },
        cam: function (k) { cam.position.set(2.4, 1.8, -21.5); cam.lookAt(0.9, C.lerp(6, 1.2, k), -26.8); } },
      { env: CS, dur: 10, cap: 1, start: function () { AUDIO.sfx("swell"); FX.flash("#ffffff", 1.4, 0.9); },
        update: function (k) { var o = O("castle"); o.bloom(C.ease(k)); if (k > 0.5) once(this, "_s", function () { o.setColor(1); o.bloom(C.ease(k)); }); },
        end: function () { O("castle").bloom(1); },
        cam: function (k) { cam.position.set(Math.sin(k * 1.4 - 0.7) * 30, 10 + k * 4, -30 + Math.cos(k * 1.4 - 0.7) * 30); cam.lookAt(0, 4, -30); } },
      { env: CS, dur: 9, cap: 2, start: function () { var o = O("castle"); o.swarm.forEach(function (sc, q) { sc.visible = true; sc.userData.gone = false; sc.scale.setScalar(1); sc.position.copy(sc.userData.home); CAST.cheerScribbler(sc, 1); }); onEnd(function () { O("castle").swarm.forEach(function (sc) { sc.visible = false; }); }); },
        update: function (k) { var o = O("castle"); o.swarm.forEach(function (sc, q) { var u = k * 12 - q * 0.6; if (u > 0 && sc.visible) { sc.visible = false; o.butterfly(sc.position.clone().add(V(0, 0.8, 0)), q); AUDIO.sfx("pop"); } }); o.castle.scale.y = Math.max(0.02, 1 - Math.max(0, k - 0.3) * 1.2); if (k > 0.3 && Math.random() < 0.8) FX.puff(W("castle").scene, V(rnd(-15, 15), rnd(0, 4), rnd(-46, -14)), { v: V(0, rnd(1, 3), 0), size: 1.2, grow: 3, life: 2, color: S.BRIGHT[Math.floor(rnd(0, 8))], op: 0.6 }); },
        end: function () { O("castle").castle.scale.y = 1; },
        cam: function (k) { cam.position.set(0, 9, -6 + k * 4); cam.lookAt(0, 3 + k * 3, -30); } },
      { env: TW, dur: 9, cap: 3, music: "party", start: function () { var w = W("town"); w.sets.jubilee.setStage(0); O("town").gray(0); O("town").setTime("dusk"); hideTeam(); GAME.isla.visible = false; },
        cam: function (k) { cam.position.set(Math.sin(k * 0.8) * 28, 12 - k * 4, Math.cos(k * 0.8) * 28); cam.lookAt(0, 4, 0); } },
    ];
  });

  // ======================================================================== 11. Home Again (the very end)
  CINE.def("homecoming", function (h) {
    var TW = h.env("town"), H = h.env("home");
    var ring = null;
    return [
      { env: TW, dur: 9, cap: 0, music: "goodbye", start: function () { var w = W("town"), s = w.scene; w.sets.jubilee.setStage(2); O("town").setTime("dusk"); h.actors(s, 0, 0, 12, Math.PI, "idle", ["mischa", "biscuit", "puff", "snooze", "twinkle", "glimmer"]);
          ring = temp(s, new T.Group()); ring.position.set(0, 2.2, 7);
          var cols = S.BRIGHT; for (var q = 0; q < 24; q++) { var a = q / 24 * Math.PI * 2; ring.add(mesh(new T.BoxGeometry(0.5, 0.3, 0.3), std(cols[q % 8], { r: 0.5 }), Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0)); }
          var d = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ color: "#f4c8ff", transparent: true, opacity: 0 })); ring.add(d); ring.userData.d = d; ring.add(C.glowSprite("#e8a8ff", 6, 0.5)); ring.scale.setScalar(0.01); },
        update: function (k, dt) { ring.scale.setScalar(Math.max(0.01, C.easeOut(Math.min(1, k * 1.4)))); ring.rotation.z += dt * 2; ring.userData.d.material.opacity = Math.min(0.85, k); if (k > 0.6) once(this, "_p", function () { AUDIO.sfx("portal"); }); if (Math.random() < 0.5) sparkle(W("town").scene, ring.position, "#ffe8ff", 1); },
        cam: function (k) { cam.position.set(5, 2.6, 17 - k * 2); cam.lookAt(0, 2, 8); } },
      { env: TW, dur: 9, cap: 1, start: function () { var s = W("town").scene, b = M().biscuit, I = GAME.isla; b.position.set(I.position.x + 0.8, 0, I.position.z - 0.7); faceTo(b, I.position.x, I.position.z); faceTo(I, b.position.x, b.position.z); b.userData.mode = "cheer"; I.userData.mode = "cheer";
          var cup = new T.Group(); cup.add(mesh(new T.CylinderGeometry(0.22, 0.17, 0.25, 14), std("#ff9ac8"))); cup.add(mesh(C.sphere(0.24, 14, 10), std("#fff4f8"), 0, 0.2, 0)); cup.position.set(0.3, 0.9, 0.25); I.add(cup); onEnd(function () { if (cup.parent) cup.parent.remove(cup); });
          say(s, "The BIGGEST one!", b.position.clone().add(V(0, 1.8, 0)), "#ffe8c8", 3.4); AUDIO.sfx("collect"); },
        update: function (k, dt) { ring.rotation.z += dt * 2; if (k > 0.5) once(this, "_h", function () { ["mischa", "puff", "snooze", "twinkle", "glimmer"].forEach(function (id) { mode(id, "cheer"); }); }); },
        cam: function (k) { var I = GAME.isla.position; cam.position.set(I.x + 3.4, 1.9, I.z + 3.2 - k); cam.lookAt(I.x + 0.3, 1.1, I.z - 0.4); } },
      { env: TW, dur: 7, cap: 2, start: function () { mode("isla", "walk"); var I = GAME.isla; faceTo(I, 0, 7); this._p0 = I.position.clone(); },
        update: function (k, dt) { var I = GAME.isla; ring.rotation.z += dt * 3; I.position.lerpVectors(this._p0, V(0, 0, 7.2), Math.min(1, k * 1.3)); if (k > 0.65) { I.scale.setScalar(Math.max(0.01, 1 - (k - 0.65) * 3)); } if (k > 0.9) once(this, "_f", function () { FX.flash("#ffffff", 1.0, 1); AUDIO.sfx("whoosh"); }); },
        cam: function (k) { cam.position.set(-3, 2.2, 14); cam.lookAt(0, 1.6, 7.5); }, cut: true },
      { env: H, dur: 7, cap: 3, music: "home", start: function () { var w = W("home"), o = O("home"); o.setTime("morning"); hideTeam(); var I = h.put("isla", w.scene, -20.6, U + 2.5, -5.4, Math.PI / 2, "fly"); I.scale.setScalar(1); },
        update: function (k) { var I = GAME.isla; if (k < 0.3) { I.position.y = C.lerp(U + 2.5, U + 0.7, k / 0.3); I.rotation.z = k * 6; } else { I.rotation.z = 0; I.position.y = U + 0.7 + Math.abs(Math.sin((k - 0.3) * 12)) * 0.3 * (1 - k); once(this, "_b", function () { AUDIO.sfx("boing"); I.userData.mode = "sit"; }); }
          if (k > 0.6) once(this, "_d", function () { say(W("home").scene, "Pancakes are ready!", V(-12, U + 2.6, -3), "#ffe8c8", 4); AUDIO.sfx("bell"); }); },
        cam: h.cm([-16.4, U + 2.4, -3.0], [-17.2, U + 2.0, -3.4], [-20.6, U + 1, -5.4], [-20.6, U + 0.9, -5.4]) },
      { env: H, dur: 10, cap: 4, start: function () { var s = W("home").scene, o = O("home"); var note = temp(s, mesh(new T.PlaneGeometry(0.5, 0.7), dside("#fffaf0"), -21.0, U + 0.16, -0.4)); note.rotation.x = -Math.PI / 2; note.add(mesh(new T.PlaneGeometry(0.05, 0.4), dside("#a890ec"), 0.07, 0, 0.002)); note.add(mesh(new T.PlaneGeometry(0.05, 0.3), dside("#a890ec"), -0.06, 0.04, 0.002)); this._n = note; },
        update: function (k) { var o = O("home"), s = W("home").scene, n = this._n; var rat = k < 0.4 ? Math.sin(k * 120) * 0.05 : 0; o.closet.rotation.z = rat;
          if (k > 0.1) once(this, "_r", function () { AUDIO.sfx("rumble"); });
          n.position.x = C.lerp(-21.0, -19.6, Math.min(1, Math.max(0, (k - 0.4) * 3)));
          if (k > 0.65) once(this, "_t", function () { say(s, "See you next Saturday. Love, your fearsome friend, Mischa.", V(-19.6, U + 1.2, -0.4), "#e8d8ff", 6); AUDIO.sfx("chord"); }); },
        end: function () { O("home").closet.rotation.z = 0; },
        cam: h.cm([-17.0, U + 2.2, 0.8], [-17.6, U + 1.8, 0.2], [-20.2, U + 0.4, -0.6], [-19.8, U + 0.3, -0.5]) },
    ];
  });
})();
