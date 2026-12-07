// ============================================================================
//  KIT additions for the Song of Erid
//  KIT.ride(W, o): a moving challenge. A craft (the starship, the sound-sail
//  boat) travels along a path; the camera rides behind it. Before each word a
//  hazard looms ahead; every right word dodges it (or blasts it) and surges
//  forward, a miss bumps the craft and shakes the camera.
//    o.path: [V...] points (a smooth curve is made through them)
//    o.craft: the object that moves   o.n: number of words (12)
//    o.hazard(k): build hazard k (returns an Object3D), placed beside the path
//    o.camBack, o.camUp, o.lookAhead: the chase camera
//    o.onDodge(k, hz), o.onBump(k, hz), o.tick(t, dt, p)
// ============================================================================
(function () {
  var K = KIT, C = CORE, T = THREE, V = K.V, tw = K.tw, wait = K.wait;
  function ride(W, o) {
    var curve = new T.CatmullRomCurve3(o.path, false, "catmullrom", 0.4);
    var n = o.n || 12, p = 0, want = 0, live = false, sway = 0, swayT = 0, bump = 0;
    var craft = o.craft, hz = [], up = V(0, 1, 0);
    var camPos = V(), camLook = V(), tmp = V(), tan = V(), side = V();
    function at(k) { return curve.getPointAt(C.clamp(k, 0, 1)); }
    function frame(k) { curve.getTangentAt(C.clamp(k, 0.0001, 0.9999), tan); side.crossVectors(tan, up).normalize(); return tan; }
    function hazardSpot(k) {   // a hazard just ahead of checkpoint k, a little to one side
      var u = C.clamp((k + 0.55) / n, 0, 1); frame(u);
      return at(u).add(side.clone().multiplyScalar((k % 2 ? 1 : -1) * (o.hazSide == null ? 2.2 : o.hazSide))).add(V(0, o.hazUp || 0, 0));
    }
    function place(k) {
      var pos = at(k); frame(k);
      craft.position.copy(pos).addScaledVector(side, sway).add(V(0, Math.sin(bump * 9) * bump * 0.6, 0));
      tmp.copy(craft.position).add(tan);
      craft.lookAt(tmp);
      if (o.flipZ) craft.rotateY(Math.PI);
      craft.rotateZ(-sway * 0.18 + (o.roll ? Math.sin(swayT * 1.7) * o.roll : 0));
      // chase camera
      camPos.copy(pos).addScaledVector(tan, -(o.camBack || 9)).add(V(0, o.camUp || 3.2, 0)).addScaledVector(side, o.camSide || 0);
      camLook.copy(pos).addScaledVector(tan, o.lookAhead || 7).add(V(0, o.lookUp || 0.6, 0));
    }
    function build() {
      hz.forEach(function (h) { if (h.parent) h.parent.remove(h); }); hz = [];
      for (var k = 0; k < n; k++) { var h = o.hazard(k); h.position.copy(hazardSpot(k)); h.userData.k = k; W.scene.add(h); hz.push(h); }
    }
    W.ticks.push(function (t, dt) {
      swayT += dt;
      if (live) {
        // creep forward toward the next checkpoint while the word is being spelled
        var next = Math.min(1, (want + 0.85) / n);
        p = Math.min(next, p + dt * (o.creep || 0.0035));
      }
      bump = Math.max(0, bump - dt * 1.6);
      sway += ((o.swayTo || 0) - sway) * Math.min(1, dt * 2);
      if (live || o.always) place(p);
      if (o.tick) o.tick(t, dt, p, live);
      hz.forEach(function (h) { if (h.userData.spin) { h.rotation.x += dt * h.userData.spin; h.rotation.y += dt * h.userData.spin * 0.7; } });
    });
    var st = K.stage(W, {
      at: o.at, face: o.face, cam: [0, 10, 10, 0, 0, 0], islaY: o.islaY, teamAt: o.teamAt,
      begin: function () {
        live = true; p = 0; want = 0; place(0);
        if (o.begin) return Promise.resolve(o.begin()).then(function () { return wait(0.2); });
        return wait(0.3);
      },
      target: function (i) { var h = hz[(i - 1) % n] || hz[0]; return h ? h.position.clone() : craft.position.clone(); },
      hit: function (i) {
        var k = (i - 1) % n, h = hz[k], from = p, to = Math.min(1, i / n), dir = k % 2 ? -1 : 1;
        want = i; AUDIO.sfx("whoosh");
        if (o.onDodge) o.onDodge(k, h);
        return tw(1.15, function (q) {
          p = C.lerp(from, to, C.ease(q));
          o.swayTo = Math.sin(q * Math.PI) * dir * (o.swayAmt || 1.6);
          if (h && q > 0.35 && h.visible && o.blast) { h.visible = false; C.burst(W.scene, h.position, { color: o.blastColor || "#cfefff", n: 70, speed: 6, grav: 0, life: 1.2 }); AUDIO.sfx("shatter"); }
        }).then(function () { o.swayTo = 0; });
      },
      miss: function () {
        bump = 1; var k = want % n, h = hz[k];
        if (o.onBump) o.onBump(k, h);
        AUDIO.sfx("hit"); if (window.FX) FX.shake(0.45);
        if (h) C.burst(W.scene, h.position, { color: "#ffffff", n: 24, speed: 3, grav: 0 });
        return wait(0.6);
      },
      win: function () { live = false; if (o.win) return Promise.resolve(o.win()); return wait(0.4); },
      reset: function () { live = false; p = 0; want = 0; sway = 0; build(); if (o.reset) o.reset(); },
      done: function () { live = false; p = 1; hz.forEach(function (h) { h.visible = false; }); if (o.done) o.done(); },
    });
    // the chase camera: the game copies enc.cam's vectors every frame, so we move them in place
    st.enc.cam = { pos: camPos, look: camLook };
    st.enc.castFrom = function () { return craft.position.clone().add(V(0, o.castUp || 1.5, 0)); };
    st.curve = curve; st.place = place; st.at = at;
    build();
    place(0);
    return st;
  }
  K.ride = ride;
})();
