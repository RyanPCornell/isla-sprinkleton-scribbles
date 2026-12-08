// ============================================================================
//  ISLA AND THE GREAT JUMBLE — SPELLING CHALLENGES
//  Every battle and puzzle is 10 words, from the Two Bee and Three Bee lists
//  by default. Each word flashes for a few seconds (Settings), disappears, and
//  Isla spells it. A missed word is shown, copied once, and comes back later.
//  New in the sequel:
//    - Clues: what the word means, like Manya and Katie's quizzes.
//    - Themed words: half the words can come from the scene's own story words.
//    - Review words: up to 2 tricky words from earlier come back to practice.
//    - Helper power: every right word fills it; when full, the word can be
//      shown again ("Second Look").
//    - Stars: 3 for no misses, 2 for up to 2 misses, 1 for finishing.
// ============================================================================
window.SPELL = (function () {
  var S = null;
  function $(id) { return document.getElementById(id); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // ---------------------------------------------------------------- choosing the ten words
  function pick(n, opts) {
    opts = opts || {};
    if (opts.words) return { words: opts.words.slice(), tag: {} };
    if (opts.plan) return pickPlan(opts);
    var recent = load("isla10-recent", []), out = [], tag = {};
    var mix = opts.mix || { one: S.one, two: S.two, three: S.three };
    var tot = mix.one + mix.two + mix.three || 1;
    function okTier(w) { return (mix[tierOf(w)] || 0) > 0; }
    // 1) up to two review words (the trickiest ones first)
    var missed = load("isla10-missed", {}), rev = Object.keys(missed).filter(function (w) { return WORDS.indexOf(w) >= 0 && okTier(w); });
    rev.sort(function (a, b) { return missed[b] - missed[a]; });
    shuffle(rev.slice(0, 6)).slice(0, Math.min(2, rev.length)).forEach(function (w) { out.push(w); tag[w] = "review"; });
    // 2) about half from the scene's own story words
    if (opts.pool) {
      var pool = opts.pool.filter(function (w) { return WORDS.indexOf(w) >= 0 && okTier(w) && out.indexOf(w) < 0; });
      var fresh = pool.filter(function (w) { return recent.indexOf(w) < 0; });
      shuffle(fresh.length >= 3 ? fresh : pool).slice(0, Math.max(0, 5 - out.length)).forEach(function (w) { out.push(w); tag[w] = "story"; });
    }
    // 3) the rest by the word mix (largest-remainder rounding so the mix is exact)
    var left = n - out.length;
    var raw = ["one", "two", "three"].map(function (k) { return { k: k, v: mix[k] / tot * left }; });
    raw.forEach(function (r) { r.n = Math.floor(r.v); r.f = r.v - r.n; });
    var extra = left - raw.reduce(function (s, r) { return s + r.n; }, 0);
    raw.slice().sort(function (a, b) { return b.f - a.f; }).slice(0, extra).forEach(function (r) { r.n++; });
    raw.forEach(function (r) {
      var p = TIERS[r.k].filter(function (x) { return recent.indexOf(x) < 0 && out.indexOf(x) < 0; });
      if (p.length < r.n) p = TIERS[r.k].filter(function (x) { return out.indexOf(x) < 0; });
      shuffle(p).slice(0, r.n).forEach(function (x) { out.push(x); });
    });
    shuffle(out);
    recent = out.concat(recent).slice(0, 260); save("isla10-recent", recent);
    return { words: out, tag: tag };
  }
  // The word plan: each challenge has its own words (js/plan.js), so one trip through
  // the game spells every word on the list. Up to two review words come along, and
  // short challenges are topped up with words that haven't been spelled yet.
  function seen() { return load("isla10-seen", {}); }
  function pickPlan(opts) {
    var mix = opts.mix || { one: S.one, two: S.two, three: S.three }, out = [], tag = {}, sn = seen();
    function okTier(w) { return (mix[tierOf(w)] || 0) > 0; }
    var missed = load("isla10-missed", {}), rev = Object.keys(missed).filter(function (w) { return WORDS.indexOf(w) >= 0 && okTier(w) && opts.plan.indexOf(w) < 0; });
    rev.sort(function (a, b) { return missed[b] - missed[a]; });
    shuffle(rev.slice(0, 6)).slice(0, Math.min(2, rev.length)).forEach(function (w) { out.push(w); tag[w] = "review"; });
    opts.plan.forEach(function (w) { if ((opts.block || okTier(w)) && out.indexOf(w) < 0) { out.push(w); tag[w] = opts.block ? "bee" : "story"; } });
    if (opts.block) return { words: shuffle(out), tag: tag };   // district words: all of them, whatever the mix
    var fresh = shuffle(WORDS.filter(function (w) { return okTier(w) && !sn[w] && out.indexOf(w) < 0; }));
    var extra = opts.unseen || 0;   // the finale gathers words that were never spelled
    fresh.slice(0, extra).forEach(function (w) { out.push(w); tag[w] = "new"; });
    fresh = fresh.slice(extra);
    var others = shuffle(WORDS.filter(function (w) { return okTier(w) && out.indexOf(w) < 0; }));
    while (out.length < (opts.min || 10) && (fresh.length || others.length)) { var w = fresh.length ? fresh.shift() : others.shift(); if (out.indexOf(w) < 0) out.push(w); }
    return { words: shuffle(out), tag: tag };
  }
  function noteMiss(word) { var m = load("isla10-missed", {}); m[word] = (m[word] || 0) + 1; save("isla10-missed", m); }
  function noteRight(word) {
    var st = load("isla10-stats", { right: 0 }); st.right++; save("isla10-stats", st);
    var sn = seen(); sn[word] = (sn[word] || 0) + 1; save("isla10-seen", sn);
    var m = load("isla10-missed", {}); if (m[word]) { m[word] = Math.max(0, m[word] - 0.5); if (!m[word]) delete m[word]; save("isla10-missed", m); }
  }

  // ---------------------------------------------------------------- keyboard
  var ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  var typed = "", accept = null, locked = true;
  function buildKeys() {
    var kb = $("kb"); kb.innerHTML = "";
    ROWS.forEach(function (row, i) {
      var r = document.createElement("div"); r.className = "kr";
      if (i === 2) r.appendChild(key("-", "-", "k-sm"));
      row.split("").forEach(function (ch) { r.appendChild(key(ch, ch)); });
      if (i === 2) r.appendChild(key("⌫", "back", "k-wide k-back"));
      kb.appendChild(r);
    });
    var r4 = document.createElement("div"); r4.className = "kr";
    r4.appendChild(key("'", "'", "k-sm"));
    r4.appendChild(key("space", " ", "k-space"));
    r4.appendChild(key("Cast!", "enter", "k-enter"));
    kb.appendChild(r4);
    $("helpBtn").addEventListener("pointerdown", function (e) { e.preventDefault(); useHelp(); });
  }
  function key(label, val, cls) {
    var b = document.createElement("button"); b.className = "k " + (cls || ""); b.textContent = label; b.dataset.v = val;
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); press(val); b.classList.add("down"); setTimeout(function () { b.classList.remove("down"); }, 120); });
    return b;
  }
  function press(v) {
    if (locked) return;
    if (v === "back") { typed = typed.slice(0, -1); AUDIO.sfx("key"); }
    else if (v === "enter") { if (typed.trim()) { AUDIO.sfx("tap"); var f = accept; if (f) f(typed); } return; }
    else if (typed.length < 26) { typed += v; AUDIO.sfx("key"); }
    drawTyped();
  }
  document.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("spelling") || locked) return;
    if (e.key === "Backspace") { e.preventDefault(); press("back"); }
    else if (e.key === "Enter") { e.preventDefault(); press("enter"); }
    else if (/^[a-zA-Z\- ']$/.test(e.key)) { e.preventDefault(); press(e.key.toLowerCase()); }
  });
  var lenHint = 0, inputMode = false;
  function setInput(on) { inputMode = on; $("flash").classList.toggle("input", on); }
  function drawTyped(state) {
    var box = $("typed"); box.innerHTML = "";
    var n = Math.max(typed.length, lenHint);
    for (var i = 0; i < n; i++) {
      var ch = typed[i], s = document.createElement("span");
      s.className = "tile" + (ch == null ? " empty" : "") + (ch === " " ? " sp" : "") + (state ? " " + state : "");
      s.textContent = ch == null ? "" : ch === " " ? "·" : ch;
      s.style.animationDelay = (i * 0.03) + "s";
      box.appendChild(s);
    }
    if (!n || !state) { var c = document.createElement("span"); c.className = "caret"; box.appendChild(c); }
    box.classList.toggle("long", n > 11);
  }
  var cur = "";
  function waitInput() { return new Promise(function (res) { accept = function (v) { accept = null; res(v); }; if (window.__autoSpell) setTimeout(function () { if (accept) accept(window.__autoSpell === "miss" && Math.random() < 0.3 ? "zzz" : cur); }, 50); }); }

  // ---------------------------------------------------------------- UI helpers
  function setMsg(html, cls) { var m = $("spMsg"); m.className = "spmsg " + (cls || ""); m.innerHTML = html; }
  function showCard(mode, word) { $("flash").className = "flash " + mode + (inputMode ? " input" : ""); $("flashWord").textContent = word || ""; }
  function pips(done, total) {
    var p = $("spPips"); p.innerHTML = "";
    for (var i = 0; i < total; i++) { var d = document.createElement("i"); if (i < done) d.className = "on"; p.appendChild(d); }
    $("spCount").textContent = done + " / " + total;
  }
  function foeBar(k) { $("foeFill").style.width = Math.max(0, (1 - k) * 100) + "%"; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function setClue(word) {
    var c = (window.ALLCLUES && ALLCLUES[word]) || (window.STORY && STORY.CLUES[word]) || "";
    $("clue").innerHTML = c ? "<b>Clue:</b> " + c.replace(/&/g, "&amp;").replace(/</g, "&lt;") : "";
    $("clue").classList.toggle("on", !!c);
  }

  // the flash timer bar
  function flash(word, sec) {
    return new Promise(function (res) {
      showCard("show", word);
      AUDIO.sfx("flash");
      if (S.voice) AUDIO.say(word);
      var bar = $("flashBar"), dur = (sec || S.flash) * 1000, t0 = performance.now();
      bar.style.transition = "none"; bar.style.width = "100%";
      requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.transition = "width " + dur + "ms linear"; bar.style.width = "0%"; }); });
      var tickT = setInterval(function () { if (performance.now() - t0 < dur - 200) AUDIO.sfx("tick"); }, 1000);
      setTimeout(function () { clearInterval(tickT); showCard("gone", word); res(); }, dur);
    });
  }
  function diffHTML(typedW, word) {
    var out = "";
    for (var i = 0; i < word.length; i++) {
      var ok = typedW[i] && typedW[i].toLowerCase() === word[i];
      out += '<b class="' + (ok ? "ok" : "fix") + '">' + (word[i] === " " ? "&nbsp;" : word[i]) + "</b>";
    }
    return out;
  }

  // ---------------------------------------------------------------- helper power ("Second Look")
  var power = 0, helping = false, helpName = "Second Look";
  function drawPower() {
    var p = $("power"); p.innerHTML = "";
    for (var i = 0; i < 3; i++) { var d = document.createElement("i"); if (i < power) d.className = "on"; p.appendChild(d); }
    $("helpBtn").classList.toggle("ready", power >= 3 && inputMode && !locked);
    $("helpBtn").innerHTML = "✦ " + helpName;
  }
  function useHelp() {
    if (power < 3 || helping || locked || !inputMode || !cur) return;
    helping = true; power = 0; locked = true; AUDIO.sfx("star");
    var keep = typed; setInput(false); drawPower();
    setMsg("Here it is again. Look carefully!", "look");
    flash(cur, Math.max(2, S.flash)).then(function () { typed = keep; setInput(true); locked = false; helping = false; drawTyped(); setMsg("Now spell it!", "go"); drawPower(); });
  }

  // ---------------------------------------------------------------- one challenge
  var running = false;
  function run(o) {
    S = o.settings; running = true;
    var total = o.total || 10, done = 0, combo = 0, misses = 0, asked = -1;
    var P = pick(total, { pool: o.pool, mix: o.mix, plan: o.plan, block: o.block, words: o.words, unseen: o.unseen, min: o.min }), queue = P.words.slice(), missedOnce = {};
    if (o.plan || o.words) total = P.words.length;
    helpName = o.helpName || "Second Look"; power = o.keepPower ? power : 0;
    document.body.classList.add("spelling");
    document.body.classList.toggle("battle", o.type === "battle");
    $("spTitle").textContent = o.title; $("spGoal").textContent = o.goal; $("foeName").textContent = o.foe || "";
    foeBar(0); pips(0, total); drawPower();
    var enterKey = document.querySelector(".k-enter"); if (enterKey) enterKey.textContent = o.type === "battle" ? "Cast!" : "Go!";
    typed = ""; lenHint = 0; drawTyped(); locked = true; setInput(false);
    setMsg(o.goal, "look"); showCard("ready", ""); setClue("");

    function oneWord() {
      if (done >= total || !running) return Promise.resolve();
      var word = queue.shift(); cur = word;
      typed = ""; lenHint = S.showCount ? word.length : 0; locked = true; setInput(false); drawPower();
      $("tierTag").textContent = TIER_NAMES[tierOf(word)] + (P.tag[word] === "review" ? " · Review" : P.tag[word] === "story" ? " · Story word" : P.tag[word] === "new" ? " · New word" : P.tag[word] === "bee" || (window.BLOCK && BLOCK.has[word]) ? " · District list" : "");
      $("tierTag").className = "tier " + tierOf(word);
      drawTyped(); setClue(""); showCard("ready", "");
      var before = (o.beforeWord && asked !== done) ? (asked = done, Promise.resolve(o.beforeWord(done, total))) : Promise.resolve();
      return before.then(function () {
        if (!running) return;
        setMsg("Look carefully...", "look");
        return sleep(done === 0 ? 1200 : 650).then(function () { setClue(word); return flash(word); }).then(function () {
          setMsg(o.type === "battle" ? "Now spell it to cast your spell!" : "Now spell it!", "go");
          setInput(true); locked = false; drawTyped(); drawPower();
          return waitInput();
        }).then(function (ans) {
          locked = true; drawPower();
          if (spellMatch(ans, word)) {
            done++; combo++; power = Math.min(3, power + 1);
            drawTyped("good"); showCard("reveal good", word); AUDIO.sfx("correct");
            var cheers = ["Brilliant!", "Perfect!", "Amazing!", "You got it!", "Wonderful!", "Spot on!", "Superb!", "Fantastic!"];
            setMsg(cheers[Math.floor(Math.random() * cheers.length)] + (combo >= 3 ? ' <span class="combo">' + combo + " in a row!</span>" : ""), "yay");
            noteRight(word); pips(done, total); foeBar(done / total); drawPower();
            return o.onCorrect(done, word, combo, total).then(function () { return sleep(250); });
          }
          combo = 0; misses++; power = Math.max(0, power - 1);
          drawTyped("bad"); AUDIO.sfx("wrong"); noteMiss(word); drawPower();
          return sleep(650).then(function () {
            setInput(false); showCard("reveal bad", word); $("flashWord").innerHTML = diffHTML(ans, word);
            setMsg("So close! Here's how it's spelled. Type it once to practice.", "oops");
            return sleep(900).then(function copy() {
              typed = ""; lenHint = 0; locked = false; drawTyped(); $("flash").classList.add("copy");
              return waitInput().then(function (again) {
                locked = true;
                if (spellMatch(again, word)) {
                  $("flash").classList.remove("copy");
                  drawTyped("good"); setMsg("Good practice! That word will come back later.", "go");
                  var at = Math.min(queue.length, missedOnce[word] ? 1 : 3); missedOnce[word] = true;
                  queue.splice(at, 0, word);
                  return o.onMiss(word).then(function () { return sleep(400); });
                }
                drawTyped("bad"); AUDIO.sfx("wrong"); setMsg("Look at each letter and try again.", "oops");
                return sleep(700).then(copy);
              });
            });
          });
        });
      }).then(function () { if (running) return oneWord(); });
    }
    return Promise.resolve(o.begin ? o.begin() : null).then(oneWord).then(function () {
      var ok = running; running = false; locked = true; setInput(false); setClue("");
      if (!ok) return { aborted: true };
      setMsg(o.doneText || "You did it!", "yay"); showCard("ready", "");
      return sleep(900).then(function () { document.body.classList.remove("spelling", "battle", "picking"); return { misses: misses, stars: misses === 0 ? 3 : misses <= 2 ? 2 : 1 }; });
    });
  }
  function abort() { running = false; locked = true; accept = null; document.body.classList.remove("spelling", "battle", "picking"); }

  return { seen: seen, buildKeys: buildKeys, run: run, pick: pick, abort: abort, missed: function () { return load("isla10-missed", {}); }, setSettings: function (s) { S = s; }, setMsg: setMsg, isRunning: function () { return running; } };
})();
