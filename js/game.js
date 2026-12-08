// ============================================================================
//  ISLA AND THE GREAT JUMBLE — THE GAME
//  Title screen, saving, exploring each world with the team (which grows as
//  the story goes), the loose letters, hidden souvenir hats, the spelling
//  challenges (with stars, story choices, knots and catches), and the story
//  flow between worlds.
// ============================================================================
window.GAME = (function () {
  var C = CORE, T = THREE, cam = C.camera, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function $(id) { return document.getElementById(id); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var NW = STORY.WORLDS.length;

  // ---------------------------------------------------------------- settings + progress
  var DEF = { one: 34, two: 33, three: 33, flash: 3, showCount: false, voice: false, music: true, sfx: true, quality: "high", clues: true };
  var S = Object.assign({}, DEF, load("isla10-settings", {}));
  function fresh() { return { world: 0, unlocked: 0, letters: [], stage: 0, introSeen: false, done: false, seen: [], stars: {}, hats: [], hat: null, quests: {} }; }
  var P = Object.assign(fresh(), load("isla10-progress", {}));
  if (!P.quests) P.quests = {};
  function saveS() { save("isla10-settings", S); }
  function saveP() { save("isla10-progress", P); }
  AUDIO.on.music = S.music; AUDIO.on.sfx = S.sfx;
  function SD() { return WD.stages[P.stage || 0]; }
  function SW() { return W.stages[P.stage || 0]; }
  function totalStars() { return Object.keys(P.stars).reduce(function (s, k) { return s + P.stars[k]; }, 0); }

  // ---------------------------------------------------------------- the 2027 district words (js/block.js)
  // From Slumber Hill on, every challenge spells block-1 words. The challenges that are
  // left share the words Isla hasn't spelled yet, so the last one finishes the block.
  var BLOCK_FROM = STORY.WORLDS.map(function (w) { return w.id; }).indexOf("slumber");
  function inBlock() { return !!window.BLOCK && !P.done && P.world >= BLOCK_FROM; }
  function shuffleA(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function beatsAhead() {   // story-beat words in scenes Isla hasn't reached yet
    var out = {};
    for (var wi = P.world; wi < NW; wi++) {
      var w = STORY.WORLDS[wi], lines = wi > P.world ? (w.arrive || []).slice() : [];
      w.stages.forEach(function (st, si) { if (wi > P.world || si >= (P.stage || 0)) lines = lines.concat(st.start || [], st.after || []); });
      lines.forEach(function (L) { if (L[0] === "!") out[L[1]] = true; });
    }
    return out;
  }
  function blockLeft() { var sn = SPELL.seen(), ah = beatsAhead(); return BLOCK.order.filter(function (w) { return !sn[w] && !ah[w]; }); }
  function challengesLeft() { var n = 0; for (var wi = P.world; wi < NW; wi++) n += STORY.WORLDS[wi].stages.length - (wi === P.world ? (P.stage || 0) : 0); return Math.max(1, n); }
  function blockWords() {
    var pool = blockLeft(), left = challengesLeft();
    var out = pool.slice(0, left <= 1 ? pool.length : Math.ceil(pool.length / left));
    if (out.length < 12) out = out.concat(shuffleA(BLOCK.order.filter(function (w) { return out.indexOf(w) < 0; })).slice(0, 12 - out.length));   // all spelled: practice
    return out;
  }
  function blockFew(n) { var pool = blockLeft(); return pool.length >= n ? pool.slice(pool.length - n) : pool.concat(shuffleA(BLOCK.order.slice()).filter(function (w) { return pool.indexOf(w) < 0; }).slice(0, n - pool.length)); }
  window.__block = { words: blockWords, left: blockLeft, challenges: challengesLeft, ahead: beatsAhead };

  // ---------------------------------------------------------------- Isla and the team
  var isla = CHARS.buildIsla();
  var M = CAST.build();
  var ALL = Object.keys(M);
  var FLYY = { zero: 1.25 };
  var members = [];   // who's with Isla right now
  var wideSlots = false;   // in a challenge the team spreads out to the sides, out of the camera's way
  function slotOf(n) {
    if (wideSlots) { var k = Math.floor(n / 2); return [(n % 2 ? 1 : -1) * (1.5 + k * 1.15), 0.4 - k * 0.45]; }
    var row = Math.floor(n / 4), col = n % 4;
    var side = [-1.5, 1.6, -2.9, 3.0][col] + (row % 2 ? 0.5 : 0), back = -0.6 - row * 1.5;
    return [side, back];
  }
  function slotPos(id, at, face) {
    var n = members.indexOf(id), s = slotOf(n < 0 ? 0 : n), c = Math.cos(face), sn = Math.sin(face);
    return V(at.x + s[0] * c + s[1] * sn, at.y, at.z - s[0] * sn + s[1] * c);
  }
  function placeTeam(scene, at, face, ground, list) {
    members = (list || members).slice();
    ALL.forEach(function (id) {
      var f = M[id];
      if (members.indexOf(id) < 0) { if (f.parent) f.parent.remove(f); f.visible = false; return; }
      scene.add(f); f.visible = true;
      var p = slotPos(id, at, face); if (ground) p.y = ground(p.x, p.z); p.y += FLYY[id] || 0;
      f.position.copy(p); f.rotation.set(0, face, 0); f.userData.mode = "idle";
    });
  }
  function tickTeam(dt) { ALL.forEach(function (id) { var f = M[id]; if (f.visible && f.parent) CAST.animate(f, dt); }); }
  // someone new joins the team: a burst of sparkles and a little banner
  function joinFx(newIds) {
    newIds.forEach(function (id, k) {
      setTimeout(function () {
        var f = M[id]; if (!f.parent) return;
        C.burst(f.parent, f.position.clone().add(V(0, 1, 0)), { color: STORY.COLORS[id] || "#ffe68a", n: 70, speed: 6 });
        toast("<b>" + STORY.NAMES[id] + "</b> joined the team!", STORY.COLORS[id]); AUDIO.sfx("collect");
      }, 400 + k * 900);
    });
  }
  function setMembers(list, scene, announce) {
    var before = members.slice(); list = list || [];
    placeTeam(scene, isla.position, isla.rotation.y, W ? W.heightAt : null, list);
    if (announce) joinFx(list.filter(function (id) { return before.indexOf(id) < 0; }));
  }

  // ---------------------------------------------------------------- the title scene
  var title = (function () {
    var scene = new T.Scene();
    scene.fog = new T.Fog("#ffd8ec", 50, 170);
    var sky = C.sky({ top: "#7ab8ff", mid: "#ffc8e8", bot: "#fff0c8", sunDir: V(0.4, 0.25, -1), sun: "#fff4c8", sunSize: 1.2, clouds: 0.55, cloudCol: "#fff4fa" });
    scene.add(sky);
    scene.environment = C.envFrom("#a8d0ff", "#ffd0e8", "#c8a8c8");
    C.lights(scene, { sky: "#fff4f8", ground: "#c8a0c8", hemi: 0.85, sun: "#fff0e0", sunI: 1.5, sunPos: V(-8, 14, 10), shadowR: 14 });
    // a floating island of candy meadow
    var island = new T.Group(); scene.add(island);
    var top = C.terrain(20, 64, function (x, z) { var d = Math.hypot(x, z); return d > 7.5 ? -Math.pow(d - 7.5, 1.3) * 1.5 : (C.fbm(x * 0.35, z * 0.35, 3) - 0.5) * 0.35; }, function (x, z, y) { return y < -0.4 ? "#e8a8c8" : C.noise(x * 2, z * 2) > 0.5 ? "#8ee07a" : "#7ad470"; });
    island.add(top);
    var under = C.mesh(new T.ConeGeometry(7.6, 7, 14, 3), C.std("#f4b8d4", { flat: true }), 0, -3.9, 0); under.rotation.x = Math.PI; island.add(under);
    // icing drips round the island's edge
    for (var i = 0; i < 26; i++) { var a = i / 26 * Math.PI * 2, dp = C.mesh(C.sphere(0.35 + (i % 3) * 0.12, 10, 8), C.std("#ffffff", { r: 0.4 }), Math.cos(a) * 7.5, -0.5 - (i % 3) * 0.25, Math.sin(a) * 7.5); dp.scale.y = 1.8; island.add(dp); }
    var B = KIT.Batch({ r: 0.75 }), rr = C.rng(11);
    SWEET.lollipopTree(B, -5.2, 0, -2.6, 1.05, "#ff7ab0", "#ffffff"); SWEET.lollipopTree(B, 5.4, 0, -3.4, 0.9, "#7ab8ff", "#ffffff");
    SWEET.flossTree(B, -3.4, 0, -5.2, 0.9, "#ffc0e0", rr); SWEET.flossTree(B, 3.6, 0, -5.4, 0.8, "#c8f0b8", rr);
    SWEET.mushroom(B, 4.2, 0, 1.6, 0.9, "#ff5a7a"); SWEET.mushroom(B, -4.6, 0, 1.4, 0.7, "#a87aff");
    SWEET.gumdrop(B, -2.4, 0, 3.2, 0.9, "#ffd84a"); SWEET.gumdrop(B, 2.6, 0, 3.6, 0.7, "#7ae0a0"); SWEET.gumdrop(B, -6, 0, -0.4, 0.8, "#5ab8ff");
    SWEET.canePost(B, 6.2, 0, 0.6, 2.2); SWEET.canePost(B, -6.6, 0, 2.6, 2.0, "#7ab8ff");
    island.add(B.build());
    island.add(SWEET.flowerField({ n: 260, x0: -7, x1: 7, z0: -7, z1: 7, inside: function (x, z) { var d = Math.hypot(x, z); return d < 7 && d > 1.6; }, seed: 4 }));
    var gr = C.grass({ n: 500, x0: -7, x1: 7, z0: -7, z1: 7, inside: function (x, z) { return Math.hypot(x, z) < 7.2; }, colors: ["#7ad470", "#9ae88a", "#b8f0a0"], h: 0.32, seed: 3 }); island.add(gr);
    // a little candy cottage behind
    var cot = SWEET.house({ w: 4.4, d: 3.4, h: 2.8, wall: "#fff0f6", roof: "#ff7ab0", roofKind: "gable", door: "#a87aff", awning: ["#ff7ab0", "#ffffff"], chimney: "#ffd0e0" }); cot.position.set(0.6, 0, -6.2); cot.scale.setScalar(0.75); island.add(cot);
    // the swirling portal ring hanging in the sky behind them
    var portal = new T.Group(); portal.position.set(-7, 6.5, -14); scene.add(portal);
    var ringM = new T.MeshStandardMaterial({ color: "#ff7ab0", emissive: "#ff4a9a", emissiveIntensity: 0.8, roughness: 0.3 });
    portal.add(new T.Mesh(new T.TorusGeometry(3.2, 0.28, 16, 64), ringM));
    var swirlTex = KIT.paint(256, 256, function (g, w, h) { var cols = ["#ff7ab0", "#ffd84a", "#7ae0c0", "#7ab8ff", "#c8a8ff"]; for (var k = 0; k < 60; k++) { g.strokeStyle = cols[k % 5]; g.globalAlpha = 0.5; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 4 + k * 2, k * 0.5, k * 0.5 + 2.2); g.stroke(); } });
    var swirl = new T.Mesh(new T.CircleGeometry(3.0, 48), new T.MeshBasicMaterial({ map: swirlTex, transparent: true, opacity: 0.85, depthWrite: false })); portal.add(swirl);
    var pglow = C.glowSprite("#ff9ad0", 11, 0.55); portal.add(pglow);
    // balloons and sprinkles drifting by
    var drift = [];
    for (i = 0; i < 12; i++) { var bl = SWEET.balloon(SWEET.BRIGHT[i % 8], 1.2); bl.position.set(C.rand(-18, 18), C.rand(-4, 6), C.rand(-22, -6)); bl.userData.y = bl.position.y; bl.userData.ph = Math.random() * 6; bl.scale.setScalar(C.rand(0.7, 1.2)); scene.add(bl); drift.push(bl); }
    var spr = C.field({ n: 160, r: 16, y0: -4, y1: 10, size: 0.28, color: "#ffffff", wander: 0.5, pulse: true }); scene.add(spr);
    var clouds = []; for (i = 0; i < 6; i++) { var cl = SWEET.cloud(C.rand(1.2, 2.2), "#ffffff"); cl.position.set(C.rand(-30, 30), C.rand(-6, 10), C.rand(-40, -18)); scene.add(cl); clouds.push(cl); }
    var t = 0;
    return {
      scene: scene,
      enter: function () {
        scene.add(isla); isla.position.set(0, 0, 0.8); isla.rotation.set(0, 0.3, 0); isla.userData.mode = "idle"; isla.visible = true;
        members = ["mischa", "biscuit", "puff"];
        placeTeam(scene, V(0, 0, 0.8), 0.3, null, members);
        C.setLook({ bloom: 0.45, vig: 0.3, thr: 0.95 });
      },
      tick: function (dt) {
        t += dt; sky.userData.tick(t); spr.userData.tick(t, dt); C.tickWind(t);
        var bob = Math.sin(t * 0.6) * 0.2; island.position.y = bob;
        isla.position.y = bob; isla.userData.mode = (t % 9) > 7.6 ? "wave" : "idle";
        members.forEach(function (id) { M[id].position.y = bob + (FLYY[id] || 0); M[id].userData.mode = id === "mischa" && (t % 11) > 9 ? "cheer" : M[id].userData.mode === "cheer" ? "idle" : M[id].userData.mode; });
        swirl.rotation.z = -t * 1.4; portal.rotation.y = Math.sin(t * 0.3) * 0.2; pglow.material.opacity = 0.45 + Math.sin(t * 2) * 0.1;
        drift.forEach(function (d) { d.position.y = d.userData.y + Math.sin(t * 0.5 + d.userData.ph) * 0.8; d.rotation.z = Math.sin(t * 0.7 + d.userData.ph) * 0.1; });
        clouds.forEach(function (c, k) { c.position.x = ((c.position.x + dt * (0.6 + k * 0.1) + 40) % 80) - 40; });
        CHARS.animIsla(isla, dt); tickTeam(dt);
        var wide = cam.aspect < 1 ? 1.6 : 1, side = cam.aspect > 1.2 ? 1 : 0;
        cam.position.set(Math.sin(t * 0.07) * 2 - 4.2 * side, 2.8, 11.5 * wide);
        cam.lookAt(-3.4 * side, 1.6, 0);
      },
    };
  })();

  // ---------------------------------------------------------------- portraits for the dialog box
  var portraits = {};
  function makePortraits() {
    var r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(160, 160); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping;
    function shot(obj, camPos, look) {
      var sc = new T.Scene(); sc.add(new T.HemisphereLight("#ffffff", "#7a6a9a", 1.0));
      var d = new T.DirectionalLight("#fff4e0", 1.2); d.position.set(2, 3, 4); sc.add(d);
      var par = obj.parent, pos = obj.position.clone(), rot = obj.rotation.clone(), vis = obj.visible;
      sc.add(obj); obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); obj.visible = true; obj.updateMatrixWorld(true);
      var c = new T.PerspectiveCamera(30, 1, 0.05, 100); c.position.copy(camPos); c.lookAt(look);
      r.setClearColor(0x000000, 0); r.render(sc, c);
      sc.remove(obj); if (par) par.add(obj); obj.position.copy(pos); obj.rotation.copy(rot); obj.visible = vis;
      return r.domElement.toDataURL("image/png");
    }
    function face(o, h, dist) { var s = o.scale.x; if (o.userData.parts.openMouth) { o.userData.parts.openMouth.visible = true; o.userData.parts.mouth.visible = false; } var u = shot(o, V(0.3 * s, h * s, dist * s), V(0, (h - 0.12) * s, 0)); if (o.userData.parts.openMouth) { o.userData.parts.openMouth.visible = false; o.userData.parts.mouth.visible = true; } return u; }
    function cat(o, flip) { var s = o.scale.x; return shot(o, V((flip ? -0.2 : 0.2) * s, 0.62 * s, 0.95 * s), V(0, 0.55 * s, 0.25 * s)); }
    portraits.isla = face(CHARS.buildIsla(), 1.5, 1.7);
    function crit(o) { return shot(o, V(0.12, 0.88 * o.scale.x, 1.55 * o.scale.x), V(0, 0.82 * o.scale.x, 0)); }
    portraits.mischa = shot(M.mischa, V(0.15, 0.92, 1.55), V(0, 0.86, 0));
    portraits.biscuit = crit(M.biscuit); portraits.puff = shot(M.puff, V(0.12, 1.05, 1.6), V(0, 1.02, 0));
    portraits.snooze = shot(CAST.buildSnooze(), V(0.2, 0.55, 1.6), V(0, 0.42, 0));
    portraits.twinkle = shot(M.twinkle, V(0, 0.95, 1.4), V(0, 0.92, 0)); portraits.glimmer = shot(CAST.buildStar("#ffa8d8", "#a87aff"), V(0, 0.95, 1.4), V(0, 0.92, 0));
    portraits.ferdinand = crit(CAST.critter(CAST.PEOPLE.ferdinand));
    var sc = CAST.buildScribbler(3); portraits.scribbler = shot(sc, V(0.1, 0.6, 1.5), V(0, 0.55, 0));
    var gd = CAST.buildGrudge(); gd.userData.parts.pages.forEach(function (p) { p.visible = false; }); portraits.grudge = shot(gd, V(0, 5.6, 9), V(0, 5.3, 0));
    portraits.mom = face(TEAM.buildPerson({ hair: "wavy", hairColor: "#5a3a22", top: "#c84a6a", eyes: "#4a6a3a" }), 1.45, 1.9);
    portraits.dad = face(TEAM.buildPerson({ hair: "messy", hairColor: "#4a3020", top: "#3a6a9a", glasses: "#2a2a2a", eyes: "#4a3a2a" }), 1.45, 1.9);
    // NPCs get their portrait taken when their world is first built
    GAME_NPC_SHOT = function (id, obj, d) {
      if (portraits[id]) return;
      if (d.critter) { var cs = obj.scale.x; portraits[id] = shot(obj, V(0.12 * cs, 0.88 * cs, 1.55 * cs), V(0, 0.82 * cs, 0)); }
      else if (d.builder === "snooze") portraits[id] = shot(obj, V(0.2, 0.55, 1.6), V(0, 0.42, 0));
      else if (d.builder === "star") portraits[id] = shot(obj, V(0, 0.95, 1.4), V(0, 0.92, 0));
      else portraits[id] = face(obj, 1.45, 1.9);
    };
  }
  var GAME_NPC_SHOT = null;


  // ---------------------------------------------------------------- dialog (and story choices)
  var dialogQ = null;
  function say(lines) {
    return new Promise(function (res) {
      var i = 0, box = $("dialog");
      function show() {
        if (i >= lines.length) { box.classList.remove("on"); dialogQ = null; setTimeout(res, 150); return; }
        var L = lines[i];
        if (L[0] === "?") { box.classList.remove("on"); dialogQ = null; return choose(L).then(function () { i++; show(); }); }
        if (L[0] === "!" && L.spelled) { box.classList.remove("on"); dialogQ = null; L.spelled = false; return beatSpell(L[1], L[4]).then(function () { i++; show(); }); }
        if (L[0] === "!") L.spelled = true;
        var who = L[0] === "!" ? L[2] : L[0], text = L[0] === "!" ? L[3] : L[1];
        $("dlgPic").src = portraits[who] || portraits.isla; $("dlgPic").className = "pic " + who;
        $("dlgName").textContent = STORY.NAMES[who] || who;
        $("dlgText").innerHTML = beeHTML(text) + (L[0] === "!" ? '<span class="beatTag">✎ Spell it!</span>' : "");
        box.className = "dialog on " + who;
        box.querySelector(".dlgin").style.animation = "none"; void box.offsetWidth; box.querySelector(".dlgin").style.animation = "";
        AUDIO.sfx("tap");
        dialogQ = function () { if (L[0] !== "!") i++; show(); };
      }
      show();
    });
  }
  // a story beat: one word from the scene, spelled right there in the middle of the story
  function beatSpell(word, goal) {
    var was = document.body.className, cine = mode === "cine";
    if (!cine) document.body.className = "challenge";
    AUDIO.sfx("choice");
    return SPELL.run({ settings: S, words: [word], title: "A word from the story", goal: goal || "Spell this word from the story!", type: "puzzle", doneText: "Perfect!",
      onCorrect: function () { AUDIO.sfx("star"); return C.wait(0.3); }, onMiss: function () { return C.wait(0.3); } }).then(function () { document.body.className = was; });
  }
  $("dialog").addEventListener("pointerdown", function (e) { e.preventDefault(); if (dialogQ) dialogQ(); });
  // a choice: show the options; a wrong choice plays out, then asks again
  function choose(L) {
    return new Promise(function (res) {
      var box = $("choice");
      function ask() {
        $("chQ").innerHTML = beeHTML(L[1]); var list = $("chList"); list.innerHTML = "";
        L[2].forEach(function (opt) {
          var b = document.createElement("button"); b.className = "btn"; b.innerHTML = beeHTML(opt[0]);
          b.onclick = function () {
            AUDIO.sfx("choice"); box.classList.remove("on");
            say(opt[1]).then(function () { if (opt[2]) res(); else ask(); });
          };
          list.appendChild(b);
        });
        box.classList.add("on");
        if (window.__autoSpell) setTimeout(function () { var k = L[2].findIndex(function (o) { return o[2]; }); list.children[k].onclick(); }, 30);
      }
      ask();
    });
  }
  var toastT = null;
  function toast(html, color, secs) {
    var el = $("toast"); el.innerHTML = html; el.style.setProperty("--tc", color || "#ffd36b");
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, (secs || 3.2) * 1000);
  }

  // ---------------------------------------------------------------- tapping things in a challenge
  var pickState = null;
  function pick(meshes, prompt, ans) {
    return new Promise(function (res) {
      document.body.classList.add("picking"); SPELL.setMsg(prompt, "go"); $("pickMsg").textContent = prompt;
      pickState = { meshes: meshes, res: function (k) { document.body.classList.remove("picking"); pickState = null; res(k); } };
      if (window.__autoSpell) setTimeout(function () { if (pickState) { pickState.res(ans || 0); } }, 40);
    });
  }

  // ---------------------------------------------------------------- state
  var mode = "boot", W = null, WD = null, letters = [], beacon = null, target = null, marker = null, holding = false, hatItem = null;
  var camLook = V(), camPos = V(), shake = 0, keys = {}, notYetShown = false, busy = false, trail = [], encCam = null;
  function show(id, on) { $(id).classList.toggle("on", !!on); }
  function goTitle() {
    wideSlots = false; mode = "title"; SPELL.abort(); document.body.classList.remove("picking");
    title.enter(); document.body.className = "title"; updateTitleButtons(); AUDIO.play("title");
  }
  // the Word Tracker: the district block first, then the school list; gold once spelled
  function drawWords() {
    var sn = SPELL.seen(), box = $("wordList"); box.innerHTML = "";
    var B = window.BLOCK, groups = [];
    if (B) groups.push({ title: "2027 District List · Block " + B.id, tiers: { one: B.one, two: B.two, three: B.three } });
    groups.push({ title: "School Spelling Bee List", tiers: { one: TIERS.one.filter(function (w) { return !B || !B.has[w]; }), two: TIERS.two.filter(function (w) { return !B || !B.has[w]; }), three: TIERS.three.filter(function (w) { return !B || !B.has[w]; }) } });
    var sums = [];
    groups.forEach(function (G) {
      var gt = document.createElement("h2"); gt.textContent = G.title; gt.style.cssText = "margin:14px 0 4px;font-size:1.15em"; box.appendChild(gt);
      var gotAll = 0, nAll = 0;
      ["one", "two", "three"].forEach(function (k) {
        var list = G.tiers[k], got = list.filter(function (w) { return sn[w]; }).length; gotAll += got; nAll += list.length;
        var h = document.createElement("h3"); h.textContent = TIER_NAMES[k] + " · " + got + " of " + list.length; box.appendChild(h);
        var bar = document.createElement("div"); bar.className = "bar"; bar.innerHTML = '<i style="width:' + (got / Math.max(1, list.length) * 100) + '%"></i>'; box.appendChild(bar);
        var wl = document.createElement("div"); wl.className = "wl";
        list.slice().sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); }).forEach(function (w) { var sp = document.createElement("span"); sp.textContent = w; if (sn[w]) sp.className = "got"; wl.appendChild(sp); });
        box.appendChild(wl);
      });
      sums.push(G.title.split(" · ")[0].replace("2027 ", "") + ": " + gotAll + " of " + nAll);
    });
    $("wordSum").textContent = sums.join("  ·  ") + " spelled.";
  }
  function updateTitleButtons() {
    var sn0 = SPELL.seen(), bl = window.BLOCK ? BLOCK.order : WORDS; $("wordCount").textContent = bl.filter(function (w) { return sn0[w]; }).length + " / " + bl.length;
    var isNew = !P.introSeen && P.world === 0 && !P.letters.length;
    $("btnStartMain").textContent = isNew ? "Begin the Adventure" : P.done ? "Play Again" : "Continue";
    var wd = STORY.WORLDS[P.world];
    $("btnStartSub").textContent = isNew ? "" : P.done ? "Every world is back together!" : (wd.finale ? "Finale: " : "Chapter " + wd.num + ": ") + wd.name;
    $("btnNew").style.display = isNew ? "none" : "";
    $("starCount").textContent = totalStars() + " ★";
  }

  // ---------------------------------------------------------------- loading a world
  function enterWorld(idx, arriving) {
    WD = STORY.WORLDS[idx]; P.world = idx; saveP();
    $("loading").classList.add("on");
    return new Promise(function (res) { setTimeout(res, 60); }).then(function () {
      if (W && W.leave) W.leave();
      W = KIT.get(WD.world || WD.id); bindSet();
      $("loading").classList.remove("on");
      W.scene.add(isla); isla.visible = true; isla.scale.setScalar(1);
      CAST.wearHat(isla, P.hat);
      isla.position.set(W.spawn.x, W.heightAt(W.spawn.x, W.spawn.z), W.spawn.z);
      isla.rotation.set(0, W.spawn.face, 0); isla.userData.mode = "idle";
      target = null; encCam = null; trail = [];
      if (W.reset) W.reset();
      if (P.stage >= W.stages.length) P.stage = 0;
      W.stages.forEach(function (st, k) { if (st.reset) st.reset(); if (k < P.stage && st.done) st.done(); });
      if (W.setStage) W.setStage(P.stage);
      placeTeam(W.scene, isla.position, W.spawn.face, W.heightAt, SD().team || []);
      buildLetters(); buildHat(); setupNpcs(); buildQuestItems();
      W.vivid.set(vivBase());
      C.setLook(W.look || {});
      snapCam();
      document.body.className = "explore";
      $("hudWorld").textContent = WD.name;
      hudNum(); drawSlots();
      mode = "explore";
      AUDIO.play(WD.music);
      notYetShown = false;
      return CINE.fade(0, 0.9);
    }).then(function () {
      if (arriving && WD.arrive) { busy = true; return say(WD.arrive).then(function () { busy = false; hint(true); }); }
      hint(true);
    });
  }
  function vivBase() { return W.vivOverride != null ? W.vivOverride : Math.min(1, 0.45 + P.letters.length * 0.06 + (P.stage || 0) * 0.12); }
  function hudNum() {
    var n = WD.stages.length;
    $("hudNum").textContent = (WD.finale ? "Finale" : "Chapter " + WD.num + " of " + (NW - 1)) + "  ·  Challenge " + Math.min(n, (P.stage || 0) + 1) + " of " + n;
  }
  function camOffset() { var portrait = cam.aspect < 1; return V(0, portrait ? 10.5 : 7.4, portrait ? 13 : 10.5); }
  // keep scenery (a tree line, a wall) from hiding Isla: if something solid sits between
  // her and the camera, the camera slides in closer until she's in view again
  var solids = null, solidsW = null, camN = 0, camHit = 1, rayc = new T.Raycaster();
  function camClear(at, want, now) {
    if (solidsW !== W) {
      solidsW = W; solids = [];
      var sz = new T.Vector3(), bx = new T.Box3();
      W.scene.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || !o.material || o.material.transparent || o.material.visible === false || !o.castShadow) return;
        if (bx.setFromObject(o).getSize(sz).length() < 3) return;
        solids.push(o);
      });
    }
    if (now || ++camN % 4 === 0) {
      var head = at.clone().add(V(0, 1.4, 0)), d = want.clone().sub(head), L = d.length(); d.normalize();
      rayc.set(head, d); rayc.far = L;
      var hit = 1;
      try { var h = rayc.intersectObjects(solids.filter(function (o) { return o.visible && o.parent; }), false)[0]; if (h && h.distance > 0.8) hit = Math.max(0.28, (h.distance - 0.7) / L); } catch (e) {}
      camHit = now ? hit : (hit < camHit ? hit : C.lerp(camHit, hit, 0.35));
    }
    if (camHit >= 0.999) return want;
    var hd = at.clone().add(V(0, 1.4, 0));
    return hd.add(want.clone().sub(hd).multiplyScalar(camHit)).add(V(0, (1 - camHit) * 1.6, 0));
  }
  function snapCam() {
    camLook.copy(isla.position).add(V(0, 1.2, -3.4));
    camPos.copy(camClear(isla.position, isla.position.clone().add(camOffset()), true));
    cam.position.copy(camPos); cam.lookAt(camLook);
  }

  // a pickup spot that ended up inside a house, a wall or off the walkable ground moves to the nearest open ground
  function reach(s) {
    if (!W.blocked(s[0], s[1], 0.7)) return s;
    for (var r = 0.5; r <= 16; r += 0.5) for (var a = 0; a < 24; a++) {
      var x = s[0] + Math.cos(a / 24 * Math.PI * 2) * r, z = s[1] + Math.sin(a / 24 * Math.PI * 2) * r;
      if (!W.blocked(x, z, 0.7)) return [x, z];
    }
    return s;
  }
  // ---------------------------------------------------------------- loose letters (threads with letters on them)
  function buildLetters() {
    letters.forEach(function (L) { W.scene.remove(L.g); }); letters = [];
    if (beacon) { W.scene.remove(beacon); beacon = null; }
    WD.letters.split("").forEach(function (ch, i) {
      if (P.letters.indexOf(i) >= 0) return;
      var s = reach(W.letterSpots[i]), y = W.heightAt(s[0], s[1]);
      var g = new T.Group(); g.position.set(s[0], y, s[1]);
      var spr = C.letterSprite(ch, "#ffe68a", 1.5); spr.position.y = 1.7; g.add(spr);
      var glow = C.glowSprite(WD.color, 3.2, 0.7); glow.position.y = 1.7; g.add(glow);
      // a little loose thread spiralling around the letter
      var pts = []; for (var k = 0; k <= 30; k++) { var a = k / 30 * Math.PI * 5; pts.push(V(Math.cos(a) * 0.7, 0.3 + k / 30 * 2.6, Math.sin(a) * 0.7)); }
      var th = C.thread(pts, WD.color, { r: 0.02, op: 0.85 }); g.add(th);
      var ring = new T.Mesh(new T.RingGeometry(0.8, 1.0, 40), new T.MeshBasicMaterial({ color: "#ffe68a", transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; g.add(ring);
      W.scene.add(g);
      letters.push({ i: i, ch: ch, g: g, spr: spr, glow: glow, ring: ring, th: th });
    });
    refreshBeacon();
  }
  function gated() { return SD().gate && P.letters.length < WD.letters.length; }
  function refreshBeacon() { if (beacon) { W.scene.remove(beacon); beacon = null; } if (!gated()) makeBeacon(); }
  function makeBeacon() {
    var g = new T.Group(), s = SW().spot; g.position.set(s.x, W.heightAt(s.x, s.z), s.z);
    var bm = new T.Mesh(new T.CylinderGeometry(0.9, 1.4, 30, 20, 1, true), new T.MeshBasicMaterial({ color: WD.color, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    bm.position.y = 15; g.add(bm);
    var ring = new T.Mesh(new T.RingGeometry(1.4, 1.8, 48), new T.MeshBasicMaterial({ color: WD.color, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.1; g.add(ring);
    g.userData.ring = ring; g.userData.beam = bm;
    W.scene.add(g); beacon = g;
  }
  // the festival letters, in order; finding the last one spells the chapter's Festival word
  function drawSlots() {
    var box = $("slots"); box.innerHTML = "";
    var all = P.letters.length >= WD.letters.length, order = WD.letters.split("").map(function (c, i) { return i; });
    order.forEach(function (i) {
      var ch = WD.letters[i], got = P.letters.indexOf(i) >= 0;
      var sp = document.createElement("span"); sp.className = "slot" + (got ? " got" : "") + (all ? " solved" : "");
      sp.textContent = got ? ch : ""; sp.id = "slot" + i; box.appendChild(sp);
    });
    var hat = CAST.HATS.filter(function (h) { return h.world === WD.id; })[0];
    $("hudHat").textContent = hat ? (P.hats.indexOf(hat.id) >= 0 ? "Souvenir found ✓" : "A souvenir is hidden here...") : "";
    drawQuestHud();
  }
  function collect(L) {
    letters.splice(letters.indexOf(L), 1);
    P.letters.push(L.i); saveP(); AUDIO.sfx("collect");
    C.burst(W.scene, L.g.position.clone().add(V(0, 1.7, 0)), { color: "#ffe68a", n: 90, speed: 9 });
    var sp = L.g.position.clone().add(V(0, 1.7, 0)).project(cam);
    var fx = document.createElement("div"); fx.className = "flyLetter"; fx.textContent = L.ch;
    fx.style.left = ((sp.x + 1) / 2 * innerWidth) + "px"; fx.style.top = ((1 - sp.y) / 2 * innerHeight) + "px";
    document.body.appendChild(fx);
    var slot = $("slot" + L.i).getBoundingClientRect();
    requestAnimationFrame(function () { fx.style.left = (slot.left + slot.width / 2) + "px"; fx.style.top = (slot.top + slot.height / 2) + "px"; fx.style.transform = "translate(-50%,-50%) scale(0.5)"; });
    setTimeout(function () { fx.remove(); drawSlots(); var sl = $("slot" + L.i); if (sl) sl.classList.add("pop"); if (P.letters.length >= WD.letters.length) { AUDIO.sfx("fanfare"); toast("The festival letters spell <b>" + WD.letters + "</b>!", WD.color); } }, 850);
    W.scene.remove(L.g);
    var to = vivBase(), from = to - 0.06;
    C.tween(1.5, function (k) { W.vivid.set(C.lerp(from, to, k)); });
    if (P.letters.length >= WD.letters.length) setTimeout(function () { refreshBeacon(); if (!SD().gate) return; busy = true; target = null; say(WD.gotAll).then(function () { busy = false; }); }, 1100);
  }
  // a souvenir hat, hidden somewhere off the path
  function buildHat() {
    if (hatItem) { W.scene.remove(hatItem); hatItem = null; }
    var h = CAST.HATS.filter(function (x) { return x.world === WD.id; })[0];
    if (!h || !W.hatSpot || P.hats.indexOf(h.id) >= 0) return;
    var g = new T.Group(), s = reach(W.hatSpot); g.position.set(s[0], W.heightAt(s[0], s[1]), s[1]);
    var hm = CAST.buildHat(h.id); hm.position.y = 0.6; hm.scale.setScalar(1.3); g.add(hm);
    var gl = C.glowSprite("#ff7ab8", 2.4, 0.55); gl.position.y = 1; g.add(gl);
    g.userData = { hat: h, hm: hm };
    W.scene.add(g); hatItem = g;
  }
  function grabHat() {
    var h = hatItem.userData.hat; W.scene.remove(hatItem); hatItem = null;
    P.hats.push(h.id); saveP(); AUDIO.sfx("star"); drawSlots();
    C.burst(W.scene, isla.position.clone().add(V(0, 1.5, 0)), { color: "#ff7ab8", n: 90, speed: 7 });
    busy = true; target = null;
    say([["mischa", "Ooh, a souvenir! The " + h.name + ", from " + h.from + ". It's yours now. Finders keepers. That's the villain code. You can wear it from the Wardrobe on the title screen."]]).then(function () { busy = false; });
  }

  // ---------------------------------------------------------------- NPCs and side quests
  function setupNpcs() {
    W.npcsBy = W.npcsBy || {};
    Object.keys(W.npcsBy).forEach(function (k) { W.npcsBy[k].forEach(function (n) { n.obj.visible = n.icon.visible = k === WD.id; }); });
    if (!W.npcsBy[WD.id]) {
      W.npcs = null; LIFE.spawn(W, STORY.NPCS[WD.id] || []); W.npcsBy[WD.id] = W.npcs;
      W.npcs.forEach(function (n) { if (GAME_NPC_SHOT) GAME_NPC_SHOT(n.d.id, n.obj, n.d); });
    }
    W.npcs = W.npcsBy[WD.id];
  }
  // one world can host several chapters: each chapter picks its own set of challenges, spawn, letters and souvenir
  function bindSet() {
    if (!W.sets) return;
    var s = W.sets[WD.set]; if (!s) return;
    ["stages", "spawn", "letterSpots", "hatSpot", "setStage", "reset", "look"].forEach(function (k) { if (s[k] !== undefined) W[k] = s[k]; });
    if (s.enter) s.enter();
  }
  function questState(id) { return (P.quests[id] || {}).state || "new"; }
  function questIcon(n) {
    var q = n.d.quest && STORY.QUESTS[n.d.quest]; if (!q) return "talk";
    var st = questState(n.d.quest);
    if (st === "new") return "quest";
    if (st === "active") return questGot(n.d.quest).length >= q.spots.length ? "done" : "talk";
    return "talk";
  }
  function questGot(id) { return (P.quests[id] || {}).got || []; }
  var qItems = [];
  var QITEM = {
    ball: ["#d8f04a", 0.18], page: ["#f4f0e0", 0.3], key: ["#e8c040", 0.18], lunch: ["#e85a4a", 0.22], egg: ["#e8d8c8", 0.25], toad: ["#5a9a3a", 0.25],
    sack: ["#e8dcc0", 0.32], kite: ["#ff5a8a", 0.4], mouse: ["#8a7a6a", 0.18], herb: ["#5ab84a", 0.22], bolt: ["#c8c8d0", 0.16], note: ["#ffe68a", 0.25],
    shell: ["#ffb8c8", 0.2], berry: ["#4a6ae8", 0.18], flower: ["#ff7ab8", 0.22], flag: ["#2a2a32", 0.3], cake: ["#ffd0e0", 0.25], lantern: ["#ffb040", 0.25],
  };
  function buildQuestItems() {
    qItems.forEach(function (it) { W.scene.remove(it.g); }); qItems = [];
    Object.keys(STORY.QUESTS).forEach(function (id) {
      var q = STORY.QUESTS[id]; if (q.world !== WD.id || questState(id) !== "active") return;
      q.spots.forEach(function (sp, k) {
        if (questGot(id).indexOf(k) >= 0) return;
        sp = reach(sp); var look = QITEM[q.item] || ["#ffffff", 0.2], g = new T.Group(); g.position.set(sp[0], W.heightAt(sp[0], sp[1]), sp[1]);
        var m = C.mesh(q.item === "kite" ? new T.OctahedronGeometry(look[1], 0) : q.item === "page" || q.item === "flag" ? new T.BoxGeometry(look[1], look[1] * 1.3, 0.03) : q.item === "sack" ? new T.CylinderGeometry(look[1] * 0.8, look[1], look[1] * 1.6, 10) : C.sphere(look[1], 14, 10), C.std(look[0], { r: 0.5, e: look[0], ei: 0.15 }));
        m.position.y = 0.6; g.add(m);
        var gl = C.glowSprite(look[0], 1.6, 0.55); gl.position.y = 0.6; g.add(gl);
        var tag = KIT.label(q.title, "#fff4c8", 2.6); tag.position.y = 1.5; tag.material.opacity = 0.85; g.add(tag);
        W.scene.add(g); qItems.push({ id: id, k: k, g: g, m: m, tag: tag });
      });
    });
  }
  // each quest item asks for one word before Isla picks it up
  function grabQuestItem(it) {
    if (window.__questNoSpell) return takeQuestItem(it);
    busy = true; target = null; hint(false);
    var q = STORY.QUESTS[it.id], at = it.g.position.clone(), n = questGot(it.id).length + 1;
    mode = "challenge"; document.body.className = "challenge";
    encCam = { pos: at.clone().add(V(0.6, 3.0, 4.6)), look: at.clone().add(V(0, 0.8, 0)) };
    AUDIO.sfx("tap");
    return SPELL.run({ settings: S, total: 1, title: q.title + " (" + n + " of " + q.spots.length + ")", goal: "Spell the word to pick it up!", type: "puzzle", doneText: "Got it!",
      pool: STORY.POOLS[q.world] || null, words: inBlock() ? blockFew(1) : null,
      onCorrect: function (i, word, combo) { return castLetters(word, at.clone().add(V(0, 0.8, 0)), combo); },
      onMiss: function () { return C.wait(0.3); } }).then(function () {
      encCam = null; mode = "explore"; document.body.className = "explore"; snapCam();
      takeQuestItem(it); busy = false;
    });
  }
  function takeQuestItem(it) {
    if (qItems.indexOf(it) < 0) return;
    qItems.splice(qItems.indexOf(it), 1); W.scene.remove(it.g);
    var Q = P.quests[it.id]; Q.got = Q.got || []; Q.got.push(it.k); saveP();
    var q = STORY.QUESTS[it.id], n = Q.got.length;
    AUDIO.sfx("collect"); C.burst(W.scene, it.g.position.clone().add(V(0, 0.6, 0)), { color: "#ffe68a", n: 40, speed: 5 });
    toast(q.title + ": <b>" + n + " / " + q.spots.length + "</b>" + (n >= q.spots.length ? ". Go back to " + STORY.NAMES[q.giver] + "!" : ""), "#ffd24a");
    drawQuestHud();
  }
  function talkTo(n) {
    busy = true; target = null; talkTarget = null;
    var d = n.d, q = d.quest && STORY.QUESTS[d.quest], st = q ? questState(d.quest) : null;
    isla.rotation.y = Math.atan2(n.obj.position.x - isla.position.x, n.obj.position.z - isla.position.z);
    var lines, after = null;
    if (q && st === "new") { lines = q.ask.concat([["isla", "Of course I'll help! Leave it to me."]]); after = function () { P.quests[d.quest] = { state: "active", got: [] }; saveP(); buildQuestItems(); AUDIO.sfx("choice"); toast("New side quest: <b>" + q.title + "</b>", "#ffd24a"); drawQuestHud(); }; }
    else if (q && st === "active" && questGot(d.quest).length >= q.spots.length) { lines = q.thanks; after = function () { return rewardQuest(d.quest); }; }
    else if (q && st === "active") lines = q.remind;
    else { var L = d.lines; n.talkN = (n.talkN || 0) % L.length; lines = [L[n.talkN++]]; if (q) lines = lines.concat([[d.id, "Thank you again for your help, Isla!"]]).slice(0, n.talkN % 2 ? 1 : 2); }
    return say(lines).then(function () { return after ? after() : null; }).then(function () { busy = false; });
  }
  function rewardQuest(id) {
    var q = STORY.QUESTS[id]; P.quests[id].state = "done"; saveP(); drawQuestHud();
    C.burst(W.scene, isla.position.clone().add(V(0, 1.6, 0)), { color: "#ffd24a", n: 120, speed: 8 }); AUDIO.sfx("fanfare");
    if (q.reward.hat && P.hats.indexOf(q.reward.hat) < 0) { P.hats.push(q.reward.hat); saveP(); var h = CAST.HATS.filter(function (x) { return x.id === q.reward.hat; })[0]; toast("Side quest complete! New hat: <b>" + (h ? h.name : q.reward.hat) + "</b> (in the Wardrobe)", "#ff9ad0"); }
    else toast("Side quest complete: <b>" + q.title + "</b>!", "#ffd24a");
    if (q.reward.favor) return favorSpell(q);
  }
  // a favor spell: five quick words, as a thank-you to a friend
  function favorSpell(q) {
    mode = "challenge"; document.body.className = "challenge";
    var who = (W.npcs || []).filter(function (n) { return n.d.id === q.giver; })[0], at = who ? who.obj.position.clone() : isla.position.clone();
    encCam = { pos: isla.position.clone().add(V(2.6, 3.4, 5)), look: at.clone().add(V(0, 1.2, 0)) };
    return say([[q.giver, "Would you spell a few words with me? Just for fun. Five words!"]]).then(function () {
      AUDIO.play("mischief");
      return SPELL.run({ settings: S, total: 5, title: "A Favor for " + STORY.NAMES[q.giver], goal: "Five words, just for fun!", type: "puzzle", doneText: "Thank you, Isla!", words: inBlock() ? blockFew(5) : null,
        onCorrect: function (i, word, combo) { return castLetters(word, at.clone().add(V(0, 1.4, 0)), combo).then(function () { C.burst(W.scene, at.clone().add(V(0, 1.6, 0)), { color: "#ffe68a", n: 40, speed: 5 }); AUDIO.sfx("place"); }); },
        onMiss: function () { return C.wait(0.4); } });
    }).then(function (res) {
      if (res && res.stars) { P.favors = (P.favors || 0) + 1; saveP(); }
      encCam = null; mode = "explore"; document.body.className = "explore"; snapCam(); AUDIO.play(WD.music);
    });
  }
  function drawQuestHud() {
    var act = Object.keys(STORY.QUESTS).filter(function (id) { return STORY.QUESTS[id].world === (WD && WD.id) && questState(id) === "active"; });
    $("hudQuest").innerHTML = act.map(function (id) { var q = STORY.QUESTS[id], n = questGot(id).length; return "<div>❗ " + q.title + " <b>" + Math.min(n, q.spots.length) + "/" + q.spots.length + "</b></div>"; }).join("");
  }
  function drawQuestLog() {
    var box = $("questList"); box.innerHTML = "";
    STORY.WORLDS.forEach(function (w, wi) {
      var qs = Object.keys(STORY.QUESTS).filter(function (id) { return STORY.QUESTS[id].world === w.id; });
      if (wi > P.unlocked) return;
      qs.forEach(function (id) {
        var q = STORY.QUESTS[id], st = questState(id), n = questGot(id).length;
        var c = document.createElement("div"); c.className = "qcard " + st;
        c.innerHTML = "<small>" + w.name + "</small><b>" + q.title + "</b><span>" + (st === "done" ? "Complete ✓" : st === "active" ? "Found " + Math.min(n, q.spots.length) + " of " + q.spots.length + ". Return to " + STORY.NAMES[q.giver] + "." : "Talk to " + STORY.NAMES[q.giver] + " (look for the gold ❗)") + "</span>";
        box.appendChild(c);
      });
    });
    var done = Object.keys(STORY.QUESTS).filter(function (id) { return questState(id) === "done"; }).length;
    $("questCount").textContent = done + " of " + Object.keys(STORY.QUESTS).length + " side quests complete";
  }
  var talkTarget = null;

  // ---------------------------------------------------------------- input
  var ray = new T.Raycaster(), ndc = new T.Vector2();
  function groundPoint(e) {
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    var hit = ray.intersectObjects(W.floors || [W.ground], false)[0];
    if (hit) return hit.point;
    // flat-floored worlds: intersect the y=0 plane
    var pl = new T.Plane(V(0, 1, 0), 0), p = V();
    return ray.ray.intersectPlane(pl, p) ? p : null;
  }
  var canvas = C.renderer.domElement;
  canvas.addEventListener("pointerdown", function (e) {
    AUDIO.init();
    if (pickState) {
      ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
      var hits = ray.intersectObjects(pickState.meshes, false);
      if (hits[0]) { var k = pickState.meshes.indexOf(hits[0].object); if (k >= 0) pickState.res(k); }
      return;
    }
    if (mode !== "explore" || busy) return;
    if (W && W.npcs) {
      ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
      var nh = ray.intersectObjects(LIFE.hits(W), false)[0];
      if (nh) { var n = nh.object.userData.npc; talkTarget = n; setTarget(n.obj.position.clone(), true); return; }
    }
    talkTarget = null;
    var p = groundPoint(e); if (!p) return;
    holding = true; setTarget(p, true);
  });
  canvas.addEventListener("pointermove", function (e) { if (!holding || mode !== "explore" || busy) return; var p = groundPoint(e); if (p) setTarget(p, false); });
  window.addEventListener("pointerup", function () { holding = false; });
  window.addEventListener("pointercancel", function () { holding = false; });
  window.addEventListener("keydown", function (e) { keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });
  function setTarget(p, showMark) {
    target = p.clone();
    if (showMark) {
      if (!marker) { marker = new T.Mesh(new T.RingGeometry(0.35, 0.55, 32), new T.MeshBasicMaterial({ color: "#fff6c0", transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide })); marker.rotation.x = -Math.PI / 2; }
      W.scene.add(marker); marker.position.copy(p).add(V(0, 0.08, 0)); marker.userData.t = 0;
    }
    hint(false);
  }
  var hintTimer = null;
  function hint(on) { clearTimeout(hintTimer); $("hint").classList.toggle("on", !!on); if (on) hintTimer = setTimeout(function () { $("hint").classList.remove("on"); }, 6000); }

  // ---------------------------------------------------------------- exploring
  function explore(dt, t) {
    var pos = isla.position, mv = V();
    var kx = (keys["arrowright"] || keys["d"] ? 1 : 0) - (keys["arrowleft"] || keys["a"] ? 1 : 0);
    var kz = (keys["arrowdown"] || keys["s"] ? 1 : 0) - (keys["arrowup"] || keys["w"] ? 1 : 0);
    if (busy) { kx = kz = 0; target = null; }
    if (kx || kz) { mv.set(kx, 0, kz).normalize(); target = null; }
    else if (target) { mv.set(target.x - pos.x, 0, target.z - pos.z); if (mv.length() < (talkTarget ? 1.9 : 0.25)) { target = null; mv.set(0, 0, 0); } else mv.normalize(); }
    var speed = 6.2;
    if (mv.lengthSq() > 0) {
      var nx = pos.x + mv.x * speed * dt, nz = pos.z + mv.z * speed * dt, h0 = W.heightAt(pos.x, pos.z);
      // no walking off a ledge or up a wall (stairs are fine)
      function ok(x, z) { return !W.blocked(x, z) && Math.abs(W.heightAt(x, z) - h0) < 0.7; }
      if (ok(nx, nz)) { pos.x = nx; pos.z = nz; }
      else if (ok(nx, pos.z)) pos.x = nx;
      else if (ok(pos.x, nz)) pos.z = nz;
      else target = null;
      var want = Math.atan2(mv.x, mv.z), cur = isla.rotation.y, d = ((want - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      isla.rotation.y = cur + d * Math.min(1, dt * 10);
      isla.userData.mode = "walk"; isla.userData.speed = speed;
    } else isla.userData.mode = "idle";
    pos.y = C.lerp(pos.y, W.heightAt(pos.x, pos.z), Math.min(1, dt * 15));
    letters.slice().forEach(function (L) {
      L.spr.position.y = 1.7 + Math.sin(t * 2 + L.i) * 0.25; L.glow.position.y = L.spr.position.y; L.th.rotation.y = t * 1.5;
      L.ring.scale.setScalar(1 + Math.sin(t * 3 + L.i) * 0.08);
      var dx = pos.x - L.g.position.x, dz = pos.z - L.g.position.z;
      if (dx * dx + dz * dz < 2.2 && !busy) collect(L);
    });
    if (hatItem) {
      hatItem.userData.hm.rotation.y = t * 1.2; hatItem.userData.hm.position.y = 0.6 + Math.sin(t * 2) * 0.15;
      if (Math.hypot(pos.x - hatItem.position.x, pos.z - hatItem.position.z) < 1.5 && !busy) grabHat();
    }
    if (talkTarget && !busy && Math.hypot(pos.x - talkTarget.obj.position.x, pos.z - talkTarget.obj.position.z) < 2.3) { target = null; isla.userData.mode = "idle"; talkTo(talkTarget); }
    qItems.slice().forEach(function (it) { it.m.rotation.y = t * 2; it.m.position.y = 0.6 + Math.sin(t * 2.5 + it.k) * 0.15; if (!busy && Math.hypot(pos.x - it.g.position.x, pos.z - it.g.position.z) < 1.5) grabQuestItem(it); });
    if (beacon) { beacon.userData.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.1); beacon.userData.beam.material.opacity = 0.16 + Math.sin(t * 2) * 0.06; }
    if (marker && marker.parent) { marker.userData.t += dt; marker.scale.setScalar(1 + marker.userData.t * 1.2); marker.material.opacity = Math.max(0, 0.9 - marker.userData.t * 1.4); if (marker.userData.t > 0.7) W.scene.remove(marker); }
    var es = SW().spot, ed = Math.hypot(pos.x - es.x, pos.z - es.z);
    if (ed < 2.6 && !busy) {
      if (!gated()) startChallenge();
      else if (!notYetShown) { notYetShown = true; busy = true; target = null; say(WD.notYet).then(function () { busy = false; }); }
    } else if (ed > 6) notYetShown = false;
    // the team follows along Isla's path
    var lastT = trail[trail.length - 1];
    if (!lastT || lastT.distanceTo(pos) > 0.3) { trail.push(pos.clone()); if (trail.length > 120) trail.shift(); }
    var moving = isla.userData.mode === "walk";
    members.forEach(function (id, n) {
      var f = M[id], wantP;
      if (moving) {
        var idx = Math.max(0, trail.length - 1 - (n + 1) * 4), tp = trail[idx] || pos;
        var side = (n % 2 ? 1 : -1) * 0.8;
        wantP = tp.clone().add(V(Math.cos(isla.rotation.y) * side, 0, -Math.sin(isla.rotation.y) * side));
      } else wantP = slotPos(id, pos, isla.rotation.y);
      wantP.y = W.heightAt(wantP.x, wantP.z) + (FLYY[id] || 0);
      var prev = f.position.clone();
      f.position.lerp(wantP, Math.min(1, dt * (moving ? 4 : 2.2)));
      var step = f.position.clone().sub(prev); step.y = 0;
      if (step.lengthSq() > 0.00005) { f.rotation.y = Math.atan2(step.x, step.z); f.userData.mode = "walk"; f.userData.speed = 5; }
      else { if (f.userData.mode === "walk") f.userData.mode = "idle"; f.rotation.y += (((isla.rotation.y - f.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 3); }
    });
    tickTeam(dt);
    var wantPos = camClear(pos, pos.clone().add(camOffset()), false), wantLook = pos.clone().add(V(0, 1.2, -3.4));
    camPos.lerp(wantPos, Math.min(1, dt * 3)); camLook.lerp(wantLook, Math.min(1, dt * 4));
    cam.position.copy(camPos); cam.lookAt(camLook);
  }

  // ---------------------------------------------------------------- the challenge
  function startChallenge() {
    if (mode !== "explore") return;
    mode = "challenge"; busy = true; target = null; hint(false);
    var E = SW().enc, D = SD();
    if (beacon) { W.scene.remove(beacon); beacon = null; }
    var from = isla.position.clone(), to = V(E.islaAt.x, E.islaY != null ? E.islaY : W.heightAt(E.islaAt.x, E.islaAt.z), E.islaAt.z);
    var tAt = E.teamAt ? V(E.teamAt.x, 0, E.teamAt.z) : to;
    var cFrom = cam.position.clone(), lFrom = camLook.clone();
    var ec = { pos: E.cam.pos, look: E.cam.look }; encCam = null;
    var face = Math.atan2(E.face.x - to.x, E.face.z - to.z);
    var tStarts = {}; members.forEach(function (id) { tStarts[id] = M[id].position.clone(); });
    document.body.className = "challenge"; wideSlots = true;
    isla.userData.mode = "walk"; isla.userData.speed = 3;
    C.tween(1.4, function (k) {
      isla.position.lerpVectors(from, to, k); if (E.islaY == null) isla.position.y = W.heightAt(isla.position.x, isla.position.z);
      members.forEach(function (id) { var sp = slotPos(id, tAt, face); sp.y = W.heightAt(sp.x, sp.z) + (FLYY[id] || 0); if (!tStarts[id]) tStarts[id] = M[id].position.clone(); M[id].position.lerpVectors(tStarts[id], sp, k); M[id].userData.mode = k < 1 ? "walk" : "idle"; });
      cam.position.lerpVectors(cFrom, ec.pos, k); camLook.lerpVectors(lFrom, ec.look, k); cam.lookAt(camLook);
    }, function () {
      encCam = ec;
      isla.userData.mode = "idle"; isla.rotation.y = face;
      members.forEach(function (id) { M[id].rotation.y = face; M[id].userData.mode = "idle"; });
      assistN = 0;
      say(D.start || []).then(function () {
        AUDIO.play(D.enc.music || (D.enc.type === "battle" ? "guards" : "mischief"));
        var helper = members.indexOf("mischa") >= 0 ? "Mischa's Second Look" : "Second Look";
        if (D.enc.type === "math") return Promise.resolve(E.begin ? E.begin() : null).then(function () {
          return MATH.run({ title: D.enc.title, problems: D.enc.problems,
            onCorrect: function (i, ans) { var tgt = E.target(i - 1); return Promise.all([castLetters(ans, tgt, i), assist(tgt, E.assister ? E.assister(i - 1) : null)]).then(function () { shake = 0.12; return E.hit(i); }); } });
        });
        var blk = inBlock(), VIS = E.steps || 12, lastVis = 0;
        return SPELL.run({
          settings: S, title: D.enc.title, goal: D.enc.goal, foe: D.enc.foe, type: D.enc.type, doneText: D.enc.done,
          pool: D.enc.pool ? STORY.POOLS[D.enc.pool] : null, mix: D.enc.mix, helpName: helper,
          plan: blk ? blockWords() : (window.PLAN || {})[D.enc.plan] || [], block: blk, unseen: blk ? 0 : D.enc.unseen, min: D.enc.min,
          begin: E.begin,
          // tap-to-choose scenes only ask for a tap on the words that move the scene on
          beforeWord: E.choose ? function (d, total) { if (blk && total > VIS && Math.floor((d + 1) * VIS / total) <= lastVis) return null; return E.choose(d); } : null,
          onCorrect: function (i, word, combo, total) {
            if (W.onWord) W.onWord(word);
            // a long word list still plays the scene's 12 steps: some words move it on, the rest charge it up
            var step = i, moves = true;
            if (blk && total > VIS) { step = Math.floor(i * VIS / total); moves = step > lastVis; if (moves) lastVis = step; }
            var tgt = E.target(moves ? step - 1 : lastVis);
            var helperId = D.enc.assists ? D.enc.assists[(i - 1) % D.enc.assists.length] : E.assister ? E.assister(i - 1) : null;
            if (D.enc.moves && E.target) KIT.flashLabel(W.scene, D.enc.moves[(i - 1) % D.enc.moves.length], tgt.clone().add(V(0, 2.2, 0)), STORY.COLORS[helperId] || "#fff4c8", 7);
            return Promise.all([castLetters(word, tgt, combo), assist(tgt, helperId)]).then(function () {
              if (!moves) { C.burst(W.scene, tgt, { color: "#fff0a8", n: 26, speed: 3, grav: 0 }); AUDIO.sfx("place", i); return C.wait(0.25); }
              shake = D.enc.type === "battle" ? 0.35 : 0.12; return E.hit(step);
            });
          },
          onMiss: function () {
            var p = E.miss();
            if (D.enc.type === "battle") {
              setTimeout(function () { isla.userData.mode = "hit"; inkSplat(); shake = 0.25; }, 300);
              setTimeout(function () { isla.userData.mode = "idle"; }, 1000);
            }
            return p;
          },
        });
      }).then(function (res) {
        if (!res || res.aborted) return;
        var key = WD.id + ":" + (P.stage || 0), was = P.stars[key] || 0;
        if (res.stars > was) { P.stars[key] = res.stars; saveP(); }
        return E.win().then(function () { return starBanner(res.stars, res.misses); }).then(function () { return stageDone(); });
      });
    });
  }
  function starBanner(n, misses) {
    var el = $("stars"); el.innerHTML = '<div class="row">' + [0, 1, 2].map(function (k) { return '<i class="' + (k < n ? "on" : "") + '" style="animation-delay:' + (k * 0.25) + 's">★</i>'; }).join("") + "</div><small>" + (n === 3 ? "Perfect! Not a single miss!" : n === 2 ? "Great spelling! (" + misses + " miss" + (misses === 1 ? "" : "es") + ")" : "You did it! Try again for more stars.") + "</small>";
    el.classList.add("on"); AUDIO.sfx("star");
    return C.wait(2.2).then(function () { el.classList.remove("on"); });
  }
  // one challenge is finished: on to the next one, or the end of the world
  var questToast = false;
  function stageDone() {
    var D = SD(); wideSlots = false;
    if ((P.stage || 0) >= WD.stages.length - 1) { P.stage = 0; return say(D.after || []).then(finishWorld); }
    return say(D.after || []).then(function () {
      if (WD.id === "meadow" && (P.stage || 0) === 0 && !P.questTip && questState("floats") === "new") { P.questTip = true; saveP(); questToast = true; return say(STORY.QUEST_INTRO); }
    }).then(function () {
      P.stage = (P.stage || 0) + 1; saveP(); hudNum();
      var N = SD();
      C.tween(1.2, function (k) { W.vivid.set(C.lerp(vivBase() - 0.12, vivBase(), k)); });
      var pre = N.cine ? playCine(N.cine) : Promise.resolve();
      return pre.then(function () {
        if (W.setStage) W.setStage(P.stage);
        if (N.cine) {   // back from the cutscene: put everyone near the next challenge
          W.scene.add(isla); isla.visible = true; isla.scale.setScalar(1);
          var sp = SW().spot; isla.position.set(sp.x, W.heightAt(sp.x, sp.z), sp.z + 2.5); isla.rotation.set(0, Math.PI, 0);
          placeTeam(W.scene, isla.position, Math.PI, W.heightAt, members); snapCam();
          document.body.className = "explore"; mode = "explore";
        }
        setMembers(N.team || members, W.scene, true);
        if (N.cine) CINE.fade(0, 0.8);
        if (N.chain) { mode = "explore"; busy = false; return C.wait(N.cine ? 0.8 : 0.2).then(startChallenge); }
        camPos.copy(cam.position); camLook.copy(encCam ? encCam.look : camLook); encCam = null;
        mode = "explore"; busy = false; document.body.className = "explore";
        refreshBeacon(); hint(true); AUDIO.play(WD.music);
        if (questToast) C.wait(1.2).then(function () { if (!questToast || mode !== "explore") return; questToast = false; toast("<b>Side quests!</b> A gold ❗ over someone's head means they need help. Tap them to start a quest, then spell a word to pick up each thing they lost.", "#ffd24a", 8); });
      });
    });
  }
  function playCine(name) {
    mode = "cine"; busy = false; document.body.className = "cinebody";
    return CINE.play(name).then(function () { if (P.seen.indexOf(name) < 0) { P.seen.push(name); saveP(); } });
  }
  // a teammate adds their own magic to Isla's spell (only teammates who are here right now)
  var assistN = 0;
  function assist(to, forced) {
    var pool = members.filter(function (id) { return STORY.CHEERS[id]; });
    if (!pool.length) return Promise.resolve();
    var id = forced && members.indexOf(forced) >= 0 && STORY.CHEERS[forced] ? forced : pool[assistN++ % pool.length];
    var who = M[id], col = STORY.COLORS[id] || "#ffd36b";
    var cheer = STORY.CHEERS[id][Math.floor(Math.random() * STORY.CHEERS[id].length)];
    var msg = $("spMsg");
    setTimeout(function () { msg.innerHTML += ' <span class="assist" style="--ac:' + col + '">' + STORY.NAMES[id] + ": " + cheer + "</span>"; }, 350);
    var k = who.userData.kind;
    who.userData.mode = k === "person" ? "cast" : k === "mischa" ? "cheer" : k === "snooze" ? "cheer" : "cheer";
    if (id === "mischa") AUDIO.sfx("boing"); if (id === "puff") AUDIO.sfx("squeak"); if (id === "biscuit") AUDIO.sfx("place");
    return new Promise(function (res) {
      setTimeout(function () {
        var from = V(); who.getWorldPosition(from); from.y += k === "person" ? 1.4 : k === "star" ? 1.0 : 0.9;
        var orb = C.glowSprite(col, 1.6, 1), core = C.glowSprite("#ffffff", 0.6, 1);
        W.scene.add(orb); W.scene.add(core);
        var ctrl = from.clone().lerp(to, 0.5).add(V(0, 3, 0));
        C.tween(0.65, function (kk) {
          var p = from.clone().lerp(ctrl, kk).lerp(ctrl.clone().lerp(to, kk), kk);
          orb.position.copy(p); core.position.copy(p);
          if (Math.random() < 0.5) C.burst(W.scene, p, { color: col, n: 4, speed: 1, grav: 0, life: 0.5, size: 0.45 });
        }, function () {
          W.scene.remove(orb); W.scene.remove(core);
          C.burst(W.scene, to, { color: col, n: 50, speed: 8 });
          who.userData.mode = "idle"; res();
        });
      }, 250);
    });
  }
  function castLetters(word, to, combo) {
    return new Promise(function (res) {
      isla.userData.mode = "cast"; AUDIO.sfx("cast");
      var book = V(); isla.userData.parts.book.getWorldPosition(book);
      var E0 = SW() && SW().enc; if (E0 && E0.castFrom) book.copy(E0.castFrom());
      var chars = word.replace(/\s/g, "").split(""), left = chars.length;
      var col = combo >= 3 ? "#ffd2f0" : "#ffe68a";
      chars.forEach(function (ch, i) {
        var s = C.letterSprite(ch.toUpperCase(), col, 0.85), g = C.glowSprite(WD.color, 1.4, 0.8);
        s.position.copy(book); g.position.copy(book); W.scene.add(s); W.scene.add(g);
        var ctrl = book.clone().lerp(to, 0.5).add(V(C.rand(-2.5, 2.5), C.rand(2.5, 4.5), C.rand(-1, 1)));
        var start = book.clone().add(V(C.rand(-0.3, 0.3), C.rand(0, 0.4), 0));
        setTimeout(function () {
          C.tween(0.75, function (k) {
            var a = start.clone().lerp(ctrl, k), b = ctrl.clone().lerp(to, k);
            s.position.copy(a.lerp(b, k)); g.position.copy(s.position);
            var sc = 0.85 * (1 - k * 0.4); s.scale.set(sc, sc, 1);
          }, function () { W.scene.remove(s); W.scene.remove(g); if (--left === 0) { isla.userData.mode = "idle"; res(); } }, function (k) { return k * k * (3 - 2 * k); });
        }, i * 60);
      });
    });
  }
  function inkSplat() { var el = $("ink"); el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }
  function finishWorld() {
    var idx = STORY.WORLDS.indexOf(WD);
    P.letters = [];
    if (P.seen.indexOf(WD.id) < 0) P.seen.push(WD.id);
    if (idx + 1 > P.unlocked) P.unlocked = Math.min(NW - 1, idx + 1);
    if (WD.finale) { P.done = true; P.world = 0; P.unlocked = NW - 1; } else P.world = idx + 1;
    P.stage = 0; saveP();
    var chain = Promise.resolve();
    (WD.end || []).forEach(function (n) { chain = chain.then(function () { return playCine(n); }); });
    return chain.then(function () {
      if (WD.finale) return theEnd();
      return enterWorld(idx + 1, true);
    });
  }
  function theEnd() {
    show("theEnd", true); AUDIO.sfx("fanfare"); AUDIO.play("goodbye");
    return CINE.fade(0, 0.1).then(function () { goTitle(); document.body.className = "title"; show("theEnd", true); });
  }

  // ---------------------------------------------------------------- starting / menus
  function begin() {
    AUDIO.init();
    if (P.done) { P = Object.assign(fresh(), { unlocked: NW - 1, introSeen: true, seen: P.seen, stars: P.stars, hats: P.hats, hat: P.hat }); saveP(); }
    if (!P.introSeen) {
      P.introSeen = true; saveP();
      return playCine("intro").then(function () { return enterWorld(0, true); });
    }
    mode = "loading";
    return CINE.fade(1, 0.6).then(function () { return enterWorld(P.world, P.letters.length === 0 && (P.stage || 0) === 0); });
  }
  function playWorld(i) {
    show("mapPanel", false);
    if (i !== P.world) { P.letters = []; P.stage = 0; }
    P.world = i; saveP();
    mode = "loading";
    CINE.fade(1, 0.6).then(function () { return enterWorld(i, P.letters.length === 0 && (P.stage || 0) === 0); });
  }
  function watch(name) {
    show("mapPanel", false);
    playCine(name).then(function () { goTitle(); CINE.fade(0, 0.6); });
  }
  function drawMap() {
    var box = $("mapList"); box.innerHTML = "";
    STORY.WORLDS.forEach(function (w, i) {
      var open = i <= P.unlocked, saved = P.seen.indexOf(w.id) >= 0;
      var st = w.stages.map(function (s, k) { return P.stars[w.id + ":" + k] || 0; }), sum = st.reduce(function (a, b) { return a + b; }, 0);
      var b = document.createElement("button");
      b.className = "wcard" + (open ? "" : " locked") + (saved ? " saved" : "");
      b.style.setProperty("--wc", w.color);
      b.innerHTML = '<span class="gem">' + w.num + '</span><span class="wn">' + (w.finale ? "Finale" : "Chapter " + w.num) + " · " + w.part + "</span><b>" + (open ? w.name : "???") + "</b><small>" + (open ? w.blurb : "Locked") + "</small>" + (open ? '<span class="wst">' + st.map(function (n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }).join(" ") + " </span>" : "") + (saved ? '<span class="tick">Untangled! ' + sum + "/9 ★</span>" : "");
      if (open) b.onclick = function () { AUDIO.sfx("tap"); playWorld(i); };
      box.appendChild(b);
    });
    var sc = $("sceneList"); sc.innerHTML = "";
    STORY.SCENES.forEach(function (s) {
      if (P.seen.indexOf(s[0]) < 0) return;
      var b = document.createElement("button"); b.className = "btn small ghost"; b.textContent = "▶ " + s[1];
      b.onclick = function () { AUDIO.sfx("tap"); watch(s[0]); }; sc.appendChild(b);
    });
    $("sceneWrap").style.display = sc.children.length ? "" : "none";
    var m = SPELL.missed(), tricky = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 16);
    $("tricky").innerHTML = tricky.length ? tricky.map(function (w) { return "<span>" + w + "</span>"; }).join("") : "<em>No tricky words yet. Keep spelling!</em>";
  }
  function drawWardrobe() {
    var box = $("hatList"), ts = totalStars(); box.innerHTML = "";
    $("wardStars").textContent = ts + " ★ earned";
    [{ id: null, name: "No hat", from: "Just Isla" }].concat(CAST.HATS).forEach(function (h) {
      var open = !h.id || P.hats.indexOf(h.id) >= 0 || (h.stars && ts >= h.stars);
      var b = document.createElement("button"); b.className = "hcard" + (open ? "" : " locked") + (P.hat === h.id ? " on" : "");
      b.innerHTML = "<b>" + (open ? h.name : "???") + "</b><small>" + (open ? "From " + h.from : h.quest ? "A side-quest reward" : h.stars ? "Earn " + h.stars + " stars" : "Hidden somewhere in " + ((STORY.WORLDS.filter(function (w) { return w.id === h.world; })[0] || {}).name || "a chapter")) + "</small>";
      if (open) b.onclick = function () { P.hat = h.id; saveP(); CAST.wearHat(isla, P.hat); AUDIO.sfx("boing"); drawWardrobe(); };
      box.appendChild(b);
    });
  }

  // ---------------------------------------------------------------- settings panel
  function drawSettings() {
    ["one", "two", "three"].forEach(function (k) { $("mix-" + k).value = S[k]; $("mixv-" + k).textContent = S[k] + "%"; });
    $("flashSec").value = S.flash; $("flashV").textContent = S.flash + (S.flash === 1 ? " second" : " seconds");
    $("optCount").checked = S.showCount; $("optVoice").checked = S.voice; $("optMusic").checked = S.music; $("optSfx").checked = S.sfx;
    $("optQuality").checked = S.quality !== "high";
    $("mixBar").innerHTML = ["one", "two", "three"].map(function (k) { return '<i class="' + k + '" style="width:' + S[k] + '%"></i>'; }).join("");
  }
  function setMix(key, val) {
    val = Math.round(val);
    var others = ["one", "two", "three"].filter(function (k) { return k !== key; });
    var rest = 100 - val, a = S[others[0]], b = S[others[1]], sum = a + b;
    var na = sum ? Math.round(rest * a / sum) : Math.round(rest / 2);
    S[key] = val; S[others[0]] = na; S[others[1]] = rest - na;
    saveS(); drawSettings();
  }
  function wire() {
    ["one", "two", "three"].forEach(function (k) { $("mix-" + k).addEventListener("input", function (e) { setMix(k, +e.target.value); }); });
    document.querySelectorAll("[data-mix]").forEach(function (b) {
      b.addEventListener("click", function () { var v = b.dataset.mix.split(",").map(Number); S.one = v[0]; S.two = v[1]; S.three = v[2]; saveS(); drawSettings(); AUDIO.sfx("tap"); });
    });
    $("flashSec").addEventListener("input", function (e) { S.flash = +e.target.value; saveS(); drawSettings(); });
    $("optCount").onchange = function (e) { S.showCount = e.target.checked; saveS(); };
    $("optVoice").onchange = function (e) { S.voice = e.target.checked; saveS(); if (S.voice) AUDIO.say("Hello, Isla!"); };
    $("optMusic").onchange = function (e) { S.music = e.target.checked; saveS(); AUDIO.setMusic(S.music); };
    $("optSfx").onchange = function (e) { S.sfx = e.target.checked; saveS(); AUDIO.setSfx(S.sfx); };
    $("optQuality").onchange = function (e) { S.quality = e.target.checked ? "low" : "high"; saveS(); C.setQuality(S.quality === "high"); C.resize(); };
    $("btnReset").onclick = function () {
      if (!confirm("Start the whole adventure over from the beginning? (Settings, stars and hats are kept.)")) return;
      P = Object.assign(fresh(), { stars: P.stars, hats: P.hats, hat: P.hat }); saveP();
      try { localStorage.removeItem("isla10-missed"); } catch (e) {}
      show("setPanel", false); goTitle();
    };
    $("btnStart").onclick = function () { AUDIO.sfx("tap"); show("theEnd", false); begin(); };
    $("btnNew").onclick = function () {
      if (!confirm("Start a brand new adventure? The chapters will be locked again (your stars and hats are kept).")) return;
      P = Object.assign(fresh(), { stars: P.stars, hats: P.hats, hat: P.hat }); saveP(); updateTitleButtons(); begin();
    };
    $("btnMap").onclick = function () { AUDIO.init(); AUDIO.sfx("tap"); drawMap(); show("mapPanel", true); };
    $("btnQuests").onclick = $("hudQuests").onclick = function () { AUDIO.init(); AUDIO.sfx("tap"); drawQuestLog(); show("questPanel", true); };
    $("btnWords").onclick = function () { AUDIO.init(); AUDIO.sfx("tap"); drawWords(); show("wordPanel", true); };
    $("btnWard").onclick = function () { AUDIO.init(); AUDIO.sfx("tap"); drawWardrobe(); show("wardPanel", true); };
    $("btnSet").onclick = $("hudSet").onclick = function () { AUDIO.init(); AUDIO.sfx("tap"); drawSettings(); show("setPanel", true); };
    $("hudHome").onclick = function () {
      AUDIO.sfx("tap");
      if (mode === "challenge" && !confirm("Leave this challenge? You can come back to it any time.")) return;
      if (pickState) { document.body.classList.remove("picking"); pickState = null; }
      CINE.fade(1, 0.4).then(function () { goTitle(); return CINE.fade(0, 0.6); });
    };
    document.querySelectorAll("[data-close]").forEach(function (b) { b.onclick = function () { AUDIO.sfx("tap"); show(b.dataset.close, false); updateTitleButtons(); }; });
    $("btnSkip").onclick = function () { CINE.skip(); };
    $("theEnd").onclick = function () { show("theEnd", false); };
    document.addEventListener("visibilitychange", function () { if (!document.hidden) AUDIO.init(); });
  }

  // ---------------------------------------------------------------- main loop
  var last = performance.now(), clock = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(dt);
  }
  window.__adv = function (sec) { for (var k = 0; k < sec * 30; k++) frame(1 / 30); };
  function frame(dt) {
    clock += dt;
    C.tickTweens(dt);
    var scene = null;
    if (CINE.state.active) {
      CINE.tick(dt); scene = CINE.state.scene; cam.clearViewOffset(); C.tickBursts(dt);
    } else if (mode === "title") {
      title.tick(dt); scene = title.scene; cam.clearViewOffset();
    } else if (W && (mode === "explore" || mode === "challenge" || mode === "loading")) {
      if (mode === "explore") explore(dt, clock);
      if (mode === "challenge") { tickTeam(dt); if (encCam) { cam.position.copy(encCam.pos); cam.lookAt(encCam.look); } }
      LIFE.update(W, dt, isla, questIcon);
      W.tick(clock, dt);
      CHARS.animIsla(isla, dt);
      C.tickBursts(dt);
      scene = W.scene;
      if (document.body.classList.contains("spelling") && !document.body.classList.contains("picking") && cam.aspect >= 1) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.17, innerWidth, innerHeight);
      else cam.clearViewOffset();
    }
    if (window.__camO) { cam.position.set(__camO[0], __camO[1], __camO[2]); cam.lookAt(__camO[3], __camO[4], __camO[5]); }
    if (shake > 0) { shake = Math.max(0, shake - dt * 0.8); cam.position.add(V(C.rand(-1, 1), C.rand(-1, 1), 0).multiplyScalar(shake * 0.3)); }
    if (scene) C.render(scene, cam);
  }

  // ---------------------------------------------------------------- boot
  function boot() {
    SPELL.buildKeys(); SPELL.setSettings(S);
    wire();
    C.setQuality(S.quality === "high"); C.resize();
    makePortraits();
    goTitle();
    $("boot").classList.add("gone");
    requestAnimationFrame(loop);
    CINE.fade(0, 1.2);
    setTimeout(function () { var w0 = STORY.WORLDS[P.world]; KIT.get(w0.world || w0.id); }, 600);
    window.__isla = { talkTo: talkTo, walkToNpc: function (n) { talkTarget = n; setTarget(n.obj.position.clone(), true); }, walkTo: function (x, z) { setTarget(V(x, 0, z), false); }, isla: function () { return isla; }, qItems: function () { return qItems; }, grab: grabQuestItem, P: function () { return P; }, setStage: function (k) { P.stage = k; saveP(); }, W: function () { return W; }, S: S, startChallenge: startChallenge, enterWorld: enterWorld, collectAll: function () { letters.slice().forEach(collect); }, watch: watch, M: M, members: function () { return members; } };
  }
  var api = { isla: isla, M: M, boot: boot, settings: S, placeTeam: placeTeam, tickTeam: tickTeam, say: say, pick: pick, toast: toast, members: function () { return members; }, setMembers: setMembers, P: function () { return P; } };
  return api;
})();
window.addEventListener("load", function () {
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(GAME.boot); else GAME.boot();
});
