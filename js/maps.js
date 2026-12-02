/*
  MAPS: each map is a grid of tiles. One character = one 16x16 tile.

    .  grass            ,  dark grass       =  dirt path
    ~  rice paddy       ^  forest (wall)    v  vegetable garden
    r  thatch roof      w  wooden wall      d  door        n  lit window
    x  rock             f  fence
    T  tree             b  bamboo           F  cooking fire
    a  runway           l  runway center    P  under the plane
    t  tin roof         R  river            B  bridge
    #  sand             e  reeds

  Coordinates in story.js are "column,row", counted from 0 at the top-left.
  "spots" name places the player can look at by pressing A next to them.
*/
var TILE_INFO = {
  solid: "^rwdnxfTbFv~tRP",
  objects: { T: "tree", b: "bamboo", F: "fire" }
};

var MAPS = {
  village: {
    name: "Hmong village",
    light: "dusk",
    weather: "embers",
    tiles: [
      "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
      "^^^^^T^^^^^^^^^^^^^^^^^^T^^^^^",
      "^^...........b.......T.....^^^",
      "^..rrrr...........rrrrr.....^^",
      "^..rrrr.....T.....rrrrr..b..^^",
      "^..wnwd...........wwdnw.....^^",
      "^.....=.............=.......^^",
      "^T....========..=====....T..^^",
      "^...........====............^^",
      "^...vvv......=..x..........b^^",
      "^...vvv.....=F=.............^^",
      "^...........===.......rrrr..^^",
      "^.T..........=........rrrr..^^",
      "^............=........wdnw..^^",
      "^~~~~~~~~....=........=.....^^",
      "^~~~~~~~~...=====.=====.....^^",
      "^~~~~~~~~...=...........T...^^",
      "^~~~~~~~~...=......b........^^",
      "^^^^^^^^^^^^=^^^^^^^^^^^^^^^^^",
      "^^^^^^^^^^^^=^^^^^^^^^^^^^^^^^"
    ],
    spots: {
      fire:   [[13, 10]],
      garden: [[4, 9], [5, 9], [6, 9], [4, 10], [5, 10], [6, 10]],
      rice:   [[1, 14], [2, 14], [3, 14], [4, 14], [5, 14], [6, 14], [7, 14], [8, 14], [9, 14], [9, 15], [9, 16], [9, 17]],
      home:   [[6, 5], [4, 5]],
      bamboo: [[13, 2], [19, 17], [25, 4], [27, 9]]
    }
  },
  airfield: {
    name: "Long Tieng airfield",
    light: "day",
    weather: "none",
    props: [{ kind: "plane", x: 12, y: 8 }],
    tiles: [
      "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
      "^^^T^^^^^^^^^^^^^^^^^^^^^^T^^^^^",
      "^^..x.......tttt........x....^^^",
      "^...........tttt.............^^^",
      "^...........wwdw...............^",
      "^.......................T....^^^",
      "^...............................",
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaPPPPPPaaaaaaaaaaaaaa",
      "llllllllllllPPPPPPllllllllllllll",
      "aaaaaaaaaaaaPPPPPPaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "^...............................",
      "^..x.....,,,.........x......T..^",
      "^.......,,,,,..................^",
      "^^...T..........=..............^",
      "^^^^^^^^^^^^^^^^=^^^^^^^^^^^^^^^",
      "^^^^^^^^^^^^^^^^=^^^^^^^^^^^^^^^"
    ]
  },
  jungle: {
    name: "Jungle trail",
    light: "night",
    weather: "rain",
    tiles: [
      "^^^^^^^^R^^^^^^^^^^^^^^^^^^^^^",
      "^^^^^^,,R,,^^^^^^^^^^^^^^^^^^^",
      "^^^,,,,,R,,,,^^^^^^^rrr^^^^^^^",
      "========B=======,,,,rrr,,,^^^^",
      "^^,,,,,,R,,,,,,=,,,,wdw,,,^^^^",
      "^^^,,,,,R,,b,,,=,,,,,=,,,,,^^^",
      "^^^^^,,,R,,,,,,=======,,T,,^^^",
      "^^^^^^,,R,,^^^,,,,=,,,,,,,,^^^",
      "^^^^^^^,R,^^^^^,,,=,,,,,,^^^^^",
      "^^^^^^^^R^^^^^^,,,=,,,^^^^^^^^",
      "^^^^^^^^R^^^^,,,,,=,,,,^^^^^^^",
      "^^^^^^^^R^^^,,,T,,=,,,,,,^^^^^",
      "^^^^^^^^R^^,,,,,,,=,,,,,,,,^^^",
      "^^^^^^^^R^^,,b,,,,===,,,,,,,^^",
      "^^^^^^^^R^^^,,,,,,,,=,,,,,x,^^",
      "^^^^^^^^R^^^^,,,,,,,=====,,,^^",
      "^^^^^^^^R^^^^^,,,,,,,,,,=,,,^^",
      "^^^^^^^^R^^^^^^^^^^^^^^^=^^^^^",
      "^^^^^^^^R^^^^^^^^^^^^^^^=^^^^^",
      "^^^^^^^^R^^^^^^^^^^^^^^^=^^^^^"
    ]
  },
  river: {
    name: "Mekong riverbank",
    light: "night",
    weather: "none",
    props: [{ kind: "boat", x: 15, y: 12 }],
    lamps: [[2, 3], [9, 3], [17, 3], [24, 3], [28, 3]],
    tiles: [
      "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
      "^^^rrr^^^^^^^^T^^^rrr^^^^^^^^^",
      "^^^wnw..........,,wnw.....^^^^",
      "..........,,,,,...............",
      "##############################",
      "##############################",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "##############################",
      "eeee##########eeeeeeeeee######",
      ",,,,ee,,,,,,,,,,,,,,ee,,,,,,,,",
      "^^,,,,,,,,,,b,,,,,,,,,,,,,,^^^",
      "^^^^^^,,,,,,,,,,,,^^^^^,,,^^^^",
      "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
    ]
  }
};
