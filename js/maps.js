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
    s  snow             p  sidewalk         q  street      k  brick wall   K  brick window
    m  snowy roof       o  door             C  under a car Y  winter tree  U  mailbox
    E  stone wall       H  stone window     G  cobblestones
    W  fort wall        V  top of the wall  L  bluff
    D  camp dirt        M  bamboo wall      A  water tank  J  story cloth
    y  classroom floor  i  classroom wall   j  chalkboard  u  window       I  clock
    c  desk             h  chair            g  teacher's desk  z  bookshelf  X  wall edge

  Coordinates in story.js are "column,row", counted from 0 at the top-left.
  "spots" name places the player can look at by pressing A next to them.
*/
var TILE_INFO = {
  solid: "^rwdnxfTbFv~tRPkKmoCYUEHWVLMAJijuIcgzX",
  objects: { T: "tree", b: "bamboo", F: "fire", Y: "bareTree", U: "mailbox" }
};

var MAPS = {
  village: {
    name: "Hmong village",
    light: "dusk",
    weather: "embers",
    ambience: "night",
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
    ambience: "wind",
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
    ambience: "rain",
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
    ambience: "river",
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
  },
  camp: {
    name: "Ban Vinai refugee camp",
    light: "day",
    weather: "dust",
    ambience: "camp",
    props: [{ kind: "tank", x: 14, y: 7 }, { kind: "storycloth", x: 7, y: 5 }, { kind: "schoolsign", x: 5, y: 13 }],
    tiles: [
      "fffffffffffffffDDfffffffffffffff",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
      "DttttttttDDtttDDDDDttttttttttttD",
      "DttttttttDDtttDDDDDttttttttttttD",
      "DMnMdMMnMDDMdMDDDDDMMnMMMdMMnMMD",
      "DDDDDDDJDDDDDDDDDDDDDDDDDDDDDDDD",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDT",
      "DDDDDDDDDDDDDDAADDDDDDDDDDDDDDDD",
      "DDDDDDDDDDDDDDAADDDDDDDDDDDDDD,D",
      "T,DDDDDDDDDDDDDDDDDDDDDDDDDDDDD,",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
      "DttttttttttDDDDDDDDDtttttttttttD",
      "DttttttttttDDDDDDDDDtttttttttttD",
      "DMMnMMdMMnMDDTDDDDTDMMnMMdMMnMMD",
      "DDDDDDDDDDDDDDDDD,DDDDDDDDDDDDDD",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
      "DttttttttttttDDDDttttttttttttttD",
      "DttttttttttttDDDDttttttttttttttD",
      "DMMnMMMdMMnMMDDDDMMnMMMdMMMMnMMD",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"
    ]
  },
  stpaul: {
    name: "St. Paul apartments",
    light: "cold",
    weather: "snow",
    ambience: "wind",
    props: [{ kind: "car", x: 11, y: 10 }],
    lamps: [[2, 9], [10, 9], [18, 9], [26, 9], [6, 12], [22, 12]],
    tiles: [
      "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
      "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
      "kKkokKkKkokKkKkokKkKkokKkKkokK",
      "ppppppppppppppppUppppppppppppp",
      "ssspssssspssssspssssspssssspss",
      "ssspssYsspssssspssssspssYsspss",
      "ssspssssspssssspssssspssssspss",
      "sYspssssspssYsspsssYspssssspss",
      "ssspssssspssssspssssspssssspss",
      "pppppppppppppppppppppppppppppp",
      "qqqqqqqqqqqCCqqqqqqqqqqqqqqqqq",
      "qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq",
      "pppppppppppppppppppppppppppppp",
      "ssssssssssYssssssssssssYssssss",
      "ssssYssssssssssssYssssssssssYs",
      "ssssssssssssssssssssssssssssss"
    ]
  },
  france: {
    name: "A street in Paris",
    light: "day",
    weather: "none",
    ambience: "city",
    props: [{ kind: "carDry", x: 11, y: 10 }],
    lamps: [[2, 9], [10, 9], [18, 9], [26, 9]],
    tiles: [
      "tttttttttttttttttttttttttttttt",
      "tttttttttttttttttttttttttttttt",
      "EHEoEHEHEoEHEHEoEHEHEoEHEHEoEH",
      "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
      "...G.....G.....G.....G.....G..",
      "...G..T..G.....G.....G..T..G..",
      "...G.....G.....G.....G.....G..",
      ".T.G.....G..T..G...T.G.....G..",
      "...G.....G.....G.....G.....G..",
      "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
      "qqqqqqqqqqqCCqqqqqqqqqqqqqqqqq",
      "qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq",
      "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
      "..........T............T......",
      "....T............T..........T.",
      ".............................."
    ]
  },
  fort: {
    name: "Fort Snelling",
    light: "day",
    weather: "none",
    ambience: "birds",
    props: [{ kind: "tower", x: 11, y: 0 }],
    tiles: [
      "VVVVVVVVVVVWWW........L,,RRRR,,,",
      "WWWWWWWWWWWWWW........L,,RRRR,,,",
      "WWWWWWWWWWWWWW..T.....L,,RRRR,,,",
      "..========..........T.LT,RRRR,,,",
      "......=...............L,,RRRR,,,",
      "......=...............L,,RRRR,T,",
      "......=============...L,,RRRR,,,",
      "..................=...L,,RRRR,,,",
      "..T...............=...L,,RRRR,,,",
      "..................=...L,TRRRR,,,",
      "..................=...L,,RRRR,,,",
      "...T...........T..=...L,,RRRRT,,",
      "..................=...L,,RRRR,,,",
      "LLLLLLLLLLLLLLLLLLLLLLL,,RRRR,,,",
      "LLLLLLLLLLLLLLLLLLLLLLL,,RRRR,,,",
      ",,,T,,,,,,T,,,,,,T,,,,,,,RRRR,,,",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR",
      ",,,,,,,,,,,,,T,,,,,,,T,,,RRRR,,,",
      ",,,,,,,,,,,,,,,,,,,,,,,,,RRRR,,,"
    ]
  },
  classroom: {
    name: "High school classroom",
    light: "day",
    weather: "none",
    ambience: "room",
    tiles: [
      "XIiijjjjjjiiuuiiiX",
      "XyyyygggyyyyyyyyzX",
      "XyyyyyyyyyyyyyyyzX",
      "XyycyycyycyycyyyyX",
      "XyyhyyhyyhyyhyyyyX",
      "XyycyycyycyycyyyyX",
      "XyyhyyhyyhyyhyyyyX",
      "XyycyycyycyycyyyyX",
      "XyyhyyhyyhyyhyyyyX",
      "XyyyyyyyyyyyyyyyyX",
      "XyyyyyyyyyyyyyyyyX",
      "XXXXXXXXXXXXXXoXXX"
    ]
  }
};
