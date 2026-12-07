// ============================================================================
//  ISLA AND THE EQUATION — MATH PUZZLES
//  Isla is the math one. A few challenges are number puzzles instead of words:
//  converting Rocky's base-six numbers, checking a probe's path, counting down.
//  Each problem has a hint (Isla's own trick) that shows after a miss.
// ============================================================================
window.MATH = (function () {
  var css = document.createElement("style");
  css.textContent = [
    "#mathUI{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(560px,96vw);z-index:30;display:none;font-family:inherit}",
    "body.mathing #mathUI{display:block}",
    "body.mathing #hud,body.mathing .hudtr{opacity:.35}",
    "#mathUI .card{background:linear-gradient(180deg,#fdfbf4,#f1ead8);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 0 0 3px #fff;padding:14px 16px 12px;color:#2a2030}",
    "#mathUI .mt{display:flex;justify-content:space-between;align-items:center;font-weight:800;color:#5a3ab0;font-size:15px;letter-spacing:.02em}",
    "#mathUI .pips{display:flex;gap:5px}#mathUI .pips i{width:11px;height:11px;border-radius:50%;background:#d8d0e8}#mathUI .pips i.on{background:#5ad890;box-shadow:0 0 8px #5ad890}",
    "#mathUI .board{margin:10px 0 8px;background:#fff;border-radius:14px;padding:12px 14px;box-shadow:inset 0 0 0 2px #e4dcf0;min-height:58px}",
    "#mathUI .q{font-size:19px;line-height:1.35;font-weight:700}",
    "#mathUI .q b{color:#c8501e}",
    "#mathUI .hint{font-size:14px;color:#6a5a7a;margin-top:6px;display:none}#mathUI .hint.on{display:block}",
    "#mathUI .ans{display:flex;align-items:center;gap:10px;margin:6px 0 10px}",
    "#mathUI .ans .box{flex:1;height:48px;border-radius:12px;background:#2a2040;color:#ffe68a;font:800 30px/48px ui-monospace,Menlo,monospace;text-align:center;letter-spacing:.12em}",
    "#mathUI .ans .box.good{background:#2a8a4a;color:#fff}#mathUI .ans .box.bad{background:#a83a3a;color:#fff;animation:mshake .35s}",
    "@keyframes mshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}",
    "#mathUI .msg{font-weight:800;font-size:15px;color:#2a8a4a;min-width:120px;text-align:right}",
    "#mathUI .pad{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}",
    "#mathUI .pad button{height:46px;border:0;border-radius:12px;background:#fff;box-shadow:0 3px 0 #cfc4e0;font:800 21px inherit;color:#3a2a5a;cursor:pointer}",
    "#mathUI .pad button:active{transform:translateY(2px);box-shadow:0 1px 0 #cfc4e0}",
    "#mathUI .pad .go{grid-column:span 2;background:#ffcf4a;box-shadow:0 3px 0 #c89a1a}#mathUI .pad .bk{background:#efe8f8}",
  ].join("\n");
  document.head.appendChild(css);
  var ui = document.createElement("div"); ui.id = "mathUI";
  ui.innerHTML = '<div class="card"><div class="mt"><span id="mTitle"></span><span class="pips" id="mPips"></span></div>' +
    '<div class="board"><div class="q" id="mQ"></div><div class="hint" id="mHint"></div></div>' +
    '<div class="ans"><div class="box" id="mBox"></div><div class="msg" id="mMsg"></div></div><div class="pad" id="mPad"></div></div>';
  document.body.appendChild(ui);
  function $(id) { return document.getElementById(id); }
  var typed = "", accept = null, locked = true;
  "1 2 3 4 5 6 7 8 9 0 ⌫ Go".split(" ").forEach(function (k) {
    var b = document.createElement("button"); b.textContent = k; if (k === "Go") b.className = "go"; if (k === "⌫") b.className = "bk";
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); press(k); }); $("mPad").appendChild(b);
  });
  function press(k) {
    if (locked) return;
    if (k === "⌫") typed = typed.slice(0, -1);
    else if (k === "Go") { if (typed && accept) { var f = accept; accept = null; f(typed); } return; }
    else if (typed.length < 7) typed += k;
    AUDIO.sfx("key"); draw();
  }
  document.addEventListener("keydown", function (e) {
    if (!document.body.classList.contains("mathing") || locked) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); } else if (e.key === "Backspace") { e.preventDefault(); press("⌫"); } else if (e.key === "Enter") { e.preventDefault(); press("Go"); }
  });
  function draw(st) { var b = $("mBox"); b.textContent = typed || " "; b.className = "box" + (st ? " " + st : ""); }
  function pips(n, t) { var p = $("mPips"); p.innerHTML = ""; for (var i = 0; i < t; i++) { var d = document.createElement("i"); if (i < n) d.className = "on"; p.appendChild(d); } }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function wait() { return new Promise(function (res) { accept = res; if (window.__autoSpell) setTimeout(function () { if (accept) { var f = accept; accept = null; f(String(cur.a)); } }, 50); }); }
  var cur = null;
  function run(o) {
    var list = o.problems, done = 0, misses = 0;
    document.body.classList.add("mathing"); $("mTitle").textContent = o.title; pips(0, list.length);
    function one(i) {
      if (i >= list.length) return Promise.resolve();
      cur = list[i]; typed = ""; draw(); $("mQ").innerHTML = cur.q; $("mHint").classList.remove("on"); $("mHint").innerHTML = cur.hint || ""; $("mMsg").textContent = "";
      locked = false; var tries = 0;
      function attempt() {
        return wait().then(function (v) {
          locked = true;
          if (String(+v) === String(cur.a)) {
            done++; pips(done, list.length); draw("good"); AUDIO.sfx("correct"); $("mMsg").textContent = ["Exactly!", "Correct!", "Math magic!", "Spot on!"][i % 4];
            return Promise.resolve(o.onCorrect(done, String(cur.a))).then(function () { return sleep(500); });
          }
          misses++; tries++; draw("bad"); AUDIO.sfx("wrong"); $("mMsg").textContent = "Not quite...";
          if (cur.hint) $("mHint").classList.add("on");
          return sleep(800).then(function () { typed = ""; draw(); locked = false; if (tries >= 3) { $("mMsg").textContent = "It's " + cur.a + "."; } return attempt(); });
        });
      }
      return attempt().then(function () { return one(i + 1); });
    }
    return sleep(400).then(function () { return one(0); }).then(function () {
      document.body.classList.remove("mathing"); locked = true;
      return { misses: misses, stars: misses === 0 ? 3 : misses <= 2 ? 2 : 1 };
    });
  }
  return { run: run };
})();
