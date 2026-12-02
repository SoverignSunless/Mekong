// All the art: colors, characters, tiles and trees, drawn in code.
// The palette is based on paj ntaub story-cloth colors (indigo, red, green, white).
var PAL = {
  ink: "#15101e", ink2: "#251d33", black: "#0b0912",
  indigo0: "#161a3d", indigo1: "#232c6b", indigo2: "#34449a", indigo3: "#5a6fd0",
  red0: "#6e1820", red1: "#b52a2a", red2: "#e2553e", pink: "#e0609a",
  green0: "#14301f", green1: "#1f4f33", green2: "#357d43", green3: "#5ea94c", green4: "#a6d86c",
  cream: "#f3ecd9", cream2: "#cfc2a4",
  earth0: "#2f1d14", earth1: "#553521", earth2: "#7f5232", earth3: "#b07c49", earth4: "#dcb177",
  skin1: "#5a3622", skin2: "#8a5737", skin3: "#ad7650", skin4: "#cf9a72", skin5: "#ecc7a2",
  gold: "#f0c24a", gold2: "#f8e08e",
  grey0: "#34343f", grey1: "#5f6170", grey2: "#9a9cab", grey3: "#d2d4de",
  water0: "#0f2442", water1: "#1c4777", water2: "#3a7fb3", water3: "#86c2e2",
  olive0: "#33381b", olive1: "#565e2c", olive2: "#838c42",
  teal: "#2b8a85", teal2: "#5cc0b5", denim: "#3a5a8f", denim2: "#5677b0", tan: "#b29466"
};

var SPRITES = (function () {
  "use strict";

  // --- Template helpers ---
  // M("abc.....") mirrors half a row into a full 16-pixel row
  function M(h) { return h + h.split("").reverse().join(""); }
  var E = "................";

  // heads: rows 0-8 (braids hang lower)
  var HEADS = {
    short: {
      down: [E, M("....oooo"), M("...ohhhh"), M("..ohhHhh"), M("..ohhhhh"), M("..ohssss"), M("..osesss"), M("..osesss"), M("...ossss")],
      up:   [E, M("....oooo"), M("...ohhhh"), M("..ohhhhh"), M("..ohhhHh"), M("..ohhhhh"), M("..ohhhhh"), M("..oshhhh"), M("...ossss")],
      left: [E, ".....oooooo.....", "....ohhhhhhoo...", "...ohhhhHhhhho..", "...ohhhhhhhhho..", "..ossshhhhhhho..", "..osesssshhhho..", "..ossssssshhho..", "...osssssshho..."]
    },
    bun: {
      down: [M("......oo"), M(".....ohH"), M("...oohhh"), M("..ohhhhh"), M("..ohhhhs"), M("..ohssss"), M("..osesss"), M("..osesss"), M("...ossss")],
      up:   [M("......oo"), M(".....ohH"), M("...oohhh"), M("..ohhhhh"), M("..ohhhHh"), M("..ohhhhh"), M("..ohhhhh"), M("..oshhhh"), M("...ossss")],
      left: [E, "...........ooo..", "....oooooooohHo.", "...ohhhhHhhhhoo.", "...ohhhhhhhhho..", "..ossshhhhhhho..", "..osesssshhhho..", "..ossssssshhho..", "...osssssshho..."]
    },
    wrap: {
      down: [M("....oooo"), M("...okkkk"), M("..okKkkk"), M("..okkkkk"), M("..oKKKKK"), M("..ohssss"), M("..osesss"), M("..osesss"), M("...ossss")],
      up:   [M("....oooo"), M("...okkkk"), M("..okkkkk"), M("..okkKkk"), M("..oKKKKK"), M("..okkkkk"), M("..ohhhhh"), M("..oshhhh"), M("...ossss")],
      left: [".....oooooo.....", "....okkkkkkoo...", "...okkKkkkkkko..", "...okkkkkkkkko..", "...oKKKKKKKKKo..", "..ossshhhhhhho..", "..osesssshhhho..", "..ossssssshhho..", "...osssssshho..."]
    },
    cap: {
      down: [E, M("....oooo"), M("...okkkk"), M("..okkKkk"), M("..okkkkk"), M(".oKKKKKK"), M("..osesss"), M("..osesss"), M("...ossss")],
      up:   [E, M("....oooo"), M("...okkkk"), M("..okkkkk"), M("..okkkkk"), M("..oKKKKK"), M("..ohhhhh"), M("..oshhhh"), M("...ossss")],
      left: [E, ".....oooooo.....", "....okkkkkkoo...", "...okkKkkkkkko..", "...okkkkkkkkko..", "oKKKKKKKKKKKKo..", "..osesssshhhho..", "..ossssssshhho..", "...osssssshho..."]
    },
    hat: {
      down: [M("......oo"), M("....oonn"), M("..oonnnn"), M("oonnnnnn"), M("oNNNNNNN"), M("..osssss"), M("..osesss"), M("..osssss"), M("...ossss")],
      up:   [M("......oo"), M("....oonn"), M("..oonnnn"), M("oonnnnnn"), M("oNNNNNNN"), M("..ohhhhh"), M("..ohhhhh"), M("..oshhhh"), M("...ossss")],
      left: ["......oooo......", "....oonnnnoo....", "..oonnnnnnnnoo..", "oonnnnnnnnnnnnoo", "oNNNNNNNNNNNNNNo", "..osssshhhhhho..", "..osesssshhhho..", "..ossssssshhho..", "...osssssshho..."]
    },
    braids: {
      down: [E, M("....oooo"), M("...ohhhh"), M("..ohhhhh"), M("..ohhhhs"), M("..ohssss"), M("..ohesss"), M("..ohesss"), M(".ohossss"), M(".oho...."), M(".oho...."), M(".oao....")],
      up:   [E, M("....oooo"), M("...ohhhh"), M("..ohhhhh"), M("..ohhhHh"), M("..ohhhhh"), M("..ohhhhh"), M("..ohhhhh"), M("...ohhhh"), M(".....oho"), M(".....oho"), M(".....oao")],
      left: [E, ".....oooooo.....", "....ohhhhhhoo...", "...ohhhhHhhhho..", "...ohhhhhhhhho..", "..ossshhhhhhho..", "..osesssshhhho..", "..ossssssshhhho.", "...osssssshhho..", "..........oho...", "..........oho...", "..........oao..."]
    },
    curly: {
      down: [M("....oooo"), M("...ohHhh"), M("..ohhhhH"), M("..oHhhhh"), M("..ohhHhh"), M("..ohssss"), M("..osesss"), M("..osesss"), M("...ossss")],
      up:   [M("....oooo"), M("...ohHhh"), M("..ohhhhH"), M("..oHhhhh"), M("..ohhHhh"), M("..ohhhhh"), M("..ohhhhh"), M("..oshhhh"), M("...ossss")],
      left: [".....oooooo.....", "....ohHhhHhoo...", "...ohhhhHhhHho..", "...oHhhhhhhhho..", "...ohhHhhhHhho..", "..ossshhhhhhho..", "..osesssshhhho..", "..ossssssshhho..", "...osssssshho..."]
    }
  };

  // bodies: rows 9-15. frames: 0 = standing, 1 and 2 = walking
  var BODY = {
    down: {
      top: [M("....otta"), M("...oTtta"), M("..osTtta"), M("...obbbb"), M("....obbb")],
      legs: [
        ["....obboobbo....", "....offooffo...."],
        ["....obboobbo....", "....offo.oo....."],
        ["....obboobbo....", ".....oo.offo...."]
      ],
      skirt: [M("...obbbb"), M("...obbbb"), M("...oaaaa")],
      skirtFeet: ["....ofo..ofo....", "....ofo...oo....", "....oo...ofo...."]
    },
    left: {
      top: [".....ottto......", "....otttto......", "....otTTto......", "....obsbbo......", "....obbbbo......"],
      topB: [".....ottto......", "....otttto......", "....otTTto......", "....obbsbo......", "....obbbbo......"],
      legs: [
        [".....obbo.......", "....offfo......."],
        ["....obo.obo.....", "...offo.offo...."],
        ["...obo..obo.....", "..offo..offo...."]
      ],
      skirt: ["....obsbbo......", "...obbbbbo......", "...oaaaaao......"],
      skirtFeet: ["....offo........", "...ofo.ofo......", "....ofoofo......"]
    }
  };

  // extras drawn on top of the body ("." = see-through)
  function grid(rows) { var g = []; for (var i = 0; i < 16; i++) g.push(rows[i] || E); return g; }
  var ACC = {
    baby: {
      down: grid(["", "", "", "", "", "", "", "............ooo.", "...........ohhho", "...........ohsho", "....c......c....", ".....c....c....."]),
      up: grid(["", "", "", "", "", "", "", "", M("......oh"), M(".....ohh"), M("....occc"), M("....ocCc"), M("....oCcC"), M("....occc"), M(".....ooo")]),
      left: grid(["", "", "", "", "", "", "", "", "..........ohho..", ".........ohhhho.", "..........occo..", "..........oCco..", "..........occo..", "..........ooo..."])
    },
    bundle: {
      down: grid(["", "", "", "", "", "", "", "", "", "....c......c....", "....c......c...."]),
      up: grid(["", "", "", "", "", "", "", "", "", M("....oooo"), M("...occcc"), M("...ocCcc"), M("...occcc"), M("....oooo")]),
      left: grid(["", "", "", "", "", "", "", "", "", "..........ooo...", ".........occco..", ".........ocCco..", ".........occco..", "..........ooo..."])
    },
    cane: {
      down: grid(["", "", "", "", "", "", "", "", "", "", "..............q.", "..............q.", "..............q.", "..............q.", "..............q.", "..............q."]),
      up: grid(["", "", "", "", "", "", "", "", "", "", ".q..............", ".q..............", ".q..............", ".q..............", ".q..............", ".q.............."]),
      left: grid(["", "", "", "", "", "", "", "", "", "", "", "..q.............", "..q.............", "..q.............", "..q.............", "..q............."])
    },
    rifle: {
      down: grid(["", "", "", "", "", "", "", "", "", "....c...........", ".....c..........", "......c.........", ".......c........"]),
      up: grid(["", "", "", "", "", "", "............g...", "...........g....", "..........g.....", ".........g......", "........g.......", ".......g........", "......g.........", ".....g.........."]),
      left: grid(["", "", "", "", "", "", "...........g....", "..........g.....", ".........g......", "........g.......", ".......g........"])
    },
    tie: {
      down: grid(["", "", "", "", "", "", "", "", "", "......waaw......", ".......aa.......", ".......aa.......", ".......aa......."]),
      up: grid([]),
      left: grid(["", "", "", "", "", "", "", "", "", "....wa.........."])
    }
  };

  // --- Character looks ---
  var LOOKS = {
    player:    { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.indigo1, topS: PAL.indigo0, accent: PAL.pink, bottom: "#1c1726", feet: PAL.earth1 },
    playerUS:  { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.red1, topS: PAL.red0, accent: PAL.gold, bottom: PAL.denim, feet: PAL.grey0 },
    father:    { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.olive1, topS: PAL.olive0, accent: PAL.olive2, bottom: PAL.ink2, feet: PAL.earth1 },
    mother:    { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: "#1c1726", topS: PAL.ink, accent: PAL.pink, bottom: PAL.indigo0, feet: PAL.earth1, skirt: true, acc: ["baby"], carrier: PAL.red1, carrierHi: PAL.gold },
    grandma:   { style: "wrap", hair: PAL.grey2, hairHi: PAL.grey3, skin: PAL.skin2, top: PAL.indigo1, topS: PAL.indigo0, accent: PAL.green3, bottom: PAL.ink2, feet: PAL.earth1, skirt: true, wrap: "#1c1726", wrapHi: PAL.indigo3, acc: ["cane"] },
    tou:       { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.ink2, topS: PAL.ink, accent: PAL.red1, bottom: PAL.ink2, feet: PAL.earth1, acc: ["bundle"], carrier: PAL.cream2, carrierHi: PAL.red1 },
    soldier:   { style: "cap", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.olive1, topS: PAL.olive0, accent: PAL.red1, bottom: PAL.olive0, feet: PAL.ink, wrap: PAL.olive1, wrapHi: PAL.olive0, acc: ["rifle"], carrier: PAL.earth1 },
    boatman:   { style: "hat", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.water1, topS: PAL.water0, accent: PAL.water2, bottom: PAL.earth1, feet: PAL.skin2, hat: PAL.earth4, hatS: PAL.earth3 },
    fighter:   { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.olive0, topS: PAL.ink2, accent: PAL.earth2, bottom: PAL.ink2, feet: PAL.earth1, acc: ["rifle"], carrier: PAL.earth1 },
    official:  { style: "short", hair: PAL.earth1, hairHi: PAL.earth2, skin: PAL.skin5, top: PAL.cream, topS: PAL.cream2, accent: PAL.water2, bottom: PAL.grey1, feet: PAL.grey0 },
    teacher:   { style: "short", hair: PAL.earth2, hairHi: PAL.earth3, skin: PAL.skin5, top: PAL.tan, topS: PAL.earth2, accent: PAL.red0, bottom: PAL.grey0, feet: PAL.ink, acc: ["tie"] },
    dakota:    { style: "braids", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.teal, topS: "#1f6662", accent: PAL.gold, bottom: PAL.indigo1, feet: PAL.earth1, skirt: true },
    cousin:    { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.denim, topS: "#2a4470", accent: PAL.cream, bottom: PAL.ink2, feet: PAL.grey0 },
    organizer: { style: "bun", hair: PAL.grey2, hairHi: PAL.grey3, skin: PAL.skin4, top: PAL.red0, topS: "#4e1016", accent: PAL.gold, bottom: PAL.grey0, feet: PAL.ink },
    villager:  { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: "#2a2433", topS: PAL.ink, accent: PAL.green3, bottom: PAL.ink2, feet: PAL.earth1 },
    villagerB: { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.indigo1, topS: PAL.indigo0, accent: PAL.red2, bottom: PAL.ink2, feet: PAL.earth1, skirt: true },
    villagerC: { style: "wrap", hair: PAL.grey2, hairHi: PAL.grey3, skin: PAL.skin2, top: PAL.ink2, topS: PAL.ink, accent: PAL.pink, bottom: PAL.indigo0, feet: PAL.earth1, skirt: true, wrap: PAL.indigo0, wrapHi: PAL.red1 },
    villagerD: { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.cream2, topS: PAL.tan, accent: PAL.indigo2, bottom: PAL.indigo1, feet: PAL.earth1 },
    boy:       { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.cream2, topS: PAL.tan, accent: PAL.red2, bottom: PAL.ink2, feet: PAL.skin3 },
    farmer:    { style: "hat", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.indigo0, topS: PAL.ink, accent: PAL.indigo2, bottom: PAL.earth1, feet: PAL.skin2, hat: PAL.earth4, hatS: PAL.earth3 },
    police:    { style: "cap", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.tan, topS: PAL.earth2, accent: PAL.red1, bottom: PAL.earth1, feet: PAL.ink, wrap: PAL.tan, wrapHi: PAL.earth1 },
    marcus:    { style: "curly", hair: "#16121c", hairHi: "#2e2838", skin: PAL.skin1, top: PAL.red1, topS: PAL.red0, accent: PAL.cream, bottom: PAL.denim, feet: PAL.cream }
  };

  function colorMap(L) {
    return {
      o: PAL.ink, e: "#120d18", w: "#ffffff",
      h: L.hair, H: L.hairHi, s: L.skin, S: shade(L.skin),
      t: L.top, T: L.topS || shade(L.top), a: L.accent,
      b: L.bottom, B: shade(L.bottom), f: L.feet,
      k: L.wrap || L.hair, K: L.wrapHi || L.accent,
      n: L.hat || PAL.earth4, N: L.hatS || PAL.earth3,
      c: L.carrier || L.accent, C: L.carrierHi || PAL.gold,
      q: PAL.earth2, g: PAL.grey0
    };
  }
  function shade(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return "rgb(" + Math.round(r * 0.72) + "," + Math.round(g * 0.72) + "," + Math.round(b * 0.78) + ")";
  }

  function compose(L, dir, frame) {
    var d = dir === "up" ? "down" : dir;
    var rows = [];
    var head = HEADS[L.style][dir];
    var body = BODY[d];
    var top = (d === "left" && frame === 2) ? body.topB : body.top;
    if (L.skirt) {
      rows = [top[0], top[1], top[2], body.skirt[0], body.skirt[1], body.skirt[2], body.skirtFeet[frame]];
    } else {
      rows = top.concat(body.legs[frame]);
    }
    var g = [];
    for (var y = 0; y < 16; y++) g.push((y >= 9 ? rows[y - 9] : E).split(""));
    // no collar trim from the back
    if (dir === "up") for (var y2 = 9; y2 < 12; y2++) g[y2] = g[y2].map(function (c) { return c === "a" ? "t" : c; });
    for (var hy = 0; hy < head.length; hy++) {
      var hr = head[hy];
      for (var x = 0; x < 16; x++) if (hr[x] && hr[x] !== ".") g[hy][x] = hr[x];
    }
    (L.acc || []).forEach(function (name) {
      var a = ACC[name][dir] || ACC[name][d];
      for (var ay = 0; ay < 16; ay++) for (var ax = 0; ax < 16; ax++) {
        var ch = a[ay][ax];
        if (ch && ch !== ".") g[ay][ax] = ch;
      }
    });
    return g;
  }

  function paint(g, cmap, flip) {
    var c = document.createElement("canvas"); c.width = 16; c.height = 16;
    var x2 = c.getContext("2d");
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
      var ch = g[y][flip ? 15 - x : x];
      if (ch === "." || !cmap[ch]) continue;
      x2.fillStyle = cmap[ch]; x2.fillRect(x, y, 1, 1);
    }
    return c;
  }

  var cache = {};
  function character(id) {
    if (cache[id]) return cache[id];
    var L = LOOKS[id] || LOOKS[id.replace(/\d+$/, "")] || LOOKS.player;
    var cmap = colorMap(L), out = { down: [], up: [], left: [], right: [] };
    for (var f = 0; f < 3; f++) {
      out.down.push(paint(compose(L, "down", f), cmap));
      out.up.push(paint(compose(L, "up", f), cmap));
      var lg = compose(L, "left", f);
      out.left.push(paint(lg, cmap));
      out.right.push(paint(lg, cmap, true));
    }
    out.face = out.down[0];
    cache[id] = out;
    return out;
  }

  // --- Tiles ---
  // each material has a color ramp: shadows lean blue, highlights lean yellow. Light comes from the top-left.
  var RAMPS = {
    grass: ["#132a2c", "#1c4235", "#2a5f3f", "#3e8047", "#67a853", "#a6d06a"],
    dirt:  ["#3f2627", "#633e2f", "#8a5c3b", "#b0814f", "#d2a86c", "#ecce95"],
    water: ["#0c1a36", "#132c54", "#1d4675", "#2b6797", "#5596bf", "#a2d0e4"],
    straw: ["#38211f", "#5b3b28", "#835c33", "#ab8346", "#cfa95f", "#ecd28a"],
    wood:  ["#24171b", "#3c2623", "#5a3a2c", "#7d5338", "#a06f45", "#c4925c"],
    stone: ["#242233", "#3d3c52", "#5d5e76", "#8889a0", "#b8bac9", "#e0e1e8"]
  };
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }
  function px(c, x, y, col, w, h) { c.fillStyle = col; c.fillRect(x, y, w || 1, h || 1); }
  // smooth noise so color patches flow across tile edges
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function vnoise(x, y, sc) {
    var fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    var a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y, v) { return v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5; }
  // fills a tile with two shades mixed by the noise
  function patch(c, ox, oy, ramp, lo, hi, sc, bias) {
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
      var wx = ox + x, wy = oy + y, n = vnoise(wx, wy, sc) * 0.75 + vnoise(wx, wy, sc / 3) * 0.25 + (bias || 0);
      px(c, x, y, dither(wx, wy, Math.max(0, Math.min(1, (n - 0.42) * 6))) ? ramp[hi] : ramp[lo]);
    }
  }

  function grass(c, r, ox, oy, dark) {
    var g = RAMPS.grass, o = dark ? -1 : 0;
    patch(c, ox, oy, g, 2 + o, 3 + o, 40, dark ? -0.1 : 0);
    // grass tufts
    var n = 5 + ((r() * 4) | 0);
    for (var i = 0; i < n; i++) {
      var x = 1 + ((r() * 13) | 0), y = 1 + ((r() * 12) | 0);
      px(c, x, y + 2, g[1 + o]); px(c, x + 1, y + 2, g[1 + o]);
      px(c, x, y + 1, g[3 + o]); px(c, x + 1, y, g[4 + o]); px(c, x - 1, y + 1, g[4 + o]); px(c, x + 2, y + 1, g[3 + o]);
    }
    if (!dark && r() < 0.18) {
      var fx = 2 + ((r() * 11) | 0), fy = 2 + ((r() * 11) | 0), col = r() < 0.5 ? "#f1ead2" : (r() < 0.5 ? "#e5779f" : "#f2c75a");
      px(c, fx, fy + 1, g[1]); px(c, fx, fy, col); px(c, fx + 1, fy + 1, col); px(c, fx - 1, fy + 1, col); px(c, fx, fy + 2, g[1]);
    }
  }

  var TILE_DRAW = {
    ".": function (c, r, ox, oy) { grass(c, r, ox, oy); },
    ",": function (c, r, ox, oy) { grass(c, r, ox, oy, true); },
    "=": function (c, r, ox, oy) {
      var d = RAMPS.dirt;
      patch(c, ox, oy, d, 3, 4, 28, -0.05);
      for (var i = 0; i < 4; i++) { var x = (r() * 15) | 0, y = (r() * 15) | 0; px(c, x, y, d[2]); px(c, x + 1, y, d[2]); }
      for (var j = 0; j < 3; j++) {
        var sx = 1 + ((r() * 13) | 0), sy = 1 + ((r() * 13) | 0);
        px(c, sx + 1, sy + 1, d[1], 2, 1); px(c, sx, sy, RAMPS.stone[3], 2, 1); px(c, sx, sy, RAMPS.stone[4]);
      }
    },
    "~": function (c, r, ox, oy) {
      var w = RAMPS.water, g = RAMPS.grass;
      for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
        var v = vnoise(ox + x, oy + y * 3, 18);
        px(c, x, y, dither(ox + x, oy + y, v) ? w[3] : w[2]);
      }
      for (var k = 0; k < 3; k++) px(c, (r() * 12) | 0, (r() * 16) | 0, w[4], 3 + ((r() * 3) | 0), 1);
      // rice seedlings in rows
      for (var yy = 4; yy < 16; yy += 4) for (var xx = 1 + ((yy / 4) % 2) * 2; xx < 16; xx += 3) {
        px(c, xx, yy + 1, w[1], 2, 1);
        px(c, xx, yy - 1, g[3]); px(c, xx + 1, yy - 2, g[4]); px(c, xx - 1 < 0 ? 0 : xx - 1, yy - 2, g[4]); px(c, xx, yy, g[2]); px(c, xx + 1, yy, g[3]);
      }
    },
    "^": function (c, r, ox, oy) { patch(c, ox, oy, RAMPS.grass, 0, 1, 20); },
    "r": function (c, r, ox, oy) {
      var s = RAMPS.straw;
      px(c, 0, 0, s[3], 16, 16);
      // thatch in rows
      for (var y = 0; y < 16; y += 4) {
        px(c, 0, y + 3, s[2], 16, 1);
        for (var x = 0; x < 16; x++) {
          var t = r();
          if (t < 0.45) px(c, x, y, s[4], 1, 2 + ((t * 4) | 0) % 2);
          else if (t < 0.6) px(c, x, y + 1, s[2], 1, 2);
          if (t > 0.92) px(c, x, y, s[5]);
        }
      }
    },
    "w": function (c, r) {
      var w = RAMPS.wood;
      px(c, 0, 0, w[3], 16, 16);
      for (var x = 0; x < 16; x += 4) { px(c, x, 0, w[1], 1, 16); px(c, x + 1, 0, w[4], 1, 16); }
      for (var i = 0; i < 4; i++) px(c, 2 + ((r() * 4) | 0) * 4, 2 + ((r() * 10) | 0), w[2], 1, 2);
      px(c, 0, 0, w[1], 16, 2); px(c, 0, 2, w[2], 16, 1);
      // stone footing
      for (var sx = 0; sx < 16; sx += 4) { px(c, sx, 13, RAMPS.stone[2], 4, 3); px(c, sx, 13, RAMPS.stone[3], 3, 1); px(c, sx + 3, 13, RAMPS.stone[1], 1, 3); }
    },
    "d": function (c, r) {
      TILE_DRAW.w(c, r);
      var w = RAMPS.wood;
      px(c, 3, 2, w[1], 10, 12); px(c, 4, 3, "#120d16", 8, 10); px(c, 4, 3, "#1e1622", 8, 2);
      px(c, 3, 2, w[4], 10, 1); px(c, 3, 2, w[4], 1, 12); px(c, 12, 2, w[1], 1, 12);
      px(c, 2, 13, RAMPS.stone[3], 12, 1); px(c, 2, 14, RAMPS.stone[2], 12, 2);
    },
    "n": function (c, r) {
      TILE_DRAW.w(c, r);
      px(c, 3, 3, RAMPS.wood[1], 10, 8); px(c, 4, 4, "#f6c75e", 8, 6); px(c, 4, 4, "#fde59a", 3, 2);
      px(c, 7, 4, RAMPS.wood[2], 2, 6); px(c, 4, 6, RAMPS.wood[2], 8, 1); px(c, 3, 11, RAMPS.wood[4], 10, 1);
    },
    "v": function (c, r, ox, oy) {
      var d = RAMPS.dirt, g = RAMPS.grass;
      px(c, 0, 0, d[1], 16, 16);
      for (var y = 0; y < 16; y += 5) {
        px(c, 0, y, d[2], 16, 3); px(c, 0, y, d[3], 16, 1); px(c, 0, y + 3, d[0], 16, 1);
        for (var x = 1; x < 16; x += 4) {
          px(c, x, y + 3, g[0], 3, 1);
          px(c, x, y + 1, g[2], 3, 2); px(c, x, y, g[3], 2, 1); px(c, x + 1, y - 1 < 0 ? 0 : y - 1, g[4]);
          if (r() < 0.12) px(c, x + 2, y + 1, "#e08a3a");
        }
      }
    },
    "x": function (c, r, ox, oy) {
      grass(c, r, ox, oy);
      var s = RAMPS.stone;
      px(c, 5, 13, RAMPS.grass[0], 10, 2);
      px(c, 3, 6, s[0], 11, 8); px(c, 4, 5, s[0], 8, 1);
      px(c, 4, 6, s[2], 9, 7); px(c, 4, 6, s[3], 6, 3); px(c, 5, 6, s[4], 3, 1); px(c, 9, 10, s[1], 4, 3); px(c, 4, 12, s[1], 9, 1);
    },
    "f": function (c, r, ox, oy) {
      grass(c, r, ox, oy);
      var w = RAMPS.wood;
      px(c, 0, 12, RAMPS.grass[1], 16, 1);
      px(c, 0, 7, w[3], 16, 2); px(c, 0, 7, w[4], 16, 1); px(c, 0, 11, w[2], 16, 1);
      [2, 12].forEach(function (x) { px(c, x + 2, 13, RAMPS.grass[1], 2, 1); px(c, x, 4, w[1], 3, 10); px(c, x, 4, w[4], 1, 9); px(c, x + 1, 4, w[3], 1, 9); px(c, x, 4, w[5], 2, 1); });
    }
  };
  // runway, roofs, river, sand
  TILE_DRAW.a = function (c, r, ox, oy) {
    patch(c, ox, oy, RAMPS.stone, 1, 2, 30, 0.1);
    for (var i = 0; i < 3; i++) px(c, (r() * 14) | 0, (r() * 15) | 0, RAMPS.stone[0], 2 + ((r() * 3) | 0), 1);
    if (r() < 0.3) px(c, 4 + ((r() * 6) | 0), 5 + ((r() * 6) | 0), "#1b1a24", 3, 2);
  };
  TILE_DRAW.P = TILE_DRAW.a;
  TILE_DRAW.l = function (c, r, ox, oy) {
    TILE_DRAW.a(c, r, ox, oy);
    if ((ox / 16) % 2 === 0) { px(c, 2, 7, RAMPS.stone[4], 12, 2); px(c, 2, 9, RAMPS.stone[2], 12, 1); }
  };
  TILE_DRAW.t = function (c, r) {
    px(c, 0, 0, RAMPS.stone[3], 16, 16);
    for (var x = 0; x < 16; x += 3) { px(c, x, 0, RAMPS.stone[4], 1, 16); px(c, x + 2, 0, RAMPS.stone[2], 1, 16); }
    for (var i = 0; i < 3; i++) px(c, (r() * 14) | 0, (r() * 14) | 0, RAMPS.dirt[2], 2, 2);
  };
  TILE_DRAW.R = function (c, r, ox, oy) {
    var w = ["#0d1a2a", "#14283a", "#1d3a4c", "#2c5262", "#4f7c86", "#9cc2c4"];
    for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
      var v = vnoise(ox + x * 0.5, oy + y * 3, 22);
      px(c, x, y, dither(ox + x, oy + y, v) ? w[3] : w[2]);
    }
    for (var k = 0; k < 4; k++) px(c, (r() * 10) | 0, (r() * 16) | 0, w[4], 4 + ((r() * 4) | 0), 1);
  };
  TILE_DRAW["#"] = function (c, r, ox, oy) {
    patch(c, ox, oy, RAMPS.dirt, 4, 5, 26, -0.05);
    for (var i = 0; i < 4; i++) { var x = (r() * 15) | 0, y = (r() * 15) | 0; px(c, x, y, RAMPS.dirt[3]); px(c, x + 1, y + 1, RAMPS.dirt[2]); }
  };
  TILE_DRAW.e = function (c, r, ox, oy) {
    TILE_DRAW["#"](c, r, ox, oy);
    for (var i = 0; i < 7; i++) {
      var x = 1 + ((r() * 14) | 0), h = 6 + ((r() * 8) | 0);
      px(c, x, 16 - h, RAMPS.grass[3], 1, h); px(c, x, 16 - h, RAMPS.grass[5], 1, 1);
      if (r() < 0.4) px(c, x - 1, 16 - h + 2, RAMPS.straw[4], 1, 2);
    }
  };
  TILE_DRAW.B = function (c, r) {
    var w = RAMPS.wood;
    px(c, 0, 0, w[2], 16, 16);
    for (var x = 0; x < 16; x += 4) { px(c, x, 0, w[4], 3, 16); px(c, x, 0, w[5], 1, 16); px(c, x + 3, 0, w[1], 1, 16); }
    px(c, 0, 0, w[1], 16, 2); px(c, 0, 14, w[1], 16, 2);
  };

  ["T", "b", "F"].forEach(function (k) { TILE_DRAW[k] = function (c, r, ox, oy) { grass(c, r, ox, oy); }; });

  function tile(key, x, y) {
    var c = document.createElement("canvas"); c.width = 16; c.height = 16;
    var g = c.getContext("2d");
    (TILE_DRAW[key] || TILE_DRAW["."])(g, rng((x * 73856093) ^ (y * 19349663) ^ key.charCodeAt(0) * 83492791), x * 16, y * 16);
    return c;
  }

  // --- Tall objects ---
  // tree made of overlapping leaf clumps
  function tree(variant) {
    var c = document.createElement("canvas"); c.width = 36; c.height = 44;
    var g = c.getContext("2d", { willReadFrequently: true }), r = rng(77 + variant * 131);
    var G = variant === 1 ? ["#10262a", "#173c3a", "#225a48", "#2f7a52", "#55a05e", "#94c978"] : RAMPS.grass;
    var w = RAMPS.wood;
    // trunk + roots
    px(g, 15, 26, w[1], 7, 15); px(g, 16, 26, w[3], 4, 15); px(g, 16, 26, w[4], 1, 15); px(g, 20, 27, w[2], 1, 14);
    px(g, 13, 39, w[1], 3, 2); px(g, 21, 39, w[1], 3, 2); px(g, 14, 39, w[3], 1, 1);
    var clumps = [[18, 24, 9], [9, 20, 8], [27, 20, 8], [13, 12, 9], [24, 12, 9], [18, 7, 8]];
    function disc(cx, cy, rad, col) { g.fillStyle = col; for (var y = -rad; y <= rad; y++) { var hw = Math.floor(Math.sqrt(rad * rad - y * y) + 0.3); g.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); } }
    clumps.forEach(function (k) { disc(k[0], k[1], k[2] + 1, G[0]); });
    clumps.forEach(function (k) { disc(k[0], k[1], k[2], G[1]); });
    clumps.forEach(function (k) { disc(k[0] - 1, k[1] - 1, k[2] - 2, G[2]); });
    clumps.forEach(function (k) { disc(k[0] - 2, k[1] - 2, k[2] - 4, G[3]); });
    clumps.forEach(function (k) { disc(k[0] - 3, k[1] - 3, Math.max(1, k[2] - 7), G[4]); });
    // leaf texture
    for (var i = 0; i < 70; i++) {
      var x = 2 + ((r() * 32) | 0), y = 1 + ((r() * 30) | 0), d = g.getImageData(x, y, 1, 1).data;
      if (!d[3]) continue;
      px(g, x, y, r() < 0.5 ? G[4] : G[2]); if (r() < 0.3) px(g, x + 1, y + 1, G[1]);
    }
    for (var j = 0; j < 6; j++) px(g, 6 + ((r() * 14) | 0), 3 + ((r() * 10) | 0), G[5]);
    return c;
  }
  function bamboo() {
    var c = document.createElement("canvas"); c.width = 18; c.height = 38;
    var g = c.getContext("2d"), G = ["#17302a", "#245236", "#3a7a3e", "#69a64a", "#a7cf63", "#d8e88f"];
    [[3, 6, 0], [8, 0, 1], [13, 4, 0], [6, 10, 1]].forEach(function (s) {
      var x = s[0], top = s[1];
      px(g, x, top, G[1], 3, 38 - top); px(g, x, top, G[3], 1, 38 - top); px(g, x + 1, top, G[2], 1, 38 - top);
      for (var y = top + 5; y < 36; y += 6) { px(g, x - 1, y, G[0], 5, 1); px(g, x, y - 1, G[4], 1, 1); }
      // leaves angle out from the joints
      for (var y2 = top + 2; y2 < top + 16; y2 += 6) {
        px(g, x + 3, y2, G[3], 3, 1); px(g, x + 5, y2 - 1, G[4], 2, 1);
        px(g, x - 3, y2 + 3, G[3], 3, 1); px(g, x - 4, y2 + 2, G[4], 2, 1);
      }
    });
    return c;
  }
  function firepit(t) {
    var c = document.createElement("canvas"); c.width = 16; c.height = 24;
    var g = c.getContext("2d"), s = RAMPS.stone;
    [[2, 18], [5, 20], [9, 20], [12, 18], [4, 16], [11, 16]].forEach(function (p) { px(g, p[0], p[1] + 1, s[0], 3, 1); px(g, p[0], p[1], s[2], 3, 2); px(g, p[0], p[1], s[4], 2, 1); });
    px(g, 4, 18, RAMPS.wood[1], 8, 2); px(g, 5, 18, RAMPS.wood[4], 2, 1); px(g, 9, 19, RAMPS.wood[3], 2, 1);
    var flick = t % 3;
    px(g, 5, 13 - flick, "#b52a2a", 6, 5 + flick);
    px(g, 6, 10 - flick, "#e2553e", 4, 7);
    px(g, 7, 8 + (flick === 1 ? 1 : 0), "#f0c24a", 2, 7);
    px(g, 7, 13, "#fbeaa6", 2, 3);
    if (flick === 2) px(g, 9, 9, "#e2553e", 1, 2); else px(g, 5, 10, "#e2553e", 1, 2);
    return c;
  }
  // big transport plane seen from above, nose to the right
  function plane() {
    var c = document.createElement("canvas"); c.width = 112; c.height = 72;
    var g = c.getContext("2d"), S = RAMPS.stone, o = "#15101e";
    g.fillStyle = "rgba(10,14,24,0.35)"; g.fillRect(10, 40, 98, 16); g.fillRect(56, 12, 18, 58);
    // wings
    px(g, 52, 2, o, 18, 64); px(g, 53, 3, S[3], 16, 62); px(g, 53, 3, S[4], 16, 2); px(g, 66, 3, S[2], 3, 62);
    [12, 22, 44, 54].forEach(function (y) { px(g, 48, y, o, 8, 8); px(g, 49, y + 1, S[1], 6, 6); px(g, 46, y + 2, S[0], 2, 4); px(g, 44, y - 1, S[4], 1, 10); });
    // tail
    px(g, 6, 20, o, 12, 28); px(g, 7, 21, S[3], 10, 26); px(g, 7, 21, S[4], 10, 1);
    // body
    px(g, 4, 28, o, 100, 14); px(g, 5, 29, S[3], 98, 12); px(g, 5, 29, S[4], 98, 3); px(g, 5, 38, S[2], 98, 3);
    px(g, 100, 30, o, 8, 10); px(g, 101, 31, S[3], 6, 8);
    px(g, 96, 30, "#2b4a6e", 6, 3); px(g, 97, 30, "#7fb2d4", 2, 1);
    for (var x = 22; x < 92; x += 8) px(g, x, 32, "#1d2a3e", 2, 2);
    px(g, 30, 39, "#1b1a24", 10, 2);
    return c;
  }
  function boat() {
    var c = document.createElement("canvas"); c.width = 52; c.height = 16;
    var g = c.getContext("2d"), w = RAMPS.wood, o = "#15101e";
    g.fillStyle = "rgba(5,10,20,0.4)"; g.fillRect(6, 11, 42, 3);
    px(g, 4, 4, o, 44, 8); px(g, 2, 6, o, 2, 4); px(g, 48, 6, o, 2, 4);
    px(g, 5, 5, w[3], 42, 6); px(g, 5, 5, w[4], 42, 1); px(g, 5, 10, w[1], 42, 1);
    px(g, 8, 6, w[1], 36, 4); [14, 26, 38].forEach(function (x) { px(g, x, 5, w[3], 2, 6); });
    return c;
  }
  var OBJ = { trees: [tree(0), tree(1)], bamboo: bamboo(), fire: [firepit(0), firepit(1), firepit(2)], plane: plane(), boat: boat() };

  return { character: character, tile: tile, OBJ: OBJ, RAMPS: RAMPS, LOOKS: LOOKS };
})();
