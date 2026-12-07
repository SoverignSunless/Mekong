/*
  Across the Mekong - the script

  Everything players read or hear is in this file. Change any line here and the
  game picks it up. Keep lines short (one or two sentences).

  Scenes
    chapter, when, where   shown on the chapter card
    topic                  "Refugee knowledges", "Settlers of color" or "Yellow Power"
    lines                  who says what, in order. who = a name from CAST.
                           if: "silver" = only if that flag is on, "!silver" = only if it's off
                           talk: "grandma" = only plays if the player talks to her (or looks
                           at a place: fire, garden, rice, home, bamboo)
                           flags: silver, rice, lostTou, english, cloth, listened, joined, spoke
    set                    flags that turn on when the scene starts
    note                   the "What really happened" panel
    choices                to = next scene, set = flags, needs = locked without a flag,
                           default = picked if the timer runs out
    next                   go straight to another scene instead of choices
    ending                 makes the scene an ending
    mood                   only used by classic.html

  Staging
    map                    village, airfield, jungle, river, camp, stpaul, france, fort, classroom
    time / weather         "day", "dusk", "night" / "embers", "rain", "snow", "none"
    cast                   where people start: player: [6, 6, "down"] = column 6, row 6, facing down
    steps                  the cutscene in plain English:
                             "fade in", "fade out", "wait 1"
                             "say 2", "say 3-5", "say all"   (line numbers start at 1)
                             "father walks to 13,12", "father walks up 3"
                             "father faces left", "father faces player"
                             "father appears at 12,19 facing up", "father leaves"
                             "camera pans to 12,15", "camera follows player"
                             "free walk until player reaches 14,10: Go sit by the fire."
                             "free walk until player talks to grandma: Find Grandma."
                             "shake", "weather rain", "light night"
                           no steps = fade in and play every line

  Audio
    Recordings go in audio/ as <scene>-<line number>.mp3 (like village-4.mp3).
    Set AUDIO.enabled to true once they're in. script.html lists every file.
*/

var AUDIO = { enabled: false, folder: "audio/", ext: ".mp3" };

var CREDITS = [
  { role: "Voice actor", name: "Caleb" },
  { role: "Voice actor", name: "Treasure" },
  { role: "Narrator", name: "Aminah" },
  { role: "Script", name: "Suagao" },
  { role: "Code", name: "Princeton" }
];

var CAST = {
  narrator: { name: "",    actor: "Aminah" },
  father:   { name: "Dad", actor: "Caleb" },
  mother:   { name: "Mom", actor: "Treasure" }
};

var CHAPTERS = {
  1: "The Mountains",
  2: "The Escape",
  3: "The River",
  4: "The Camp",
  5: "America"
};

var START = "village";

var SCENES = {

  /* ================= CHAPTER 1: THE MOUNTAINS ================= */

  village: {
    chapter: 1, map: "village", mood: "fire", when: "May 1975", where: "A Hmong village near Long Tieng, Laos", topic: "Refugee knowledges",
    lines: [
      { who: "narrator", text: "Laos, 1975. You're ten, and your family is Hmong. You live in a village up in the mountains." },
      { who: "narrator", text: "The U.S. secretly paid Hmong soldiers like your dad to fight in a war here. Now the Americans are gone, and the new communist government wants to punish anyone who helped them." },
      { who: "father", text: "The Americans are flying people out of Long Tieng. Maybe they'll take us, maybe not." },
      { who: "mother", text: "Grandma can't run. Whatever we do, we do it together." },
      { who: "father", text: "What do you think we should do?" },
      { who: "narrator", talk: "grandma", text: "Grandma pats the spot next to her by the fire." },
      { who: "mother", talk: "mother", text: "Shh, Mai's asleep. Don't wake her up." },
      { who: "narrator", talk: "tou", text: "Uncle Tou is quietly packing rice and a blanket, just in case." },
      { who: "narrator", talk: "fire", text: "There's rice cooking over the fire." },
      { who: "mother", talk: "garden", text: "That's my garden. Mustard greens and squash. Don't pick my peppers again." },
      { who: "narrator", talk: "rice", text: "The rice paddies your family has farmed for years." },
      { who: "narrator", talk: "home", text: "Your house. Your dad built it before you were born." },
      { who: "narrator", talk: "bamboo", text: "Bamboo. Uncle Tou makes baskets out of it." }
    ],
    time: "dusk", weather: "embers",
    cast: {
      player:  [6, 6, "down"],
      grandma: [12, 10, "right"],
      mother:  [7, 9, "left"],
      tou:     [23, 14, "up"]
    },
    steps: [
      "fade in",
      "say 1",
      "say 2",
      "free walk until player reaches 14,10: Go sit by the fire with Grandma.",
      "player faces left",
      "camera pans to 13,15",
      "father appears at 12,19 facing up",
      "father walks to 14,12",
      "camera follows player",
      "player faces down",
      "father faces up",
      "say 3",
      "say 4",
      "say 5"
    ],
    note: { title: "The Secret War", text: [
      "Laos was a French colony until 1953. From 1961 to 1975, the CIA secretly paid and trained a Hmong army in Laos, led by General Vang Pao, to fight communist forces. Most Americans didn't know.",
      "The U.S. dropped over two million tons of bombs on Laos. Per person, that makes it the most bombed country in history. Tens of thousands of Hmong people died."
    ] },
    choices: [
      { label: "Go to the airfield", to: "airfield", default: true },
      { label: "Stay and wait", to: "wait" }
    ]
  },

  airfield: {
    chapter: 1, map: "airfield", mood: "dust", when: "May 14, 1975", where: "Long Tieng airfield",
    lines: [
      { who: "narrator", text: "Thousands of people crowd the runway. Every time a plane lands, everyone rushes toward it." },
      { who: "mother", text: "Grandma fell! Somebody help her!" },
      { who: "father", text: "Hurry! The door's still open!" }
    ],
    time: "day", weather: "none",
    cast: {
      player: [15, 13, "up"],
      father: [16, 13, "up"],
      mother: [14, 13, "up"],
      grandma: [15, 14, "up"],
      tou: [17, 14, "up"],
      crowd1: [10, 12, "up", "villager"],
      crowd2: [11, 13, "up", "villagerB"],
      crowd3: [12, 12, "up", "villagerD"],
      crowd4: [19, 12, "up", "villagerC"],
      crowd5: [20, 13, "up", "villager"],
      crowd6: [21, 12, "up", "villagerB"],
      crowd7: [13, 14, "up", "villagerD"],
      crowd8: [18, 13, "up", "villager"]
    },
    steps: [
      "fade in",
      "camera pans to 15,10",
      "say 1",
      "crowd rushes to 15,11",
      "camera follows player",
      "mother faces down",
      "say 2",
      "father walks to 17,12",
      "father faces player",
      "say 3"
    ],
    note: { title: "The Long Tieng airlift", text: [
      "In May 1975, planes flew people from Long Tieng, the CIA's secret base, to Thailand. Somewhere between 1,000 and 3,000 people got out.",
      "Tens of thousands of people were left behind."
    ] },
    choices: [
      { label: "Run for the plane", to: "airfield_push", default: true },
      { label: "Help Grandma", to: "airfield_help" }
    ]
  },

  airfield_push: {
    chapter: 1, map: "airfield", mood: "dust", when: "May 14, 1975", where: "Long Tieng airfield",
    lines: [
      { who: "narrator", text: "You get close enough to feel the propeller wind. Then the door slams shut." },
      { who: "father", text: "No more planes are coming. They left the rest of us behind." }
    ],
    steps: [
      "player walks to 16,12",
      "player faces up",
      "say 1",
      "plane takes off",
      "father faces player",
      "say 2"
    ],
    note: { title: "Who got a seat", text: [
      "Most seats went to officers and their families. Regular families had to escape on foot."
    ] },
    next: "road"
  },

  airfield_help: {
    chapter: 1, map: "airfield", mood: "dust", when: "May 14, 1975", where: "Long Tieng airfield",
    lines: [
      { who: "narrator", text: "You help Grandma up. By the time she's standing, the plane is gone." },
      { who: "father", text: "No more planes are coming. They left the rest of us behind." }
    ],
    steps: [
      "player faces down",
      "say 1",
      "plane takes off",
      "father faces player",
      "say 2"
    ],
    note: { title: "Staying together", text: [
      "Families with elders and little kids moved slower. Over and over, they had to decide whether to stay together."
    ] },
    next: "road"
  },

  wait: {
    chapter: 1, map: "village", mood: "night", when: "Autumn 1975", where: "Your village",
    lines: [
      { who: "narrator", text: "A few months later, soldiers come to the village with a list. Anyone who helped the Americans has to go to “seminar.”" },
      { who: "mother", text: "They put your dad's name on the list." },
      { who: "father", text: "Men from the next village went to seminar. None of them came back." }
    ],
    time: "night", weather: "embers",
    cast: {
      player:  [14, 10, "left"],
      grandma: [12, 10, "right"],
      father:  [13, 11, "up"],
      mother:  [15, 11, "up"],
      tou:     [12, 11, "up"]
    },
    steps: [
      "fade in",
      "camera pans to 13,15",
      "soldier appears at 12,19 facing up",
      "soldier walks to 13,13",
      "soldier faces up",
      "say 1",
      "say 2",
      "soldier walks to 12,19",
      "soldier leaves",
      "camera follows player",
      "player faces down",
      "father faces right",
      "say 3"
    ],
    note: { title: "Seminar camps", text: [
      "After the communists took over in December 1975, tens of thousands of former soldiers, officials and teachers were sent to “re-education” camps.",
      "They were told it would be a few weeks. Many were held for years, and some never came home."
    ] },
    choices: [
      { label: "Leave tonight", to: "pack", default: true },
      { label: "Let Dad go to seminar", to: "end_seminar" }
    ]
  },

  /* ================= CHAPTER 2: THE ESCAPE ================= */

  road: {
    chapter: 2, map: "jungle", mood: "dust", when: "Late May 1975", where: "The road to Vientiane", topic: "Refugee knowledges",
    lines: [
      { who: "narrator", text: "Thousands of Hmong families walk toward Thailand. At a bridge called Hin Heup, soldiers block the road and start shooting." },
      { who: "father", text: "We can't use the roads anymore." }
    ],
    time: "dusk", weather: "none",
    cast: {
      player: [3, 3, "right"],
      father: [4, 3, "right"],
      mother: [2, 3, "right"],
      grandma: [1, 3, "right"],
      tou: [5, 3, "right"],
      crowd1: [6, 3, "right", "villager"],
      crowd2: [7, 3, "right", "villagerB"],
      soldier: [10, 3, "left"],
      soldier2: [11, 3, "left"]
    },
    steps: [
      "fade in",
      "camera pans to 7,5",
      "say 1",
      "shake",
      "crowd leaves",
      "shake",
      "player faces left",
      "father faces player",
      "say 2"
    ],
    note: { title: "Hin Heup, May 29, 1975", text: [
      "Soldiers fired on a large group of Hmong walking toward Vientiane at the Hin Heup bridge. Reports on how many died are different.",
      "After this, families had to escape in secret, through the jungle at night."
    ] },
    choices: [
      { label: "Go home and plan an escape", to: "pack", default: true },
      { label: "Run into the jungle now", to: "jungle" }
    ]
  },

  pack: {
    chapter: 2, map: "village", mood: "fire", when: "Night", where: "Your house",
    lines: [
      { who: "father", text: "We'll walk through the mountains at night for weeks. We can only bring what we can carry." },
      { who: "mother", text: "We have room for one more thing. You pick." }
    ],
    time: "night", weather: "none",
    cast: {
      player:  [6, 6, "up"],
      mother:  [5, 6, "right"],
      grandma: [7, 6, "left"],
      father:  [6, 7, "up"],
      tou:     [8, 7, "left"]
    },
    steps: [
      "fade in",
      "say 1",
      "player faces left",
      "say 2"
    ],
    note: { title: "Hmong silver", text: [
      "Many Hmong families saved their money as silver bars and necklaces. During the escape, silver could pay for food, a guide or a boat across the Mekong."
    ] },
    choices: [
      { label: "Grandma's silver", to: "jungle", set: ["silver"] },
      { label: "A bag of rice", to: "jungle", set: ["rice"], default: true }
    ]
  },

  jungle: {
    chapter: 2, map: "jungle", mood: "rain", when: "Weeks later", where: "The forests below Phou Bia",
    lines: [
      { who: "narrator", text: "You sleep during the day and walk at night, through rain and leeches." },
      { who: "mother", if: "rice", text: "The rice is running low. Everyone gets a handful tonight." },
      { who: "mother", if: "!rice", text: "There's barely any food left, and Mai won't stop crying." },
      { who: "narrator", text: "When soldiers get close, the adults give the babies a tiny bit of opium so they stay quiet." },
      { who: "father", text: "Uncle Tou knows which roots and bamboo shoots are safe. It's slow, but nobody will see us." }
    ], weather: "rain",
    time: "night", weather: "rain",
    cast: {
      player: [17, 6, "left"],
      father: [18, 6, "left"],
      mother: [16, 6, "right"],
      grandma: [19, 6, "left"],
      tou: [20, 6, "left"]
    },
    steps: [
      "fade in",
      "say 1",
      "say 2-4",
      "tou walks to 12,5",
      "tou faces left",
      "father faces left",
      "say 5"
    ],
    note: { title: "The walk", text: [
      "Escaping through the jungle could take weeks or months. People died from hunger, sickness and gunfire.",
      "Many survivors say babies were given small amounts of opium to keep them quiet near soldiers. It was a desperate choice, and some babies didn't survive it.",
      "Hmong families were mountain farmers who knew the forest really well. That knowledge kept a lot of people alive."
    ] },
    next: "patrol"
  },



  patrol: {
    chapter: 2, map: "jungle", mood: "night", when: "Before dawn", where: "A ridge above the trail",
    lines: [
      { who: "mother", text: "Shh. Soldiers are right below us. Don't move." }
    ],
    time: "night", weather: "rain",
    cast: {
      player: [14, 12, "down"],
      father: [15, 12, "down"],
      mother: [13, 12, "down"],
      grandma: [12, 12, "down"],
      tou: [16, 12, "down"]
    },
    steps: [
      "fade in",
      "soldier appears at 24,18 facing up",
      "soldier2 appears at 24,19 facing up",
      "camera pans to 19,14",
      "soldier walks to 20,14",
      "soldier2 walks to 21,15",
      "soldier faces up",
      "camera follows player",
      "say 1"
    ],
    note: { title: "Soldiers on the trails", text: [
      "Soldiers watched the routes to the Mekong. Families who got caught were sent back, and men were sometimes sent to camps or shot."
    ] },
    choices: [
      { label: "Lie still", to: "chaofa", default: true },
      { label: "Run uphill", to: "end_captured" }
    ]
  },

  chaofa: {
    chapter: 2, map: "jungle", mood: "rain", when: "The next day", where: "High in the mountains",
    lines: [
      { who: "narrator", text: "Hmong fighters called the Chao Fa step out of the trees. They ask your dad to stay and fight for their land." },
      { who: "father", text: "They want us to stay and fight. What do you think?" }
    ],
    steps: [
      "soldier walks to 24,18",
      "soldier leaves",
      "soldier2 walks to 24,19",
      "soldier2 leaves",
      "fighter appears at 18,10 facing left",
      "fighter2 appears at 19,10 facing left",
      "fighter walks to 17,11",
      "fighter faces left",
      "say 1",
      "father faces player",
      "say 2"
    ],
    note: { title: "The Chao Fa", text: [
      "Some Hmong stayed and kept fighting from the mountains around Phou Bia. Small groups hid in the jungle for decades, and some only came out to surrender in the 2000s."
    ] },
    choices: [
      { label: "Keep going to the river", to: "mekong", default: true },
      { label: "Stay and fight", to: "end_jungle" }
    ]
  },

  /* ================= CHAPTER 3: THE RIVER ================= */

  mekong: {
    chapter: 3, map: "river", mood: "river", when: "Night", where: "The banks of the Mekong", topic: "Refugee knowledges",
    lines: [
      { who: "narrator", text: "Across the river you can see the lights of Thailand. Soldiers patrol this side, so you have to cross tonight." },
      { who: "father", text: "We can float across on bamboo, or pay that boatman if we have anything to give him." }
    ],
    time: "night", weather: "none",
    cast: {
      player: [12, 15, "up"],
      father: [13, 15, "up"],
      mother: [11, 15, "up"],
      grandma: [11, 16, "up"],
      tou: [14, 15, "up"],
      boatman: [17, 13, "left"]
    },
    steps: [
      "fade in",
      "searchlight on",
      "camera pans to 14,6",
      "wait 1",
      "camera follows player",
      "say 1",
      "father faces player",
      "say 2"
    ],
    note: { title: "Crossing the Mekong", text: [
      "The Mekong River was the last thing between Laos and Thailand. People crossed on bamboo floats, inner tubes or rafts, or paid boatmen.",
      "Guards shot at people in the water, and many people drowned."
    ] },
    choices: [
      { label: "Pay the boatman", to: "boat", needs: "silver", locked: "You have nothing to pay him with" },
      { label: "Swim with bamboo floats", to: "swim", default: true }
    ]
  },

  boat: {
    chapter: 3, map: "river", mood: "river", when: "Night", where: "On the Mekong",
    lines: [
      { who: "narrator", text: "The boatman takes the silver. Halfway across, a searchlight hits the water and someone starts shooting." },
      { who: "father", text: "We made it. This is Thailand." }
    ],
    steps: [
      "father walks to 16,13",
      "boatman faces left",
      "fade out",
      "shake",
      "say 1",
      "player appears at 14,5 facing up",
      "father appears at 15,5 facing up",
      "mother appears at 13,5 facing up",
      "grandma appears at 14,4 facing up",
      "tou appears at 16,5 facing up",
      "boatman leaves",
      "searchlight off",
      "camera follows player",
      "fade in",
      "say 2"
    ],
    note: { title: "Paying to cross", text: [
      "Some boatmen were honest. Others took the money and then left people in the river or turned them in."
    ] },
    next: "thai_side"
  },

  swim: {
    chapter: 3, map: "river", mood: "river", when: "Night", where: "In the Mekong", set: ["lostTou"],
    lines: [
      { who: "narrator", text: "Uncle Tou ties bamboo together, and you all kick across in the dark while gunshots crack behind you." },
      { who: "narrator", text: "Your family makes it to Thailand. Uncle Tou doesn't." }
    ],
    steps: [
      "tou walks to 13,14",
      "tou faces up",
      "say 1",
      "fade out",
      "shake",
      "shake",
      "player appears at 14,5 facing down",
      "father appears at 15,5 facing down",
      "mother appears at 13,5 facing down",
      "grandma appears at 14,4 facing down",
      "tou leaves",
      "boatman leaves",
      "searchlight off",
      "camera follows player",
      "fade in",
      "say 2"
    ],
    note: { title: "Lost in the river", text: [
      "No one knows how many people died crossing the Mekong. Almost every family that crossed lost someone, and many never found out what happened to them."
    ] },
    next: "thai_side"
  },

  thai_side: {
    chapter: 3, map: "river", mood: "dawn", when: "Sunrise", where: "Nong Khai, Thailand",
    lines: [
      { who: "narrator", if: "lostTou", text: "You wait on the riverbank until morning, calling Uncle Tou's name." },
      { who: "narrator", text: "Thai police don't send you back. A truck takes you to a huge refugee camp called Ban Vinai." }
    ],
    time: "night",
    steps: [
      "fade out",
      "light dawn",
      "fade in",
      "say 1",
      "police appears at 22,3 facing left",
      "police walks to 16,3",
      "police faces player",
      "say 2"
    ],
    note: { title: "Arriving in Thailand", text: [
      "Thailand called the refugees illegal immigrants, but it let the UN help run refugee camps. Sometimes refugees were pushed back across the border."
    ] },
    next: "ban_vinai"
  },

  /* ================= CHAPTER 4: THE CAMP ================= */

  ban_vinai: {
    chapter: 4, map: "camp", mood: "camp", when: "1976 to 1980", where: "Ban Vinai refugee camp, Thailand", topic: "Refugee knowledges",
    lines: [
      { who: "narrator", text: "Ban Vinai is home now. You wait in line for food and water, and you can't leave the camp." },
      { who: "mother", text: "Help me sew our story into a cloth, so people know what happened to us. Or go learn English at the camp school." }
    ],
    time: "day", weather: "dust",
    cast: {
      player: [5, 6, "up"],
      mother: [6, 5, "right"],
      father: [3, 5, "down"],
      grandma: [2, 6, "right"],
      tou: [3, 6, "up", null, "!lostTou"],
      crowd1: [16, 8, "left", "villagerB"],
      crowd2: [17, 8, "left", "villager"],
      crowd3: [18, 8, "left", "villagerC"],
      crowd4: [19, 8, "left", "villagerD"],
      crowd5: [20, 8, "left", "villagerB"],
      crowd6: [21, 8, "left", "villager"]
    },
    steps: [
      "fade in",
      "camera pans to 17,8",
      "say 1",
      "camera follows player",
      "mother faces player",
      "say 2"
    ],
    note: { title: "Ban Vinai and story cloths", text: [
      "Ban Vinai opened in 1975 and held more than 40,000 people at its biggest. It closed in 1992.",
      "Hmong women in the camps started sewing paj ntaub story cloths that show village life, the war and the escape. They're one way refugees recorded their own history. Today many are in museums."
    ] },
    choices: [
      { label: "Learn English", to: "interview", set: ["english"], default: true },
      { label: "Sew the story cloth", to: "interview", set: ["cloth"] }
    ]
  },

  interview: {
    chapter: 4, map: "camp", mood: "camp", when: "1976 to 1980", where: "Ban Vinai refugee camp, Thailand",
    lines: [
      { who: "narrator", text: "A camp worker asks where your family wants to go. Grandma wants to wait and go home to Laos." },
      { who: "father", text: "I say America. But you decide." }
    ],
    steps: [
      "worker appears at 16,1 facing down",
      "camera pans to 11,4",
      "worker walks to 6,6",
      "worker faces left",
      "camera follows player",
      "say 1",
      "father faces player",
      "say 2"
    ],
    note: { title: "Resettlement", text: [
      "Most refugees in the Thai camps were moved to other countries. The U.S. took the most, especially after the Refugee Act of 1980. France, Australia and Canada took others.",
      "Some families refused to leave Thailand because they hoped to go home to Laos."
    ] },
    choices: [
      { label: "America", to: "snow", default: true },
      { label: "France", to: "end_france" },
      { label: "Stay and wait", to: "end_wait" }
    ]
  },

  /* ================= CHAPTER 5: AMERICA ================= */

  snow: {
    chapter: 5, map: "stpaul", mood: "snow", when: "Winter 1980", where: "St. Paul, Minnesota", topic: "Refugee knowledges",
    lines: [
      { who: "narrator", text: "Winter 1980. Your family moves to St. Paul, Minnesota, and you've never been this cold." },
      { who: "mother", if: "english", text: "You're the only one of us who speaks English. You'll have to help us at the doctor." },
      { who: "mother", if: "!english", text: "None of us speak English yet. You'll have to figure out school on your own." },
      { who: "father", text: "In Laos I was a soldier. Here I can't even read our mail." }
    ],
    time: "cold", weather: "snow",
    cast: {
      player: [14, 9, "up"],
      father: [15, 9, "up"],
      mother: [13, 9, "up"],
      mai: [16, 9, "up", "mai"],
      tou: [17, 9, "up", null, "!lostTou"]
    },
    steps: [
      "fade in",
      "say 1",
      "mai runs to 18,6",
      "mother faces player",
      "say 2-3",
      "father walks to 15,4",
      "father faces up",
      "say 4"
    ],
    note: { title: "Starting over", text: [
      "Tens of thousands of Hmong refugees came to the U.S. in the late 1970s and 1980s. Minnesota and California got the biggest communities.",
      "Parents often couldn't find jobs that used their skills, and kids who learned English first became their family's translators."
    ] },
    next: "fieldtrip"
  },

  fieldtrip: {
    chapter: 5, map: "fort", mood: "city", when: "Spring 1981", where: "Fort Snelling, Minnesota", topic: "Settlers of color",
    lines: [
      { who: "narrator", text: "On a field trip to Fort Snelling, your teacher says pioneers built Minnesota. Then a Dakota woman gets up to speak." },
      { who: "narrator", text: "She says this place is Bdote, where her people come from. In 1862 the army locked about 1,600 Dakota people in a camp below this fort, and hundreds died. Then the Dakota were forced out of Minnesota." },
      { who: "narrator", text: "Your family lost its land in Laos. Now you live on land that was taken from the Dakota." }
    ],
    time: "day", weather: "none",
    cast: {
      player: [10, 8, "up"],
      marcus: [11, 8, "up"],
      teacher: [8, 5, "down"],
      dakota: [12, 5, "down"],
      crowd1: [7, 7, "up", "studentA"],
      crowd2: [8, 8, "up", "studentB"],
      crowd3: [9, 7, "up", "studentC"],
      crowd4: [12, 7, "up", "studentD"],
      crowd5: [13, 8, "up", "studentA"],
      crowd6: [12, 8, "up", "studentB"]
    },
    steps: [
      "fade in",
      "say 1",
      "camera pans to 25,15",
      "say 2",
      "camera follows player",
      "say 3"
    ],
    note: { title: "Settlers of color", text: [
      "Settler colonialism is when outsiders come, take the land, and replace the people who were already there. It doesn't end once the land is taken. It keeps going.",
      "After the U.S.-Dakota War of 1862, about 1,600 Dakota people were held in a camp below Fort Snelling over the winter. Somewhere between 130 and 300 died. Then Congress forced the Dakota out of Minnesota.",
      "“Settlers of color” is the idea that immigrants and refugees of color, even ones forced from their own homes, still end up living on land taken from Native nations."
    ] },
    choices: [
      { label: "Ask her a question", to: "land_ask", set: ["listened"], default: true },
      { label: "Stay quiet", to: "land_quiet" }
    ]
  },

  land_ask: {
    chapter: 5, map: "fort", mood: "city", when: "Spring 1981", where: "Fort Snelling, Minnesota", topic: "Settlers of color",
    lines: [
      { who: "narrator", text: "You ask her, “My family are refugees. Does that make us part of the problem?”" },
      { who: "narrator", text: "She says you didn't choose to come here, but you live on Dakota land now. Learn whose land it is, and support the people who were here first." }
    ],
    steps: [
      "player walks to 12,6",
      "player faces up",
      "dakota faces player",
      "say 1",
      "say 2"
    ],
    note: { title: "Being a good neighbor", text: [
      "Many Native nations ask newcomers to learn whose land they're on, support Native nations' right to govern themselves, and listen to Native people about their own history."
    ] },
    next: "vincent"
  },

  land_quiet: {
    chapter: 5, map: "fort", mood: "city", when: "Spring 1981", where: "Fort Snelling, Minnesota", topic: "Settlers of color",
    lines: [
      { who: "narrator", text: "You keep quiet, but on the bus home you wonder: can you be a refugee and a settler at the same time?" }
    ],
    steps: [
      "player faces down",
      "say 1"
    ],
    note: { title: "Two histories, one place", text: [
      "The war that made Hmong people refugees and the taking of Dakota land are different stories. They meet in places like St. Paul, where both communities live today."
    ] },
    next: "vincent"
  },

  vincent: {
    chapter: 5, map: "stpaul", mood: "night", when: "Spring 1983", where: "Your apartment, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "narrator", text: "Your cousin tells you about Vincent Chin, a Chinese American man beaten to death in Detroit by two autoworkers who blamed Japan for lost jobs. They got probation and a fine. No jail." },
      { who: "narrator", text: "Asian Americans everywhere are protesting, and there's a Yellow Power meeting tonight." },
      { who: "father", text: "Don't make trouble. We're guests here." }
    ],
    time: "dusk", weather: "none",
    cast: {
      player: [15, 4, "down"],
      father: [14, 4, "right"]
    },
    steps: [
      "fade in",
      "cousin appears at 15,9 facing up",
      "cousin walks to 15,5",
      "say 1",
      "say 2",
      "father faces cousin",
      "say 3"
    ],
    note: { title: "Vincent Chin and Yellow Power", text: [
      "In June 1982, Vincent Chin was beaten to death in Detroit by two white autoworkers. At the time, a lot of people blamed Japanese car companies for lost jobs.",
      "In 1983 the judge gave the killers probation and about $3,000 in fines. Asian Americans from many backgrounds protested together all over the country.",
      "In 1968, students at UC Berkeley formed the Asian American Political Alliance and made the name “Asian American” popular instead of “Oriental.” Inspired by Black Power, they called their movement Yellow Power.",
      "In 1968 and 1969, Asian American, Black, Latino and Native students went on strike at San Francisco State and UC Berkeley. That led to the first college of Ethnic Studies."
    ] },
    choices: [
      { label: "Go to the meeting", to: "model", set: ["joined"], default: true },
      { label: "Stay home", to: "model" }
    ]
  },



  model: {
    chapter: 5, map: "classroom", mood: "city", when: "Fall 1983", where: "Your high school, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "narrator", if: "joined", text: "At the meeting last spring, an organizer said Asian Americans have marched with Black, Latino and Native students since the 1960s, and that the “model minority” label is meant to keep you quiet." },
      { who: "narrator", if: "!joined", text: "You skipped that meeting last spring, but you still have the flyer in your notebook." },
      { who: "narrator", text: "Your teacher holds up test scores. “Our Asian students work hard and never complain. The rest of you should be more like them.”" },
      { who: "narrator", text: "Marcus says, “So now we're the problem?” Everyone looks at you. Your teacher doesn't know your family is on welfare." }
    ],
    time: "day", weather: "none",
    cast: {
      player: [9, 6, "up"],
      marcus: [12, 6, "up"],
      teacher: [6, 2, "down"],
      crowd1: [3, 4, "up", "studentA"],
      crowd2: [6, 4, "up", "studentB"],
      crowd3: [9, 4, "up", "studentC"],
      crowd4: [12, 4, "up", "studentD"],
      crowd5: [3, 6, "up", "studentB"],
      crowd6: [6, 6, "up", "studentC"],
      crowd7: [6, 8, "up", "studentA"],
      crowd8: [9, 8, "up", "studentD"],
      crowd9: [12, 8, "up", "studentA"]
    },
    steps: [
      "fade in",
      "say 1-2",
      "teacher walks to 9,2",
      "teacher faces down",
      "say 3",
      "crowd3 faces player",
      "crowd6 faces player",
      "marcus faces player",
      "say 4"
    ],
    note: { title: "The model minority myth", text: [
      "The “model minority” idea took off in 1966 with a New York Times Magazine article about Japanese Americans. Politicians used it to say Black Americans just needed to work harder, which hid racism.",
      "It also treats all Asian Americans as the same. In 1990, more than half of Hmong Americans lived in poverty, and Hmong, Lao and Cambodian Americans still have some of the lowest college graduation rates of any Asian American group."
    ] },
    choices: [
      { label: "Speak up", to: "model_speak", set: ["spoke"] },
      { label: "Smile and say nothing", to: "model_quiet", default: true }
    ]
  },

  model_speak: {
    chapter: 5, map: "classroom", mood: "city", when: "Fall 1983", where: "Your high school, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "narrator", text: "You stand up. “That's not fair. My family's struggling too. Don't use me to put Marcus down.”" },
      { who: "narrator", text: "After class, you and Marcus talk in the hallway until the bell rings." }
    ],
    steps: [
      "say 1",
      "fade out",
      "crowd leaves",
      "teacher leaves",
      "player appears at 14,10 facing right",
      "marcus appears at 15,10 facing left",
      "fade in",
      "say 2"
    ],
    note: { title: "A wedge", text: [
      "People call the model minority myth a “racial wedge” because it praises one group so another group gets blamed. Speaking up against it is one way Asian Americans stand with Black Americans."
    ] },
    next: "finale"
  },

  model_quiet: {
    chapter: 5, map: "classroom", mood: "city", when: "Fall 1983", where: "Your high school, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "narrator", text: "You stay quiet. Marcus stops sitting near you, and you wish you'd said something." }
    ],
    steps: [
      "marcus walks to 3,8",
      "marcus faces up",
      "say 1"
    ],
    note: { title: "Why staying quiet costs something", text: [
      "The myth pressures Asian American students to hide their struggles, and it can make other students resent them. Neither group asked for it."
    ] },
    next: "finale"
  },

  /* ================= ENDINGS ================= */

  finale: {
    chapter: 5, map: "stpaul", mood: "dawn", when: "Years later", where: "St. Paul, Minnesota", ending: "Where You’re From",
    lines: [
      { who: "narrator", text: "Years later, you're raising your own kids in St. Paul." },
      { who: "narrator", if: "cloth", text: "Your mom's story cloth hangs in your living room." },
      { who: "father", if: "lostTou", text: "Every New Year I set out food for Tou. I still miss him." },
      { who: "narrator", if: "listened", text: "You teach your kids that they live on Dakota land." },
      { who: "narrator", if: "joined", text: "You still go to community meetings, and now you help run them." },
      { who: "narrator", if: "spoke", text: "You became a teacher, and you tell your students the truth about the model minority myth." },
      { who: "narrator", if: "!spoke", text: "Sometimes you still think about that day in class." },
      { who: "mother", text: "Don't ever forget where you came from." }
    ],
    time: "night", weather: "snow",
    cast: {
      player: [15, 5, "down", "playerAdult"],
      kid1: [14, 6, "up", "kid"],
      kid2: [16, 6, "up", "kidB"],
      father: [13, 4, "right", "fatherOld"],
      mother: [17, 4, "left", "motherOld"]
    },
    steps: [
      "fade in",
      "say 1-7",
      "mother faces player",
      "say 8"
    ],
    note: { title: "Hmong Americans today", text: [
      "More than 300,000 Hmong Americans live in the U.S. today, mostly in Minnesota, California and Wisconsin.",
      "Hmong Americans have been elected to state legislatures, city councils and school boards. Many families are still dealing with poverty and the effects of the war."
    ] }
  },

  end_france: {
    chapter: 4, map: "france", mood: "city", when: "1980", where: "Paris, France", ending: "A New Language",
    lines: [
      { who: "mother", text: "France is our home now. We'll all have to learn French." },
      { who: "narrator", text: "In school you find out France used to rule Laos as a colony." },
      { who: "narrator", if: "lostTou", text: "You write to the camp every year about Uncle Tou. There's never any news." }
    ],
    time: "day", weather: "none",
    cast: {
      player: [15, 5, "up"],
      father: [14, 4, "up", "fatherUS"],
      mother: [16, 4, "up", "motherUS"],
      mai: [15, 6, "up", "mai"]
    },
    steps: [
      "fade in",
      "mother faces player",
      "say 1",
      "say 2-3"
    ],
    note: { title: "From colony to refuge", text: [
      "France ruled Laos as a colony from 1893 to 1953. After 1975, France took in thousands of refugees from Laos. Some Hmong families were sent to farm in French Guiana in South America, and that community is still there."
    ] }
  },

  end_wait: {
    chapter: 4, map: "camp", mood: "camp", when: "1980 to 1992", where: "Ban Vinai", ending: "Waiting",
    lines: [
      { who: "narrator", text: "You stay in the camp while your neighbors leave for America. Grandma dies there in 1986." },
      { who: "narrator", text: "Ban Vinai closes in 1992, and you still don't know where home is." }
    ],
    steps: [
      "say 1",
      "fade out",
      "crowd leaves",
      "worker leaves",
      "grandma leaves",
      "light dusk",
      "fade in",
      "say 2"
    ],
    note: { title: "The ones who waited", text: [
      "When Ban Vinai closed in 1992, some refugees went back to Laos and thousands moved to a Buddhist temple called Wat Tham Krabok.",
      "In 2004, the U.S. agreed to take about 15,000 Hmong from Wat Tham Krabok, almost 30 years after the war ended."
    ] }
  },

  end_seminar: {
    chapter: 1, map: "village", mood: "night", when: "1975 to 1980", where: "Your village", ending: "Left Behind",
    lines: [
      { who: "father", text: "I'll be back before the rice harvest. Take care of your mom." },
      { who: "narrator", text: "Two letters come, then nothing. Years later you and your mom make it to Thailand, but you never find out what happened to him." }
    ],
    time: "day", weather: "none",
    cast: {
      player:  [14, 11, "down"],
      mother:  [15, 11, "down"],
      grandma: [12, 11, "down"],
      tou:     [12, 10, "down"],
      father:  [13, 12, "down"],
      soldier: [13, 14, "up"]
    },
    steps: [
      "fade in",
      "father faces up",
      "wait 1",
      "father faces down",
      "camera pans to 12,14",
      "soldier walks to 12,17",
      "father walks to 12,16",
      "say 1",
      "soldier walks to 12,19",
      "soldier leaves",
      "father walks to 12,19",
      "father leaves",
      "wait 1",
      "fade out",
      "say 2"
    ],
    note: { title: "What seminar meant", text: [
      "People in re-education camps did forced labor without enough food or medicine. Some were let go after many years. Others died there, and their families were never told."
    ] }
  },

  end_captured: {
    chapter: 2, map: "jungle", mood: "night", when: "1975", where: "On the trail", ending: "Caught",
    lines: [
      { who: "narrator", text: "Soldiers catch your family and send your dad to a re-education camp." },
      { who: "narrator", text: "Two years later, you and your mom try to escape again." }
    ],
    steps: [
      "shake",
      "wait 0.5",
      "fade out",
      "say 1",
      "say 2"
    ],
    note: { title: "Trying again", text: [
      "Lots of families got caught the first time. Some tried two or three times before they made it to Thailand. Others never got another chance."
    ] }
  },

  end_jungle: {
    chapter: 2, map: "jungle", mood: "rain", when: "1975 and after", where: "Phou Bia", ending: "The Mountains",
    lines: [
      { who: "father", text: "We'll stay with the Chao Fa and fight for our home." },
      { who: "narrator", text: "Decades later you're still hiding, and most of the world doesn't know you're there." }
    ],
    steps: [
      "say 1",
      "fade out",
      "say 2"
    ],
    note: { title: "The jungle groups", text: [
      "Small groups of Hmong fighters and their families hid in Laos for decades, short on food and medicine and attacked by the army. Reporters and human rights groups wrote about them into the 2000s."
    ] }
  }
};

var CONCEPTS = [
  { name: "Refugee knowledges", week: "Week 11", text: "Refugees aren't just people bad stuff happened to. They know a lot about war and how to survive it, and they keep their history alive through stories, story cloths and their communities." },
  { name: "Settlers of color", week: "Week 12", text: "Even if your family came here as refugees, you're still living on land that was taken from Native people. Knowing that history and backing Native people up is part of living here." },
  { name: "Yellow Power", week: "Week 10", text: "In the late 60s, Asian Americans from all kinds of backgrounds teamed up to fight racism, push for ethnic studies, and call out the “model minority” myth." }
];


var SOURCES = [
  "Kao Kalia Yang, The Latehomecomer: A Hmong Family Memoir (2008)",
  "Anne Fadiman, The Spirit Catches You and You Fall Down (1997)",
  "Keith Quincy, Harvesting Pa Chay's Wheat: The Hmong and America's Secret War in Laos (2000)",
  "Lynellyn D. Long, Ban Vinai: The Refugee Camp (1993)",
  "Minnesota Historical Society, “The U.S.-Dakota War of 1862” (usdakotawar.org)",
  "Candace Fujikane and Jonathan Okamura, eds., Asian Settler Colonialism (2008)",
  "Karen Ishizuka, Serve the People: Making Asian America in the Long Sixties (2016)",
  "Ellen D. Wu, The Color of Success: Asian Americans and the Origins of the Model Minority (2014)",
  "Who Killed Vincent Chin? (documentary, 1987)"
];
