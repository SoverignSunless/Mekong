// Checks story.js and the maps for mistakes without opening the game.
// Run it from the main folder after changing story.js or a map:
//   node tools/check_story.js
// It prints "No problems found." or a list of things to fix.
const fs = require("fs"), path = require("path"), vm = require("vm");

const root = path.join(__dirname, "..");
const box = { window: {} };
vm.createContext(box);
for (const file of ["story.js", "js/maps.js"]) vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), box, { filename: file });
const { SCENES, CAST, START, MAPS, TILE_INFO } = box;

const problems = [];
const bad = (scene, msg) => { const p = scene + ": " + msg; if (!problems.includes(p)) problems.push(p); };

// same name rules as the game (js/engine.js, who())
const NAME_FIX = { "grandmother": "grandma", "uncle tou": "tou", "you": "player", "the player": "player" };
const who = name => { name = name.trim().toLowerCase(); return NAME_FIX[name] || name.replace(/\s+/g, ""); };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const LIGHTS = ["day", "night", "dawn", "dusk", "cold"];
const WEATHER = ["none", "rain", "snow", "dust", "embers"];

function mapTools(id) {
  const tiles = MAPS[id].tiles, h = tiles.length, w = tiles[0].length;
  const tile = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? "^" : tiles[y][x];
  const open = (x, y, planeGone) => { let t = tile(x, y); if (t === "P" && planeGone) t = "a"; return !TILE_INFO.solid.includes(t); };
  // is there a way to walk from a to b without going through walls? (people can squeeze past each other)
  const path = (ax, ay, bx, by, planeGone) => {
    const seen = new Set([ax + "," + ay]), q = [[ax, ay]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === bx && y === by) return true;
      for (const d of Object.values(DIRS)) {
        const nx = x + d[0], ny = y + d[1], k = nx + "," + ny;
        if (seen.has(k) || !open(nx, ny, planeGone)) continue;
        seen.add(k); q.push([nx, ny]);
      }
    }
    return false;
  };
  return { w, h, tile, open, path };
}

const edges = [];
// things to check once per scene
for (const id in SCENES) {
  const s = SCENES[id];
  if (!s.note || !s.note.title || !s.note.text || !s.note.text.length) bad(id, "no history note");
  s.lines.forEach((l, i) => { if (!CAST[l.who]) bad(id, "line " + (i + 1) + " is said by " + l.who + ", who isn't in CAST"); });
  // keep lines short so they fit the dialogue box on a phone
  s.lines.forEach((l, i) => { const w = l.text.split(/\s+/).filter(Boolean).length; if (w > 12) bad(id, "line " + (i + 1) + " has " + w + " words (keep it to 12)"); });
  if (!s.choices && !s.next && !s.ending) bad(id, "doesn't lead anywhere (no choices, next or ending)");
  (s.choices || []).forEach(c => { if (!SCENES[c.to]) bad(id, "a choice goes to " + c.to + ", which doesn't exist"); else edges.push([id, c.to]); });
  if (s.next) { if (!SCENES[s.next]) bad(id, "next goes to " + s.next + ", which doesn't exist"); else edges.push([id, s.next]); }
  if (s.time && !LIGHTS.includes(s.time)) bad(id, "time should be one of " + LIGHTS.join(", "));
  if (s.weather && !WEATHER.includes(s.weather)) bad(id, "weather should be one of " + WEATHER.join(", "));
  if (!MAPS[s.map]) { bad(id, "map " + s.map + " doesn't exist yet (the game will show To be continued)"); continue; }
  const M = mapTools(s.map);
  if (s.cast) {
    const taken = {};
    for (const k in s.cast) {
      const [x, y] = s.cast[k];
      if (!M.open(x, y)) bad(id, "the cast puts " + k + " on a wall or off the map at " + x + "," + y + " (tile " + JSON.stringify(M.tile(x, y)) + ")");
      if (taken[x + "," + y]) bad(id, "the cast puts " + k + " and " + taken[x + "," + y] + " on the same tile");
      taken[x + "," + y] = k;
    }
    if ((s.steps || [])[0] !== "fade in") bad(id, "has a cast, so the first step should be \"fade in\"");
  }
}

// Then play every route through the story, keeping track of who is standing where,
// because a scene without a cast keeps the people from the scene before it.
function play(id, before) {
  const s = SCENES[id];
  const flags = Object.assign({}, before.flags);
  (s.set || []).forEach(f => { flags[f] = true; });
  const cond = c => !c || (c[0] === "!" ? !flags[c.slice(1)] : !!flags[c]);
  let at = {}, planeGone = false;
  if (MAPS[s.map]) {
    const M = mapTools(s.map);
    if (before.map === s.map && !s.cast) { at = JSON.parse(JSON.stringify(before.at)); planeGone = before.planeGone; }
    else {
      if (before.map === s.map) planeGone = before.planeGone;
      for (const k in s.cast || {}) { const c = s.cast[k]; if (!c[4] || cond(c[4])) at[k] = [c[0], c[1]]; }
      if (!at.player) at.player = [Math.floor(M.w / 2), Math.floor(M.h / 2)];
    }
    steps(id, s, M, at, () => planeGone, v => { planeGone = v; });
  }
  const after = { map: s.map, at, planeGone, flags };
  if (s.ending) return;
  if (s.next) return SCENES[s.next] && play(s.next, after);
  (s.choices || []).forEach(c => {
    if (!SCENES[c.to] || (c.needs && !flags[c.needs])) return;
    const f2 = Object.assign({}, flags); (c.set || []).forEach(f => { f2[f] = true; });
    play(c.to, Object.assign({}, after, { flags: f2 }));
  });
}

function steps(id, s, M, at, gone, setGone) {
  const need = (name, step) => { if (!at[name]) { bad(id, "\"" + step + "\" uses " + name + ", who isn't in this scene on every way you can get here"); return false; } return true; };
  const walk = (name, x, y, step) => {
    if (!need(name, step)) return;
    if (!M.open(x, y, gone())) bad(id, "\"" + step + "\" ends on a wall or off the map");
    else if (!M.path(at[name][0], at[name][1], x, y, gone())) bad(id, "\"" + step + "\" has no way through (they'd walk through a wall)");
    at[name] = [x, y];
  };
  (s.steps || []).forEach(raw => {
    const st = String(raw).trim();
    let m;
    if (/^fade (in|out)$/i.test(st) || /^say all$/i.test(st) || /^shake$/i.test(st) || /^searchlight (on|off)$/i.test(st) || /^wait [\d.]+$/i.test(st)) return;
    if ((m = /^say (\d+)(?:\s*-\s*(\d+))?$/i.exec(st))) {
      const a = +m[1], b = +(m[2] || m[1]);
      if (a < 1 || b > s.lines.length || a > b) bad(id, "\"" + st + "\" but the scene has " + s.lines.length + " lines");
      return;
    }
    if ((m = /^camera (?:pans|moves|goes) to (\d+)\s*,\s*(\d+)$/i.exec(st))) { if (+m[1] >= M.w || +m[2] >= M.h) bad(id, "\"" + st + "\" is off the map"); return; }
    if ((m = /^camera follows ([\w ]+)$/i.exec(st))) { need(who(m[1]), st); return; }
    if ((m = /^free walk until (?:the )?player reaches (\d+)\s*,\s*(\d+)\s*(?::\s*(.*))?$/i.exec(st))) { walk("player", +m[1], +m[2], st); return; }
    if ((m = /^free walk until (?:the )?player talks to ([\w ]+?)\s*(?::\s*(.*))?$/i.exec(st))) {
      const t = who(m[1]);
      if (!s.lines.some(l => l.talk === t)) bad(id, "\"" + st + "\" but no line has talk: \"" + t + "\"");
      if (!at[t] && !(MAPS[s.map].spots || {})[t]) bad(id, "\"" + st + "\" but " + t + " isn't in this scene");
      return;
    }
    if (/^plane takes off$/i.test(st)) { setGone(true); return; }
    if ((m = /^crowd (?:rushes|runs|walks|moves) to (\d+)\s*,\s*(\d+)$/i.exec(st))) {
      if (!M.open(+m[1], +m[2], gone())) bad(id, "\"" + st + "\" ends on a wall or off the map");
      Object.keys(at).filter(k => /^crowd/.test(k)).forEach((k, i) => { at[k] = [+m[1] + (i % 5) - 2, +m[2] + Math.floor(i / 5)]; });
      return;
    }
    if (/^crowd leaves$/i.test(st)) { Object.keys(at).filter(k => /^crowd/.test(k)).forEach(k => { delete at[k]; }); return; }
    if ((m = /^weather (\w+)$/i.exec(st))) { if (!WEATHER.includes(m[1].toLowerCase())) bad(id, "\"" + st + "\": weather should be one of " + WEATHER.join(", ")); return; }
    if ((m = /^light (\w+)$/i.exec(st))) { if (!LIGHTS.includes(m[1].toLowerCase())) bad(id, "\"" + st + "\": light should be one of " + LIGHTS.join(", ")); return; }
    if ((m = /^([\w ]+?) (walks|walk|runs|run) to (\d+)\s*,\s*(\d+)$/i.exec(st))) { walk(who(m[1]), +m[3], +m[4], st); return; }
    if ((m = /^([\w ]+?) (?:walks|walk|runs|run) (up|down|left|right) (\d+)$/i.exec(st))) {
      const n = who(m[1]); if (!need(n, st)) return;
      const d = DIRS[m[2].toLowerCase()];
      walk(n, at[n][0] + d[0] * +m[3], at[n][1] + d[1] * +m[3], st);
      return;
    }
    if ((m = /^([\w ]+?) appears at (\d+)\s*,\s*(\d+)(?: facing (\w+))?$/i.exec(st))) {
      if (m[4] && !DIRS[m[4].toLowerCase()]) bad(id, "\"" + st + "\": facing should be up, down, left or right");
      if (!M.open(+m[2], +m[3], gone())) bad(id, "\"" + st + "\" is on a wall or off the map");
      at[who(m[1])] = [+m[2], +m[3]];
      return;
    }
    if ((m = /^([\w ]+?) (?:faces|face|turns to|looks at) ([\w ]+)$/i.exec(st))) {
      need(who(m[1]), st);
      const t = m[2].toLowerCase();
      if (!DIRS[t]) need(who(t), st);
      return;
    }
    if ((m = /^([\w ]+?) (?:leaves|disappears|exits)$/i.exec(st))) { const n = who(m[1]); if (need(n, st)) delete at[n]; return; }
    bad(id, "the game won't understand the step \"" + st + "\"");
  });
}
if (SCENES[START]) play(START, { map: null, at: {}, planeGone: false, flags: {} });

// a scene on a new map has to bring its own cast, or nobody would be standing anywhere
for (const [a, b] of edges) if (SCENES[a].map !== SCENES[b].map && !SCENES[b].cast) bad(b, "is on a different map than " + a + " but has no cast");

// every scene can be reached from the start
const seen = new Set([START]), queue = [START];
while (queue.length) { const id = queue.shift(); edges.filter(e => e[0] === id).forEach(e => { if (!seen.has(e[1])) { seen.add(e[1]); queue.push(e[1]); } }); }
for (const id in SCENES) if (!seen.has(id)) bad(id, "can't be reached from the start");

const endings = Object.keys(SCENES).filter(k => SCENES[k].ending).map(k => SCENES[k].ending);
console.log(Object.keys(SCENES).length + " scenes, " + endings.length + " endings: " + endings.join(", "));
console.log(problems.length ? problems.length + " problem(s):\n  " + problems.join("\n  ") : "No problems found.");
process.exit(problems.length ? 1 : 0);
