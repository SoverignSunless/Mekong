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
    worker:    { style: "short", hair: PAL.earth1, hairHi: PAL.earth2, skin: PAL.skin4, top: "#7fb2d4", topS: "#4f86ad", accent: PAL.cream, bottom: PAL.tan, feet: PAL.grey0 },
    teacher:   { style: "short", hair: PAL.earth2, hairHi: PAL.earth3, skin: PAL.skin5, top: PAL.tan, topS: PAL.earth2, accent: PAL.red0, bottom: PAL.grey0, feet: PAL.ink, acc: ["tie"] },
    dakota:    { style: "braids", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: PAL.teal, topS: "#1f6662", accent: PAL.gold, bottom: PAL.indigo1, feet: PAL.earth1, skirt: true },
    cousin:    { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.denim, topS: "#2a4470", accent: PAL.cream, bottom: PAL.ink2, feet: PAL.grey0 },
    villager:  { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: "#2a2433", topS: PAL.ink, accent: PAL.green3, bottom: PAL.ink2, feet: PAL.earth1 },
    villagerB: { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.indigo1, topS: PAL.indigo0, accent: PAL.red2, bottom: PAL.ink2, feet: PAL.earth1, skirt: true },
    villagerC: { style: "wrap", hair: PAL.grey2, hairHi: PAL.grey3, skin: PAL.skin2, top: PAL.ink2, topS: PAL.ink, accent: PAL.pink, bottom: PAL.indigo0, feet: PAL.earth1, skirt: true, wrap: PAL.indigo0, wrapHi: PAL.red1 },
    villagerD: { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.cream2, topS: PAL.tan, accent: PAL.indigo2, bottom: PAL.indigo1, feet: PAL.earth1 },
    police:    { style: "cap", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.tan, topS: PAL.earth2, accent: PAL.red1, bottom: PAL.earth1, feet: PAL.ink, wrap: PAL.tan, wrapHi: PAL.earth1 },
    playerAdult: { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.red0, topS: "#4e1016", accent: PAL.gold, bottom: PAL.grey0, feet: PAL.ink },
    fatherUS:  { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: "#5a4636", topS: "#3f3126", accent: PAL.cream2, bottom: PAL.grey0, feet: PAL.ink },
    motherUS:  { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: "#2b6e5e", topS: "#1d4d42", accent: PAL.pink, bottom: PAL.ink2, feet: PAL.ink, skirt: true },
    touUS:     { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin2, top: "#3c4f6e", topS: "#283650", accent: PAL.cream2, bottom: PAL.ink2, feet: PAL.ink },
    fatherOld: { style: "short", hair: PAL.grey2, hairHi: PAL.grey3, skin: PAL.skin2, top: "#5a4636", topS: "#3f3126", accent: PAL.cream2, bottom: PAL.grey0, feet: PAL.ink },
    motherOld: { style: "bun", hair: PAL.grey2, hairHi: PAL.grey3, skin: PAL.skin3, top: "#2b6e5e", topS: "#1d4d42", accent: PAL.pink, bottom: PAL.ink2, feet: PAL.ink, skirt: true },
    mai:       { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.pink, topS: "#a8456f", accent: PAL.cream, bottom: PAL.indigo1, feet: PAL.ink, small: true },
    kid:       { style: "short", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.gold, topS: "#b48c2c", accent: PAL.red1, bottom: PAL.denim, feet: PAL.ink, small: true },
    kidB:      { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.teal, topS: "#1f6662", accent: PAL.cream, bottom: PAL.denim, feet: PAL.ink, small: true },
    studentA:  { style: "short", hair: PAL.earth1, hairHi: PAL.earth2, skin: PAL.skin5, top: PAL.teal, topS: "#1f6662", accent: PAL.cream, bottom: PAL.denim, feet: PAL.grey0 },
    studentB:  { style: "bun", hair: "#1c1726", hairHi: "#3a3350", skin: PAL.skin3, top: PAL.pink, topS: "#a8456f", accent: PAL.cream, bottom: PAL.denim, feet: PAL.grey0 },
    studentC:  { style: "curly", hair: "#16121c", hairHi: "#2e2838", skin: PAL.skin1, top: PAL.gold, topS: "#b48c2c", accent: PAL.red1, bottom: PAL.denim, feet: PAL.cream },
    studentD:  { style: "short", hair: "#c9a24f", hairHi: "#e3c57a", skin: PAL.skin5, top: PAL.red1, topS: PAL.red0, accent: PAL.ink, bottom: PAL.ink2, feet: PAL.grey0 },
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
    var g = [], lift = 0;
    if (L.small) { rows = [rows[0], rows[1], rows[2], rows[5], rows[6]]; lift = 2; }
    for (var y = 0; y < 16; y++) g.push((y >= 9 + lift ? rows[y - 9 - lift] : E).split(""));
    // no collar trim from the back
    if (dir === "up") for (var y2 = 9 + lift; y2 < 12 + lift; y2++) g[y2] = g[y2].map(function (c) { return c === "a" ? "t" : c; });
    for (var hy = 0; hy < head.length && hy + lift < 16; hy++) {
      var hr = head[hy];
      for (var x = 0; x < 16; x++) if (hr[x] && hr[x] !== ".") g[hy + lift][x] = hr[x];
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
    stone: ["#242233", "#3d3c52", "#5d5e76", "#8889a0", "#b8bac9", "#e0e1e8"],
    snow:  ["#3a4766", "#5b6d93", "#8ea2c3", "#c2d0e5", "#e5edf7", "#ffffff"],
    brick: ["#2c1416", "#4c1e1c", "#703029", "#954332", "#b85f45", "#d68767"],
    concrete: ["#28293a", "#454756", "#696c7c", "#9194a3", "#bbbec9", "#e0e2ea"],
    limestone: ["#3b3631", "#5c544a", "#807563", "#a69981", "#c9bca1", "#e6dbc1"],
    laterite: ["#3a1d16", "#5c2e1f", "#82432a", "#a65d38", "#c67b50", "#e0a072"],
    floor: ["#3b3830", "#5b574c", "#827c69", "#aaa38e", "#cec7b0", "#ebe5d0"],
    paint: ["#28362f", "#405348", "#5e7566", "#829b89", "#a9c0ac", "#cfe0cd"]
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

  // --- winter city ---
  TILE_DRAW.s = function (c, r, ox, oy) {
    var S = RAMPS.snow;
    patch(c, ox, oy, S, 3, 4, 34, 0.15);
    for (var i = 0; i < 4; i++) px(c, (r() * 15) | 0, (r() * 15) | 0, S[2], 2, 1);
    for (var j = 0; j < 3; j++) px(c, (r() * 16) | 0, (r() * 16) | 0, S[5]);
  };
  TILE_DRAW.p = function (c, r, ox, oy) {
    var K = RAMPS.concrete;
    patch(c, ox, oy, K, 3, 4, 30, 0);
    px(c, 0, 0, K[2], 16, 1); px(c, 0, 0, K[2], 1, 16);
    if (r() < 0.3) { var cx = 3 + ((r() * 9) | 0); px(c, cx, 4, K[2]); px(c, cx + 1, 5, K[2]); px(c, cx + 1, 6, K[2]); }
    for (var i = 0; i < 5; i++) px(c, (r() * 16) | 0, (r() * 16) | 0, RAMPS.snow[4]);
  };
  TILE_DRAW.q = function (c, r, ox, oy) {
    patch(c, ox, oy, RAMPS.stone, 0, 1, 26, 0.1);
    var ty = (oy / 16) % 2 === 0 ? 4 : 10;
    for (var x = 0; x < 16; x++) { if (r() < 0.7) px(c, x, ty, RAMPS.snow[1]); if (r() < 0.5) px(c, x, ty + 1, RAMPS.snow[2]); }
    for (var i = 0; i < 4; i++) px(c, (r() * 16) | 0, (r() * 16) | 0, RAMPS.snow[3]);
  };
  TILE_DRAW.C = TILE_DRAW.q;
  TILE_DRAW.k = function (c, r) {
    var B = RAMPS.brick;
    px(c, 0, 0, B[1], 16, 16);
    for (var y = 0; y < 13; y += 4) for (var x = (y / 4) % 2 ? -4 : 0; x < 16; x += 8) {
      px(c, x + 1, y + 1, r() < 0.2 ? B[2] : B[3], 7, 3); px(c, x + 1, y + 1, B[4], 7, 1);
    }
    px(c, 0, 13, RAMPS.concrete[2], 16, 3); px(c, 0, 13, RAMPS.concrete[3], 16, 1);
  };
  TILE_DRAW.K = function (c, r) {
    TILE_DRAW.k(c, r);
    var K = RAMPS.concrete;
    px(c, 3, 2, K[5], 10, 10); px(c, 4, 3, "#f2c35c", 8, 8); px(c, 4, 3, "#fbe3a0", 3, 3);
    px(c, 4, 3, "#c46b4e", 2, 8); px(c, 10, 3, "#c46b4e", 2, 8); px(c, 8, 3, K[4], 1, 8); px(c, 4, 7, K[4], 8, 1);
    px(c, 2, 12, K[4], 12, 1);
  };
  TILE_DRAW.m = function (c, r, ox, oy) {
    patch(c, ox, oy, RAMPS.snow, 3, 4, 20, 0.2);
    for (var i = 0; i < 3; i++) px(c, (r() * 14) | 0, (r() * 14) | 0, RAMPS.snow[2], 2, 1);
  };
  TILE_DRAW.o = function (c) {
    var K = RAMPS.concrete;
    px(c, 0, 0, K[2], 16, 16);
    px(c, 3, 1, K[4], 10, 15); px(c, 4, 2, "#5a2c2a", 8, 14); px(c, 4, 2, "#7a3d33", 8, 1);
    px(c, 6, 4, "#9cc2d8", 4, 3); px(c, 10, 9, RAMPS.straw[4], 1, 2);
    px(c, 2, 15, K[5], 12, 1);
  };
  // --- Paris ---
  TILE_DRAW.E = function (c, r) {
    var L = RAMPS.limestone;
    px(c, 0, 0, L[3], 16, 16);
    for (var y = 0; y < 16; y += 5) { px(c, 0, y, L[2], 16, 1); for (var x = (y / 5) % 2 ? 4 : 0; x < 16; x += 8) px(c, x, y, L[2], 1, 5); }
    for (var i = 0; i < 6; i++) px(c, (r() * 16) | 0, (r() * 16) | 0, L[4]);
    px(c, 0, 14, L[1], 16, 2);
  };
  TILE_DRAW.H = function (c, r) {
    TILE_DRAW.E(c, r);
    px(c, 5, 2, "#2b3550", 6, 10); px(c, 6, 3, "#9cc2d8", 4, 8); px(c, 8, 3, RAMPS.limestone[4], 1, 8);
    px(c, 2, 2, "#3a5f8f", 3, 10); px(c, 11, 2, "#3a5f8f", 3, 10);
    for (var y = 3; y < 12; y += 2) { px(c, 2, y, "#2a4570", 3, 1); px(c, 11, y, "#2a4570", 3, 1); }
    px(c, 1, 12, RAMPS.limestone[4], 14, 1); px(c, 3, 13, "#b52a2a", 10, 1);
    px(c, 4, 12, "#5ea94c", 2, 1); px(c, 9, 12, "#e0609a", 2, 1);
  };
  TILE_DRAW.G = function (c) {
    var K = RAMPS.stone;
    px(c, 0, 0, K[1], 16, 16);
    for (var y = 0; y < 16; y += 4) for (var x = (y / 4) % 2 ? 2 : 0; x < 16; x += 4) { px(c, x, y, K[3], 3, 3); px(c, x, y, K[4], 2, 1); }
  };
  // --- Fort Snelling ---
  TILE_DRAW.W = function (c, r) {
    var L = RAMPS.limestone;
    px(c, 0, 0, L[1], 16, 16);
    for (var y = 0; y < 16; y += 4) for (var x = (y / 4) % 2 ? -4 : 0; x < 16; x += 8) {
      px(c, x + 1, y + 1, r() < 0.25 ? L[2] : L[3], 7, 3); px(c, x + 1, y + 1, L[4], 7, 1);
    }
  };
  TILE_DRAW.V = function (c) {
    var L = RAMPS.limestone;
    px(c, 0, 0, L[4], 16, 16);
    for (var x = 0; x < 16; x += 8) px(c, x, 0, L[3], 1, 10);
    px(c, 0, 10, L[2], 16, 6);
    for (var x2 = 1; x2 < 16; x2 += 6) { px(c, x2, 8, L[3], 4, 3); px(c, x2, 8, L[5], 4, 1); }
  };
  TILE_DRAW.L = function (c, r) {
    var L = RAMPS.limestone;
    px(c, 0, 0, L[2], 16, 16);
    for (var x = 0; x < 16; x += 3 + ((r() * 2) | 0)) {
      var top = (r() * 4) | 0, len = 6 + ((r() * 9) | 0);
      px(c, x, top, L[0], 1, len); px(c, x + 1, top, L[3], 1, len - 2);
    }
    for (var j = 0; j < 4; j++) px(c, (r() * 14) | 0, (r() * 14) | 0, L[4], 2, 1);
    for (var k = 0; k < 3; k++) px(c, (r() * 14) | 0, (r() * 16) | 0, L[1], 3, 1);
  };
  // --- Ban Vinai ---
  TILE_DRAW.D = function (c, r, ox, oy) {
    var L = RAMPS.laterite;
    patch(c, ox, oy, L, 3, 4, 30, 0);
    for (var i = 0; i < 6; i++) px(c, (r() * 15) | 0, (r() * 15) | 0, L[2]);
    for (var j = 0; j < 2; j++) { var sx = (r() * 14) | 0, sy = (r() * 14) | 0; px(c, sx + 1, sy + 1, L[1], 2, 1); px(c, sx, sy, RAMPS.stone[3], 2, 1); }
    if (r() < 0.15) { var fx = 1 + ((r() * 13) | 0), fy = 1 + ((r() * 13) | 0); px(c, fx, fy, RAMPS.grass[3]); px(c, fx + 1, fy - 1, RAMPS.grass[4]); }
  };
  TILE_DRAW.A = TILE_DRAW.D;
  TILE_DRAW.J = TILE_DRAW.D;
  TILE_DRAW.M = function (c) {
    var S = RAMPS.straw;
    px(c, 0, 0, S[3], 16, 16);
    for (var y = 0; y < 14; y += 2) for (var x = (y / 2) % 2 ? 0 : 2; x < 16; x += 4) { px(c, x, y, S[4], 2, 1); px(c, x + 2, y + 1, S[2], 2, 1); }
    px(c, 0, 14, S[1], 16, 2);
  };
  // --- classroom ---
  TILE_DRAW.y = function (c, r, ox, oy) {
    var F = RAMPS.floor;
    for (var y = 0; y < 16; y += 8) for (var x = 0; x < 16; x += 8) px(c, x, y, ((ox + x) / 8 + (oy + y) / 8) % 2 ? F[3] : F[4], 8, 8);
    for (var i = 0; i < 6; i++) px(c, (r() * 16) | 0, (r() * 16) | 0, F[2]);
  };
  TILE_DRAW.i = function (c) {
    var P = RAMPS.paint;
    px(c, 0, 0, P[3], 16, 16);
    for (var y = 0; y < 13; y += 4) { px(c, 0, y, P[2], 16, 1); for (var x = (y / 4) % 2 ? 4 : 0; x < 16; x += 8) px(c, x, y, P[2], 1, 4); }
    px(c, 0, 13, RAMPS.wood[2], 16, 3); px(c, 0, 13, RAMPS.wood[4], 16, 1);
  };
  TILE_DRAW.I = function (c, r) {
    TILE_DRAW.i(c, r);
    px(c, 4, 2, "#15101e", 8, 8); px(c, 5, 3, "#f3ecd9", 6, 6); px(c, 7, 4, "#15101e", 1, 3); px(c, 8, 6, "#15101e", 2, 1);
  };
  TILE_DRAW.j = function (c, r) {
    TILE_DRAW.i(c, r);
    px(c, 0, 2, RAMPS.wood[3], 16, 10); px(c, 0, 3, "#2f4a3c", 16, 8);
    for (var i = 0; i < 3; i++) px(c, (r() * 10) | 0, 4 + ((r() * 5) | 0), "#d9dfd5", 3 + ((r() * 4) | 0), 1);
    px(c, 0, 11, RAMPS.wood[4], 16, 1); px(c, (r() * 12) | 0, 11, "#f3ecd9", 2, 1);
  };
  TILE_DRAW.u = function (c, r) {
    TILE_DRAW.i(c, r);
    px(c, 1, 1, RAMPS.wood[3], 14, 11); px(c, 2, 2, "#9fd0ea", 12, 9); px(c, 2, 2, "#d8efff", 3, 2);
    px(c, 2, 8, "#c98a3a", 12, 3); px(c, 4, 7, "#e0a04a", 3, 2); px(c, 10, 6, "#b5562e", 3, 3);
    px(c, 7, 2, RAMPS.wood[3], 2, 9);
  };
  TILE_DRAW.c = function (c, r, ox, oy) {
    TILE_DRAW.y(c, r, ox, oy);
    var W = RAMPS.wood;
    px(c, 3, 13, RAMPS.floor[1], 12, 2);
    px(c, 1, 3, W[0], 14, 10); px(c, 2, 4, W[4], 12, 8); px(c, 2, 4, W[5], 12, 1); px(c, 2, 11, W[2], 12, 1);
    if (r() < 0.6) { px(c, 4, 6, "#f3ecd9", 4, 3); px(c, 5, 7, "#9a9cab", 2, 1); }
    if (r() < 0.5) px(c, 9, 6, r() < 0.5 ? "#34449a" : "#b52a2a", 3, 4);
  };
  TILE_DRAW.h = function (c, r, ox, oy) {
    TILE_DRAW.y(c, r, ox, oy);
    px(c, 3, 6, RAMPS.concrete[1], 10, 8); px(c, 4, 7, "#b4553d", 8, 6); px(c, 4, 7, "#cf7357", 8, 1); px(c, 3, 13, RAMPS.concrete[0], 10, 2);
  };
  TILE_DRAW.g = function (c, r, ox, oy) {
    TILE_DRAW.y(c, r, ox, oy);
    var W = RAMPS.wood;
    px(c, 0, 2, W[0], 16, 12); px(c, 0, 3, W[3], 16, 10); px(c, 0, 3, W[4], 16, 1); px(c, 0, 12, W[1], 16, 1);
    if ((ox / 16) % 3 === 0) { px(c, 4, 5, "#f3ecd9", 6, 5); px(c, 5, 6, "#9a9cab", 4, 1); px(c, 5, 8, "#9a9cab", 3, 1); }
    else if ((ox / 16) % 3 === 1) { px(c, 6, 6, "#b52a2a", 3, 3); px(c, 7, 5, "#5ea94c", 1, 1); }
    else { px(c, 3, 5, "#34449a", 8, 3); px(c, 4, 8, "#e0609a", 7, 2); }
  };
  TILE_DRAW.z = function (c, r) {
    var W = RAMPS.wood, cols = ["#b52a2a", "#34449a", "#5ea94c", "#f0c24a", "#e0609a", "#cfc2a4"];
    px(c, 0, 0, W[1], 16, 16); px(c, 1, 1, W[0], 14, 14);
    for (var y = 2; y < 15; y += 5) {
      for (var x = 2; x < 14; x += 2) { var h = 3 + ((r() * 2) | 0); px(c, x, y + 4 - h, cols[(r() * cols.length) | 0], 2, h); }
      px(c, 1, y + 4, W[3], 14, 1);
    }
  };
  TILE_DRAW.X = function (c) { px(c, 0, 0, "#1b1a26", 16, 16); px(c, 0, 0, "#2c2b3a", 16, 2); };

  ["T", "b", "F"].forEach(function (k) { TILE_DRAW[k] = function (c, r, ox, oy) { grass(c, r, ox, oy); }; });
  TILE_DRAW.Y = TILE_DRAW.s;
  TILE_DRAW.U = TILE_DRAW.p;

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
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function line(g, x0, y0, x1, y1, col) {
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
    for (;;) { px(g, x0, y0, col); if (x0 === x1 && y0 === y1) break; var e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  // winter tree: bare branches with snow resting on top
  function bareTree() {
    var c = canvas(32, 42), g = c.getContext("2d"), W = RAMPS.wood, S = RAMPS.snow;
    px(g, 14, 24, W[0], 5, 18); px(g, 15, 24, W[2], 2, 18); px(g, 12, 40, W[0], 3, 2); px(g, 18, 40, W[0], 3, 2);
    var limbs = [[16, 26, 5, 12], [16, 24, 27, 10], [16, 22, 15, 3], [9, 17, 4, 7], [9, 17, 12, 6], [24, 15, 29, 6], [24, 15, 21, 5], [15, 9, 11, 2], [15, 9, 19, 1], [6, 12, 2, 6]];
    limbs.forEach(function (l) { line(g, l[0], l[1], l[2], l[3], W[1]); line(g, l[0] + 1, l[1], l[2] + 1, l[3], W[0]); });
    [[4, 7], [12, 6], [27, 10], [29, 6], [21, 5], [11, 2], [19, 1], [2, 6], [15, 3], [5, 12]].forEach(function (p) { px(g, p[0] - 1, p[1] - 1, S[4], 3, 1); px(g, p[0], p[1] - 2, S[5]); });
    return c;
  }
  function mailbox() {
    var c = canvas(16, 22), g = c.getContext("2d"), o = "#15101e";
    px(g, 7, 10, o, 3, 12); px(g, 8, 10, RAMPS.wood[3], 1, 12);
    px(g, 3, 3, o, 11, 8); px(g, 4, 4, "#3a5f8f", 9, 6); px(g, 4, 4, "#5f86b8", 9, 1); px(g, 4, 3, RAMPS.snow[4], 9, 1);
    px(g, 13, 2, o, 2, 5); px(g, 13, 2, "#b52a2a", 1, 3);
    return c;
  }
  function car(snowy) {
    var c = canvas(36, 22), g = c.getContext("2d"), o = "#15101e", S = RAMPS.snow;
    g.fillStyle = "rgba(10,14,24,0.35)"; g.fillRect(4, 17, 31, 4);
    px(g, 6, 1, o, 6, 3); px(g, 24, 1, o, 6, 3); px(g, 6, 17, o, 6, 3); px(g, 24, 17, o, 6, 3);
    px(g, 2, 3, o, 32, 15); px(g, 3, 4, "#7a3b2e", 30, 13); px(g, 3, 4, "#9a5142", 30, 1); px(g, 3, 15, "#4e231b", 30, 2);
    px(g, 8, 5, "#24324a", 4, 11); px(g, 22, 5, "#24324a", 5, 11); px(g, 23, 6, "#5b7aa8", 1, 4);
    if (snowy) { px(g, 12, 5, S[4], 10, 11); px(g, 12, 5, S[5], 10, 1); px(g, 13, 14, S[3], 8, 2); px(g, 28, 6, S[3], 4, 4); px(g, 3, 7, S[3], 4, 3); }
    else { px(g, 12, 5, "#8a4536", 10, 11); px(g, 12, 5, "#a95a49", 10, 1); px(g, 13, 14, "#6a3027", 8, 1); }
    px(g, 1, 6, "#c9ccd6", 1, 9); px(g, 34, 6, "#c9ccd6", 1, 9); px(g, 33, 5, "#f8e08e", 1, 2); px(g, 33, 14, "#f8e08e", 1, 2);
    return c;
  }
  function tank() {
    var c = canvas(32, 42), g = c.getContext("2d"), o = "#15101e", K = RAMPS.concrete;
    g.fillStyle = "rgba(20,10,10,0.3)"; g.fillRect(8, 34, 24, 5);
    px(g, 3, 12, o, 26, 24);
    for (var x = 4; x < 28; x++) { var t = (x - 4) / 24; px(g, x, 13, t < 0.15 ? K[4] : t < 0.6 ? K[3] : t < 0.85 ? K[2] : K[1], 1, 22); }
    px(g, 4, 20, K[1], 24, 1); px(g, 4, 28, K[1], 24, 1);
    px(g, 3, 7, o, 26, 7); px(g, 4, 8, K[4], 24, 5); px(g, 7, 9, "#1d3a4c", 18, 3); px(g, 9, 9, "#4f7c86", 6, 1);
    px(g, 14, 32, o, 4, 3); px(g, 15, 35, "#5596bf", 1, 3);
    px(g, 8, 38, "#2b6797", 14, 2); px(g, 10, 38, "#5596bf", 6, 1);
    px(g, 24, 32, o, 6, 7); px(g, 25, 33, "#b52a2a", 4, 5); px(g, 25, 33, "#e2553e", 4, 1);
    return c;
  }
  // a story cloth on a bamboo frame: trim, a river, and tiny people walking toward it
  function storycloth() {
    var c = canvas(22, 26), g = c.getContext("2d"), o = "#15101e", W = RAMPS.wood;
    px(g, 1, 2, W[1], 2, 24); px(g, 19, 2, W[1], 2, 24); px(g, 1, 2, W[3], 20, 2);
    px(g, 3, 4, o, 16, 16); px(g, 4, 5, "#232c6b", 14, 14);
    for (var x = 4; x < 18; x += 2) { px(g, x, 5, "#b52a2a"); px(g, x + 1, 5, "#f3ecd9"); px(g, x, 18, "#f3ecd9"); px(g, x + 1, 18, "#b52a2a"); }
    px(g, 5, 7, "#3d8a4a", 12, 1);
    px(g, 13, 8, "#5ea94c", 2, 3); px(g, 15, 9, "#5ea94c", 2, 2);
    [[6, 11], [8, 10], [10, 11]].forEach(function (p) { px(g, p[0], p[1], "#f3ecd9", 1, 2); px(g, p[0], p[1] - 1, "#e2553e"); });
    px(g, 5, 14, "#3a7fb3", 12, 2); px(g, 7, 14, "#86c2e2", 3, 1);
    px(g, 12, 13, "#f3ecd9", 1, 1);
    return c;
  }
  // 3x5 letters for the school sign
  var MINI = { S: ["###", "#..", "###", "..#", "###"], C: ["###", "#..", "#..", "#..", "###"], H: ["#.#", "#.#", "###", "#.#", "#.#"], O: ["###", "#.#", "#.#", "#.#", "###"], L: ["#..", "#..", "#..", "#..", "###"] };
  function schoolsign() {
    var c = canvas(32, 11), g = c.getContext("2d"), o = "#15101e";
    px(g, 0, 0, o, 32, 11); px(g, 1, 1, "#34449a", 30, 9); px(g, 1, 1, "#5a6fd0", 30, 1);
    "SCHOOL".split("").forEach(function (ch, i) {
      MINI[ch].forEach(function (row, y) { for (var x = 0; x < 3; x++) if (row[x] === "#") px(g, 4 + i * 4 + x, 3 + y, "#f3ecd9"); });
    });
    return c;
  }
  // Fort Snelling's round tower
  function tower() {
    var c = canvas(48, 62), g = c.getContext("2d"), o = "#15101e", L = RAMPS.limestone;
    g.fillStyle = "rgba(14,22,40,0.35)"; g.fillRect(30, 50, 18, 12);
    px(g, 2, 14, o, 44, 46);
    for (var x = 3; x < 45; x++) { var t = (x - 3) / 41; px(g, x, 15, t < 0.15 ? L[4] : t < 0.55 ? L[3] : t < 0.85 ? L[2] : L[1], 1, 44); }
    for (var y = 19; y < 58; y += 5) { px(g, 3, y, L[1], 42, 1); for (var bx = 3 + ((y - 19) / 5 % 2) * 4; bx < 45; bx += 8) px(g, bx, y, L[1], 1, 5); }
    px(g, 0, 8, o, 48, 8); px(g, 1, 9, L[4], 46, 6); px(g, 6, 11, L[1], 36, 3);
    for (var mx = 1; mx < 46; mx += 7) { px(g, mx, 3, o, 5, 7); px(g, mx + 1, 4, L[4], 3, 5); px(g, mx + 1, 4, L[5], 3, 1); }
    px(g, 13, 26, o, 2, 8); px(g, 31, 26, o, 2, 8); px(g, 22, 40, o, 2, 8);
    px(g, 2, 58, L[0], 44, 2);
    return c;
  }
  var OBJ = { trees: [tree(0), tree(1)], bamboo: bamboo(), fire: [firepit(0), firepit(1), firepit(2)], bareTree: bareTree(), mailbox: mailbox() };
  // where each big prop sits relative to its tile, and how many tile rows it covers (for drawing order)
  var PROPS = {
    plane: { img: plane(), ox: -6, oy: -11, rows: 3 },
    boat: { img: boat(), ox: -2, oy: 2, rows: 1, bob: true },
    car: { img: car(true), ox: -2, oy: -3, rows: 1 },
    carDry: { img: car(false), ox: -2, oy: -3, rows: 1 },
    tank: { img: tank(), ox: 0, oy: -10, rows: 2 },
    storycloth: { img: storycloth(), ox: -3, oy: -10, rows: 1 },
    schoolsign: { img: schoolsign(), ox: 6, oy: -6, rows: 1 },
    tower: { img: tower(), ox: 0, oy: -14, rows: 3 }
  };

  return { character: character, tile: tile, OBJ: OBJ, PROPS: PROPS, RAMPS: RAMPS, LOOKS: LOOKS };
})();
