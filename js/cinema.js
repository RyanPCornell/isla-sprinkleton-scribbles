// ============================================================================
//  ISLA AND THE SPRINKLETON SCRIBBLES: CUTSCENES
//  Animated story scenes between chapters (about 40-70 seconds each, and
//  skippable). A cutscene is a list of shots; each shot picks a scene, moves
//  the camera, animates the characters and shows one storybook caption.
//  Each level's file defines its own cutscenes with CINE.def(name, fn).
// ============================================================================
window.CINE = (function () {
  var C = CORE, T = THREE, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var cam = C.camera;
  var state = { active: false, scene: null, tick: null, time: 0 };
  var DEFS = {}, MUSIC = {};
  var skipFlag = false, lastCap = -1;

  function $(id) { return document.getElementById(id); }
  function fade(to, sec) {
    var f = $("fade"); f.style.transition = "opacity " + (sec || 0.6) + "s ease"; f.style.opacity = to;
    return C.wait(sec || 0.6);
  }
  function caption(text) {
    var c = $("cineCap"); c.classList.remove("on");
    setTimeout(function () { c.innerHTML = beeHTML(text); c.classList.add("on"); }, 220);
  }
  // the camera glides from one spot to another while looking from one point to another
  function camMove(from, to, lookFrom, lookTo) {
    return function (k) { cam.position.lerpVectors(from, to, k); cam.lookAt(V().lerpVectors(lookFrom, lookTo || lookFrom, k)); };
  }
  function cm(a, b, la, lb) { return camMove(V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), V(la[0], la[1], la[2]), V(lb ? lb[0] : la[0], lb ? lb[1] : la[1], lb ? lb[2] : la[2])); }

  function runShots(shots) {
    return new Promise(function (resolve) {
      var i = -1, shot = null, t0 = 0;
      function next() {
        i++;
        if (skipFlag || i >= shots.length) { resolve(); return; }
        shot = shots[i]; t0 = 0;
        var env = shot.env();
        state.scene = env.scene; state.env = env;
        if (shot.capText != null && shot.cap !== lastCap) { caption(shot.capText); lastCap = shot.cap; }
        if (shot.music) AUDIO.play(shot.music);
        if (shot.look) C.setLook(shot.look); else if (env.look) C.setLook(env.look);
        if (shot.start) { try { shot.start(); } catch (e) { console.error(e); } }
        state.tick = function (dt) {
          if (skipFlag) { state.tick = null; if (shot.end) shot.end(); resolve(); return; }
          t0 += dt * (window.__cineSpeed || 1); var k = Math.min(1, t0 / shot.dur);
          if (env.tick) env.tick(dt);
          if (shot.update) shot.update(k, dt, t0);
          if (shot.cam) shot.cam(C.ease(k));
          if (t0 >= shot.dur - 0.45 && !shot._faded && shots[i + 1] && !shot.cut) { shot._faded = true; fade(1, 0.4); }
          if (t0 >= shot.dur) {
            state.tick = null;
            if (shot.end) shot.end();
            if (shot._faded) { next(); fade(0, 0.5); } else next();
          }
        };
      }
      next();
    });
  }

  // ---------------------------------------------------------------- helpers the cutscenes share
  function isla() { return GAME.isla; }
  function M() { return GAME.M; }
  // put Isla and some of the team into a scene
  function actors(scene, x, y, z, face, mode, members) {
    var I = isla();
    scene.add(I); I.position.set(x, y, z); I.rotation.set(0, face || 0, 0); I.userData.mode = mode || "idle"; I.visible = true; I.scale.setScalar(1);
    GAME.placeTeam(scene, V(x, y, z), face || 0, null, members || []);
  }
  // place one character exactly
  function put(id, scene, x, y, z, face, mode) {
    var f = id === "isla" ? isla() : M()[id]; scene.add(f); f.visible = true;
    f.position.set(x, y, z); f.rotation.set(0, face || 0, 0); f.userData.mode = mode || "idle"; return f;
  }
  function hide(ids) { ids.forEach(function (id) { var f = M()[id]; if (f && f.parent) f.parent.remove(f); }); }
  function walk(f, from, to, k) { f.position.lerpVectors(from, to, C.clamp(k, 0, 1)); f.userData.mode = k > 0 && k < 1 ? "walk" : "idle"; if (k < 1) f.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); }
  function worldEnv(id) {
    var W = KIT.get(id);
    return { scene: W.scene, W: W, look: W.look, tick: function (dt) { W.tick(state.time, dt); CHARS.animIsla(isla(), dt); GAME.tickTeam(dt); } };
  }
  function env(id) { return function () { return worldEnv(id); }; }

  function def(name, fn, music) { DEFS[name] = fn; if (music) MUSIC[name] = music; }

  function play(name) {
    skipFlag = false; lastCap = -1;
    var caps = STORY.CINE[name] || [], shots = DEFS[name] ? DEFS[name]({ V: V, cm: cm, camMove: camMove, actors: actors, put: put, hide: hide, walk: walk, env: env, worldEnv: worldEnv, isla: isla, M: M(), C: C, T: T }) : [];
    // give every shot its caption (shot.cap is an index into the story text)
    shots.forEach(function (s, i) { if (s.cap == null) s.cap = Math.min(i, caps.length - 1); s.capText = caps[s.cap]; });
    (MUSIC[name] || []).forEach(function (m, i) { if (shots[i] && !shots[i].music) shots[i].music = m; });
    var keep = GAME.members();
    state.active = true; state.time = 0;
    document.body.classList.add("cine");
    $("cineCap").innerHTML = ""; $("cineCap").classList.remove("on");
    if (shots.length && !shots[0].music) AUDIO.play("title");
    return fade(1, 0.6).then(function () {
      var p = runShots(shots);
      fade(0, 0.8);
      return p;
    }).then(function () { return fade(1, 0.5); }).then(function () {
      document.body.classList.remove("cine");
      $("cineCap").classList.remove("on");
      var I = isla(); I.userData.happy = false; I.userData.lookX = 0; I.scale.setScalar(1); I.rotation.z = 0;
      ["mischa", "biscuit", "puff", "twinkle"].forEach(function (id) { var f = M()[id]; if (!f) return; f.scale.setScalar(1); f.userData.low = false; f.userData.marker = false; });
      state.active = false; state.tick = null;
      GAME.placeTeam(state.scene || new T.Scene(), V(), 0, null, keep);
    });
  }
  function skip() { if (!state.active) return; skipFlag = true; }
  function tick(dt) { state.time = (state.time || 0) + dt; if (state.tick) state.tick(dt); }

  return { play: play, skip: skip, tick: tick, state: state, fade: fade, def: def, has: function (n) { return !!DEFS[n]; } };
})();
