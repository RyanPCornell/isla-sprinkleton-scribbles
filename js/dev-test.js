// Test helpers, loaded only with ?test in the address. Steps the game by hand,
// with a fake clock, so challenges can run while the browser tab is hidden.
window.__errs = [];
window.addEventListener("error", function (e) { __errs.push(e.message + " @" + e.filename + ":" + e.lineno); });
window.addEventListener("unhandledrejection", function (e) { __errs.push(String(e.reason && e.reason.stack || e.reason).slice(0, 300)); });
(function () {
  var realST = window.setTimeout.bind(window); window.__realST = realST; var q = [], now = 0, id = 1;
  window.setTimeout = function (fn, ms) { var o = { id: id++, t: now + (ms || 0), fn: fn }; q.push(o); return o.id; };
  window.clearTimeout = function (i) { q = q.filter(function (o) { return o.id !== i; }); };
  window.setInterval = function (fn, ms) { var o = { id: id++, t: now + ms, fn: fn, every: ms }; q.push(o); return o.id; };
  window.clearInterval = window.clearTimeout;
  window.__tickTimers = function (ms) { now += ms; for (;;) { q.sort(function (a, b) { return a.t - b.t; }); var o = q[0]; if (!o || o.t > now) break; if (o.every) o.t += o.every; else q.shift(); try { o.fn(); } catch (e) { __errs.push("timer " + e.message); } } };
})();
window.__step = async function (n) { for (var k = 0; k < n; k++) { __adv(0.25); __tickTimers(250); await new Promise(function (r) { __realST(r, 12); }); if (document.getElementById("dialog").classList.contains("on")) document.getElementById("dialog").dispatchEvent(new PointerEvent("pointerdown")); } };
window.__state = function () { return { world: __isla.P().world, stage: __isla.P().stage, body: document.body.className, prog: (document.body.innerText.match(/\d+ \/ 10/) || [""])[0], hud: document.getElementById("hudNum").textContent, errs: __errs.slice(0, 5) }; };
window.__run = async function (world, stage, n) {
  __isla.S.flash = 0.3; window.__autoSpell = true; var P = __isla.P(); P.introSeen = true; P.world = world; __isla.setStage(stage); P.letters = [0, 1, 2, 3, 4];
  __isla.enterWorld(world, false); await __step(16);
  __isla.startChallenge(); await __step(n || 60);
  return __state();
};
// look at one challenge, finished: walk in, start it, then show its completed state with the UI hidden
window.__peek = async function (world, stage) {
  await __run(world, stage, 10);
  var W = KIT.get(STORY.WORLDS[world].world || STORY.WORLDS[world].id), st = W.stages[stage];
  if (st.done) st.done();
  ["spellUI", "kb", "hud", "dialog", "mathUI"].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.visibility = "hidden"; });
  await __step(2);
  return __state();
};
window.__unpeek = function () { ["spellUI", "kb", "hud", "dialog", "mathUI"].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.visibility = ""; }); };
// play a cutscene by hand: __cine("launch") then __cadv(seconds) between screenshots
window.__cine = function (name) { window.__unpeek(); document.body.className = ""; window.__cdone = false; CINE.play(name).then(function () { window.__cdone = true; }); return name; };
window.__cadv = async function (sec) { for (var k = 0; k < sec * 4 && !window.__cdone; k++) { __adv(0.25); __tickTimers(250); await new Promise(function (r) { __realST(r, 4); }); } return { done: window.__cdone, errs: __errs.slice(0, 5) }; };
