// ============================================================================
//  ISLA AND THE GREAT JUMBLE — LIFE IN THE WORLDS
//  - NPCs: people (and cats, and Eridians) who wander about, turn to look at
//    Isla when she's near, and talk when tapped. 💬 floats over everyone;
//    a gold ❗ over anyone who needs help (a side quest).
//  - Jumblies for "whack" challenges: they zip around; tap the glowing one.
//  - Nature: swaying flowers, butterflies, birds wheeling overhead, clouds.
// ============================================================================
window.LIFE = (function () {
  var C = CORE, T = THREE, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function tw(d, f, e) { return new Promise(function (res) { C.tween(d, f, res, e); }); }

  // ---------------------------------------------------------------- icons over heads
  var ICONS = {};
  function iconTex(kind) {
    if (ICONS[kind]) return ICONS[kind];
    return (ICONS[kind] = C.canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = kind === "quest" ? "#ffd24a" : kind === "done" ? "#7ae0a0" : "#ffffff";
      g.strokeStyle = "rgba(40,20,60,0.85)"; g.lineWidth = 8;
      g.beginPath(); g.arc(w / 2, h * 0.45, 46, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(w * 0.42, h * 0.78); g.lineTo(w * 0.5, h * 0.95); g.lineTo(w * 0.58, h * 0.78); g.fill();
      g.fillStyle = "#2a1a3a"; g.font = "900 64px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(kind === "quest" ? "!" : kind === "done" ? "✓" : "…", w / 2, h * 0.47);
    }));
  }

  // ---------------------------------------------------------------- NPCs
  function buildModel(d) {
    if (d.critter) return CAST.critter(typeof d.critter === "string" ? CAST.PEOPLE[d.critter] : d.critter);
    if (d.builder === "snooze") return CAST.buildSnooze();
    if (d.builder === "star") return CAST.buildStar(d.color || "#ffd84a", d.accent || "#5ab0ff");
    var p = TEAM.buildPerson(d.model); if (d.model.hair === "curls" || d.model.hair === "neat" || d.model.hair === "long") CAST.bake(p.userData.parts.hair); return p;
  }
  // spawn the NPCs of one world (W must have heightAt and blocked)
  function spawn(W, defs) {
    var list = [];
    (defs || []).forEach(function (d) {
      var obj = buildModel(d); var y = W.heightAt(d.at[0], d.at[1]);
      obj.position.set(d.at[0], y, d.at[1]); obj.rotation.y = Math.random() * 6.28; W.scene.add(obj);
      var hit = new T.Mesh(new T.SphereGeometry(d.cat ? 0.7 : 1.0, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.position.y = d.cat ? 0.5 : 1.0; obj.add(hit);
      var icon = new T.Sprite(new T.SpriteMaterial({ map: iconTex("talk"), transparent: true, depthWrite: false })); icon.scale.setScalar(0.65); scaleIcon(obj, icon, d); W.scene.add(icon);
      var n = { d: d, obj: obj, hit: hit, icon: icon, home: obj.position.clone(), target: null, wait: Math.random() * 3, t: Math.random() * 9 };
      hit.userData.npc = n; list.push(n);
    });
    W.npcs = list;
    return list;
  }
  function scaleIcon(obj, icon, d) { var sc = d.critter && d.critter.scale || 1; icon.userData.h = d.critter ? 1.75 * sc + (d.critter.cloud ? 0.25 : 0) : d.builder === "snooze" ? 1.7 : d.builder === "star" ? 1.8 : 2.45 * (d.model && d.model.scale || 1); icon.position.copy(obj.position); icon.position.y += icon.userData.h; }
  function animNpc(o, dt) {
    var k = o.userData.kind;
    if (k === "group") { o.userData.kids.forEach(function (c) { c.userData.mode = o.userData.mode; CAST.animate(c, dt); }); return; }
    CAST.animate(o, dt);
  }
  // wander, and turn toward Isla when she comes close
  function update(W, dt, isla, questIcon) {
    if (!W.npcs) return;
    W.npcs.forEach(function (n) {
      var o = n.obj, U = o.userData; n.t += dt;
      var dI = isla ? Math.hypot(isla.position.x - o.position.x, isla.position.z - o.position.z) : 99;
      if (dI < 3.4 && !n.target) {
        var want = Math.atan2(isla.position.x - o.position.x, isla.position.z - o.position.z), d = ((want - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        o.rotation.y += d * Math.min(1, dt * 4); U.mode = "idle";
      } else if (n.d.wander > 0) {
        if (!n.target) {
          n.wait -= dt;
          if (n.wait <= 0) {
            for (var tries = 0; tries < 6; tries++) { var a = Math.random() * 6.28, r = Math.random() * n.d.wander, tx = n.home.x + Math.cos(a) * r, tz = n.home.z + Math.sin(a) * r; if (!W.blocked(tx, tz, 0.3)) { n.target = V(tx, 0, tz); break; } }
            n.wait = 2 + Math.random() * 4;
          }
          if (U.mode === "walk") U.mode = "idle";
        } else {
          var dx = n.target.x - o.position.x, dz = n.target.z - o.position.z, dist = Math.hypot(dx, dz);
          if (dist < 0.2) { n.target = null; U.mode = "idle"; }
          else {
            var sp = (n.d.cat ? 1.6 : 1.1) * dt, nx = o.position.x + dx / dist * sp, nz = o.position.z + dz / dist * sp;
            if (W.blocked(nx, nz, 0.25)) { n.target = null; U.mode = "idle"; }
            else { o.position.x = nx; o.position.z = nz; o.position.y = W.heightAt(nx, nz); var wantR = Math.atan2(dx, dz), dr = ((wantR - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; o.rotation.y += dr * Math.min(1, dt * 6); U.mode = "walk"; U.speed = 2; }
          }
        }
      }
      if (U.kind === "lapras") o.position.y = (U.baseY || 0) + Math.sin(n.t * 1.3) * 0.12;
      animNpc(o, dt);
      var kind = questIcon ? questIcon(n) : "talk";
      if (n.icon.userData.kind !== kind) { n.icon.material.map = iconTex(kind); n.icon.material.needsUpdate = true; n.icon.userData.kind = kind; }
      n.icon.position.set(o.position.x, o.position.y + n.icon.userData.h + Math.sin(n.t * 2.2) * 0.08, o.position.z);
      n.icon.material.opacity = dI < 14 ? 1 : 0.5;
      var s = kind === "quest" ? 0.85 : 0.6; n.icon.scale.setScalar(s * (1 + Math.max(0, 1 - dI / 4) * 0.25));
    });
  }
  function hits(W) { return W.npcs ? W.npcs.map(function (n) { return n.hit; }) : []; }

  // ---------------------------------------------------------------- Jumblies for "whack" challenges
  // A crowd of Jumblies bouncing around an area; before each word one lights up.
  function jumblies(scene, center, o) {
    o = o || {};
    var n = o.n || 10, list = [], R = o.r || 4, H = o.h || 0, heightAt = o.heightAt || function () { return 0; };
    for (var i = 0; i < n; i++) {
      var j = CAST.buildJumbly(); scene.add(j);
      var a = Math.random() * 6.28, rr = Math.random() * R;
      j.position.set(center.x + Math.cos(a) * rr, 0, center.z + Math.sin(a) * rr); j.position.y = heightAt(j.position.x, j.position.z) + H;
      var hit = new T.Mesh(new T.SphereGeometry(0.7, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 0.42; j.add(hit);
      list.push({ j: j, hit: hit, tgt: null, caught: false, spd: 1.6 + Math.random() * 1.8, fly: o.fly ? 0.5 + Math.random() * 2.5 : 0 });
    }
    var J = {
      list: list, center: center, active: true,
      tick: function (t, dt) {
        if (!J.active) return;
        list.forEach(function (q) {
          if (q.caught) { CAST.animate(q.j, dt); return; }
          var p = q.j.position;
          if (!q.tgt || Math.hypot(q.tgt.x - p.x, q.tgt.z - p.z) < 0.3) { var a = Math.random() * 6.28, rr = Math.random() * R; q.tgt = V(center.x + Math.cos(a) * rr, 0, center.z + Math.sin(a) * rr); }
          var dx = q.tgt.x - p.x, dz = q.tgt.z - p.z, d = Math.hypot(dx, dz) || 1, s = q.spd * (q.j.userData.lit ? 0.35 : 1) * dt;
          p.x += dx / d * s; p.z += dz / d * s; p.y = heightAt(p.x, p.z) + H + (q.fly ? q.fly + Math.sin(t * 2 + q.spd * 4) * 0.4 : 0);
          q.j.rotation.y = Math.atan2(dx, dz); q.j.userData.mode = "walk"; CAST.animate(q.j, dt);
        });
      },
      free: function () { return list.filter(function (q) { return !q.caught; }); },
      reset: function () { list.forEach(function (q) { q.caught = false; q.j.visible = true; q.j.scale.setScalar(1); q.j.userData.lit = false; q.j.userData.mode = "idle"; var a = Math.random() * 6.28, rr = Math.random() * R; q.j.position.set(center.x + Math.cos(a) * rr, 0, center.z + Math.sin(a) * rr); }); J.active = true; },
      finish: function () { list.forEach(function (q) { q.caught = true; q.j.visible = false; }); },
      current: null,
    };
    return J;
  }
  // before each word: one Jumbly glows; tap it (others giggle and dodge)
  function whackChoose(J, label) {
    return function () {
      var free = J.free(); if (!free.length) return Promise.resolve();
      var want = free[Math.floor(Math.random() * free.length)];
      J.list.forEach(function (q) { q.j.userData.lit = false; }); want.j.userData.lit = true; J.current = want;
      function ask(first) {
        var fr = J.free();
        return GAME.pick(fr.map(function (q) { return q.hit; }), first ? (label || "Tap the GLOWING Jumbly!") : "Not that one! Find the glowing Jumbly!", fr.indexOf(want)).then(function (k) {
          var q = fr[k];
          if (q === want) { AUDIO.sfx("choice"); q.caught = true; q.j.userData.mode = "caught"; return; }
          AUDIO.sfx("giggle"); var p0 = q.j.position.clone();
          return tw(0.4, function (kk) { q.j.position.y = p0.y + Math.sin(kk * Math.PI) * 1.2; q.j.rotation.y += 0.4; }).then(function () { return ask(false); });
        });
      }
      return ask(true);
    };
  }
  // a caught Jumbly pops into a burst of letters
  function pop(scene, q, toJar) {
    q.j.userData.lit = false; AUDIO.sfx("pop");
    var p0 = q.j.position.clone();
    return tw(0.6, function (k) { q.j.scale.setScalar(Math.max(0.01, 1 - k)); if (toJar) q.j.position.lerpVectors(p0, toJar, k); q.j.position.y += Math.sin(k * Math.PI) * 0.8; }).then(function () {
      q.j.visible = false; C.burst(scene, toJar || p0.clone().add(V(0, 0.5, 0)), { color: CAST.JCOL[Math.floor(Math.random() * 7)], n: 50, speed: 5 });
    });
  }

  // ---------------------------------------------------------------- nature
  // instanced flowers that sway
  function flowers(o) {
    var n = C.Q.high ? o.n : Math.round(o.n * 0.5), r = C.rng(o.seed || 9);
    var stem = new T.CylinderGeometry(0.015, 0.02, 0.36, 4); stem.translate(0, 0.18, 0);
    var head = new T.IcosahedronGeometry(0.09, 0); head.scale(1, 0.55, 1); head.translate(0, 0.38, 0);
    var g = new T.BufferGeometry(); // merge stem + head with colours: head coloured per instance, stem fixed green via vertex colour
    var sp = stem.toNonIndexed(), hp = head.toNonIndexed(), np = sp.attributes.position.count + hp.attributes.position.count;
    var pos = new Float32Array(np * 3), nor = new Float32Array(np * 3), col = new Float32Array(np * 3);
    pos.set(sp.attributes.position.array, 0); pos.set(hp.attributes.position.array, sp.attributes.position.count * 3);
    nor.set(sp.attributes.normal.array, 0); nor.set(hp.attributes.normal.array, sp.attributes.position.count * 3);
    var green = new T.Color("#3f8a35"); for (var i = 0; i < sp.attributes.position.count; i++) { col[i * 3] = green.r; col[i * 3 + 1] = green.g; col[i * 3 + 2] = green.b; }
    for (i = sp.attributes.position.count; i < np; i++) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 1; }
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3));
    var im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.7 }), n), dm = new T.Object3D(), c = new T.Color(), k = 0, tries = 0;
    while (k < n && tries < n * 8) {
      tries++; var x = C.lerp(o.x0, o.x1, r()), z = C.lerp(o.z0, o.z1, r());
      if (o.inside && !o.inside(x, z)) continue;
      dm.position.set(x, o.heightAt ? o.heightAt(x, z) : 0, z); dm.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); dm.scale.setScalar(0.8 + r() * 0.7); dm.updateMatrix();
      im.setMatrixAt(k, dm.matrix); c.set(o.colors[Math.floor(r() * o.colors.length)]); im.setColorAt(k, c); k++;
    }
    im.count = k; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;
    return im;
  }
  // butterflies: little flapping pairs of wings that drift about
  function butterflies(scene, o) {
    var n = C.Q.high ? (o.n || 14) : Math.round((o.n || 14) / 2), list = [];
    var wing = new T.CircleGeometry(0.14, 10); wing.translate(0.12, 0, 0);
    for (var i = 0; i < n; i++) {
      var col = (o.colors || ["#ffb03a", "#ff7ab8", "#7ad8ff", "#ffe04a", "#c8a8ff"])[i % 5], m = new T.MeshStandardMaterial({ color: col, side: T.DoubleSide, roughness: 0.6, emissive: col, emissiveIntensity: 0.15 });
      var b = new T.Group(), L = new T.Mesh(wing, m), R = new T.Mesh(wing, m); R.scale.x = -1; b.add(L); b.add(R);
      b.userData = { L: L, R: R, a: Math.random() * 6.28, r: 2 + Math.random() * (o.r || 10), h: 1 + Math.random() * 2.5, sp: 0.2 + Math.random() * 0.3, ph: Math.random() * 6 };
      scene.add(b); list.push(b);
    }
    return { tick: function (t) { list.forEach(function (b) { var u = b.userData; u.a += u.sp * 0.016; var x = o.x + Math.cos(u.a) * u.r + Math.sin(t * 0.7 + u.ph) * 1.2, z = o.z + Math.sin(u.a * 1.3) * u.r; b.position.set(x, (o.heightAt ? o.heightAt(x, z) : 0) + u.h + Math.sin(t * 2 + u.ph) * 0.3, z); b.rotation.y = -u.a; var f = Math.sin(t * 18 + u.ph) * 1.1; u.L.rotation.y = f; u.R.rotation.y = -f; }); } };
  }
  // birds wheeling high overhead
  function birds(scene, o) {
    var list = [], n = C.Q.high ? (o.n || 9) : 5, wingG = new T.BufferGeometry();
    wingG.setAttribute("position", new T.BufferAttribute(new Float32Array([0, 0, 0, -0.9, 0.25, -0.2, -0.35, 0, 0.3, 0, 0, 0, 0.9, 0.25, -0.2, 0.35, 0, 0.3]), 3)); wingG.computeVertexNormals();
    for (var i = 0; i < n; i++) { var b = new T.Mesh(wingG, new T.MeshBasicMaterial({ color: o.color || "#3a3040", side: T.DoubleSide })); b.userData = { a: i / n * 6.28, r: 20 + Math.random() * 15, h: 18 + Math.random() * 8, ph: Math.random() * 6 }; scene.add(b); list.push(b); }
    return { tick: function (t) { list.forEach(function (b) { var u = b.userData, a = u.a + t * 0.08; b.position.set((o.x || 0) + Math.cos(a) * u.r, u.h + Math.sin(t + u.ph), (o.z || 0) + Math.sin(a) * u.r); b.rotation.y = -a; b.scale.y = 0.6 + Math.abs(Math.sin(t * 6 + u.ph)) * 0.8; }); } };
  }
  // soft drifting clouds
  function clouds(scene, o) {
    var list = [], n = o.n || 10;
    for (var i = 0; i < n; i++) {
      var m = new T.SpriteMaterial({ map: C.smokeTex, color: o.color || "#ffffff", transparent: true, opacity: 0.85, depthWrite: false, fog: false });
      var g = new T.Group();
      for (var k = 0; k < 4; k++) { var s = new T.Sprite(m); s.scale.set(26 + Math.random() * 16, 12 + Math.random() * 6, 1); s.position.set((k - 1.5) * 9, Math.random() * 3, 0); g.add(s); }
      g.userData = { x: (Math.random() - 0.5) * 300, y: o.y || 70, z: -100 - Math.random() * 120, sp: 1 + Math.random() * 2 }; scene.add(g); list.push(g);
    }
    return { tick: function (t) { list.forEach(function (g) { var u = g.userData; g.position.set(((u.x + t * u.sp + 150) % 300) - 150, u.y, u.z); }); } };
  }
  // all of nature in one call, ticking with the world
  function garden(W, o) {
    if (o.flowers) { var f = flowers(Object.assign({ heightAt: W.heightAt }, o.flowers)); W.scene.add(f); }
    if (o.butterflies) { var b = butterflies(W.scene, Object.assign({ heightAt: W.heightAt }, o.butterflies)); W.ticks.push(function (t) { b.tick(t); }); }
    if (o.birds) { var bd = birds(W.scene, o.birds); W.ticks.push(function (t) { bd.tick(t); }); }
    if (o.clouds) { var cl = clouds(W.scene, o.clouds); W.ticks.push(function (t) { cl.tick(t); }); }
  }


  // ---------------------------------------------------------------- clue puzzles ("where is the Jumbly hiding?")
  // spots: { key: {p: Vector3, name} }; rounds: [{at, clues:[[who,line]...]}]; asks before words 0, 4 and 8
  function catchSetup(scene, spots) {
    var keys = Object.keys(spots), meshes = [], labs = {};
    keys.forEach(function (k) {
      var m = new T.Mesh(new T.SphereGeometry(1.4, 8, 6), new T.MeshBasicMaterial({ visible: false })); m.position.copy(spots[k].p); scene.add(m); meshes.push(m);
      var lab = KIT.label(spots[k].name, "#fff4c8", 3.2); lab.position.copy(spots[k].p).add(V(0, 1.8, 0)); lab.visible = false; scene.add(lab); labs[k] = lab;
      var gl = C.glowSprite("#ffe68a", 2.6, 0); gl.position.copy(spots[k].p).add(V(0, 0.4, 0)); scene.add(gl); spots[k].glow = gl;
    });
    var S = { keys: keys, meshes: meshes, labs: labs, spots: spots, found: null };
    S.show = function (on) { keys.forEach(function (k) { labs[k].visible = on; spots[k].glow.material.opacity = on ? 0.35 : 0; }); };
    return S;
  }
  function catchChoose(scene, S, rounds) {
    return function (i) {
      var ri = i === 0 ? 0 : i === 4 ? 1 : i === 8 ? 2 : -1;
      if (ri < 0 || !rounds[ri]) return Promise.resolve();
      var R = rounds[ri], ans = S.keys.indexOf(R.at);
      S.show(true);
      return GAME.say(R.clues).then(function ask() {
        return GAME.pick(S.meshes, "Where is the Jumbly hiding? Tap the right spot!", ans).then(function (k) {
          if (k !== ans) { AUDIO.sfx("wrong"); return GAME.say([["isla", "Hmm, not there. Let me think about the clues again..."]].concat(R.clues)).then(ask); }
          S.show(false); AUDIO.sfx("choice");
          var j = CAST.buildJumbly(); j.position.copy(S.spots[R.at].p); scene.add(j); S.found = j; j.userData.lit = true;
          C.burst(scene, j.position.clone().add(V(0, 0.6, 0)), { color: "#ffe68a", n: 50, speed: 5 });
          return GAME.say([["isla", "Found one! Now let's spell it home!"]]);
        });
      });
    };
  }

  // ---------------------------------------------------------------- re-light an old world (sky colours, sun, fog)
  function relight(W, o) {
    W.scene.traverse(function (x) {
      if (x.material && x.material.uniforms && x.material.uniforms.top) {
        var u = x.material.uniforms; ["top", "mid", "bot"].forEach(function (k, i) { if (o[k]) { u[k].value.set(o[k]); if (x.userData.skyC) x.userData.skyC[i].set(o[k]); } });
        if (o.stars != null) u.stars.value = o.stars; if (o.sunSize != null) u.sunSize.value = o.sunSize; if (o.sunDir) u.sunDir.value.copy(o.sunDir).normalize();
      }
      if (x.isHemisphereLight && o.hemi != null) { x.intensity = o.hemi; x.userData.vivI = o.hemi; if (o.hemiC) { x.color.set(o.hemiC); if (x.userData.vivC) x.userData.vivC.set(o.hemiC); } }
      if (x.isDirectionalLight && o.sunI != null) { x.intensity = o.sunI; x.userData.vivI = o.sunI; if (o.sunC) { x.color.set(o.sunC); if (x.userData.vivC) x.userData.vivC.set(o.sunC); } }
    });
    if (o.fog) { W.scene.fog.color.set(o.fog); if (W.scene.userData.fogC) W.scene.userData.fogC.set(o.fog); if (o.fogFar) W.scene.fog.far = o.fogFar; }
    if (o.env) W.scene.environment = C.envFrom(o.env[0], o.env[1], o.env[2]);
    W.vivid.set(1);
  }
  // wrap a world from the first game so it works with this game's kit
  function legacy(id, fn) {
    KIT.register(id, function () {
      var W = LEGACY.BUILDERS[id]();
      if (W.reset) W.reset();
      W.vivOverride = 1; W.vivid.set(1);
      W.blocked = function (x, z, pad) { if (!W.walkable(x, z)) return true; for (var i = 0; i < W.obstacles.length; i++) { var o = W.obstacles[i], dx = x - o.x, dz = z - o.z; if (o.w) { if (Math.abs(dx) < o.w / 2 + (pad || 0.4) && Math.abs(dz) < o.d / 2 + (pad || 0.4)) return true; } else if (dx * dx + dz * dz < (o.r + (pad || 0.4)) * (o.r + (pad || 0.4))) return true; } return false; };
      fn(W);
      return W;
    });
  }

  return { relight: relight, legacy: legacy, catchSetup: catchSetup, catchChoose: catchChoose, spawn: spawn, update: update, hits: hits, jumblies: jumblies, whackChoose: whackChoose, pop: pop, flowers: flowers, butterflies: butterflies, birds: birds, clouds: clouds, garden: garden, iconTex: iconTex };
})();
