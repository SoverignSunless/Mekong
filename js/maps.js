/*
  MAPS: each map is a grid of tiles. One character = one 16x16 tile.

    .  grass            ,  dark grass       =  dirt path
    ~  rice paddy       ^  forest (wall)    v  vegetable garden
    r  thatch roof      w  wooden wall      d  door        n  lit window
    x  rock             f  fence
    T  tree             b  bamboo           F  cooking fire

  Coordinates in story.js are "column,row", counted from 0 at the top-left.
  "spots" name places the player can look at by pressing A next to them.
*/
var TILE_INFO = {
  solid: "^rwdnxfTbFv~",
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
  }
};
