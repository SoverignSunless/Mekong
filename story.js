/*
  ACROSS THE MEKONG: the script
  ==============================
  Suagao (script): every word the audience sees or hears lives in this file.
  You can rewrite any line without touching the code. Keep each line short
  (one or two sentences) so it fits on screen like a subtitle.

  HOW A SCENE WORKS
    chapter : which chapter number it belongs to (see CHAPTERS)
    mood    : the background look: fire, dust, night, rain, river, dawn, camp, snow, city, rally
    when / where : shown on the title card
    topic   : optional tag shown on screen: "Refugees", "Settler colonialism", "Model minority", "Yellow Power"
    lines   : what is said, in order. `who` is a key from CAST.
              `if: "silver"` shows the line only if that flag is set; `if: "!silver"` only if it is NOT set.
              Flags: silver, rice, lostTou, english, cloth, listened, joined, spoke
    set     : flags turned on when the scene starts
    note    : the "What really happened" history panel
    choices : buttons at the end. `set` turns on flags, `needs` locks a choice
              unless a flag is set, `default: true` is picked when the timer runs out.
    next    : use instead of choices to go straight to another scene
    ending  : the ending's name (marks the scene as an ending)

  STAGING (the pixel game)
    map     : which map the scene happens on (see js/maps.js): village, airfield, jungle,
              river, camp, stpaul, fort, basement, classroom
    time    : "day", "dusk" or "night" (changes the lighting)
    weather : "embers", "rain", "snow" or "none"
    cast    : who is on the map when the scene starts, and where.
              player: [6, 6, "down"]  means column 6, row 6, facing down.
              If a scene has no cast, everyone stays where they were.
    steps   : the cutscene, in order. Write them in plain English like this:
                "fade in"                         "fade out"
                "wait 1"                          (seconds)
                "say 2"   "say 3-5"   "say all"   (line numbers from `lines`, starting at 1)
                "father walks to 13,12"           "father walks up 3"
                "father faces left"               "father faces player"
                "father appears at 12,19 facing up"
                "father leaves"
                "camera pans to 12,15"            "camera follows player"
                "free walk until player reaches 14,10: Go sit by the fire."
                "free walk until player talks to grandma: Find Grandmother."
                "shake"                           (a gunshot or impact)
                "weather rain"   "light night"
              If a scene has no steps, it fades in and plays all its lines.
    Optional lines: give a line  talk: "grandma"  and it only plays when the player
              walks up to Grandmother and presses A during a free walk. Use a place name
              (fire, garden, rice, home, bamboo) for things the player can look at.

  AUDIO (Caleb + Aminah)
    Each line's recording is named  <scene id>-<line number>.mp3  (line numbers start at 1),
    e.g. village-1.mp3, village-4.mp3. Put the files in the audio/ folder and set
    AUDIO.enabled to true. Any missing file just falls back to text.
    script.html prints the full recording list.
*/

var AUDIO = { enabled: false, folder: "audio/", ext: ".mp3" };

var CREDITS = [
  { role: "Voice actor", name: "Caleb" },
  { role: "Narrator", name: "Aminah" },
  { role: "Script", name: "Suagao" },
  { role: "Code", name: "Princeton" }
];

var CAST = {
  narrator:  { name: "",                 actor: "Aminah" },
  father:    { name: "Father",           actor: "Caleb" },
  mother:    { name: "Mother",           actor: "Caleb" },
  grandma:   { name: "Grandmother",      actor: "Caleb" },
  tou:       { name: "Uncle Tou",        actor: "Caleb" },
  boatman:   { name: "Boatman",          actor: "Caleb" },
  fighter:   { name: "Chao Fa fighter",  actor: "Caleb" },
  official:  { name: "Interviewer",      actor: "Caleb" },
  teacher:   { name: "Teacher",          actor: "Caleb" },
  dakota:    { name: "Dakota speaker",   actor: "Caleb" },
  cousin:    { name: "Cousin Pa",        actor: "Caleb" },
  organizer: { name: "Organizer",        actor: "Caleb" },
  marcus:    { name: "Marcus",           actor: "Caleb" },
  soldier:   { name: "Soldier",          actor: "Caleb" }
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
    chapter: 1, map: "village", mood: "fire", when: "May 1975", where: "A Hmong village near Long Tieng, Laos", topic: "Refugees",
    lines: [
      { who: "narrator", text: "You're ten. Your family lives in the mountains of northern Laos, in a village of wooden houses and rice paddies." },
      { who: "narrator", text: "There's been a war here your whole life. Your father fought in it for General Vang Pao. The Americans paid for that war, but they never told their own people about it." },
      { who: "narrator", text: "Now the Americans have left Laos. The Pathet Lao are taking over, and everyone says they're going to punish the families who fought against them." },
      { who: "father",   text: "They're flying people out of Long Tieng. Maybe they'll take us. Maybe they won't." },
      { who: "grandma",  text: "Don't wait for me. My legs can't run anymore." },
      { who: "narrator", text: "Your father looks at you like he really wants your answer." },
      { who: "grandma",  talk: "grandma", text: "Come sit by me. Your hands are freezing. Did you eat yet?" },
      { who: "mother",   talk: "mother",  text: "Shh, Mai just fell asleep. If she wakes up, you're the one rocking her." },
      { who: "tou",      talk: "tou",     text: "I'm packing a few things, just in case. Don't tell Grandmother. She'll worry." },
      { who: "narrator", talk: "fire",    text: "There's a pot of rice cooking over the fire. It smells like smoke." },
      { who: "narrator", talk: "garden",  text: "Your mother's garden: mustard greens, squash, and the hot peppers you got in trouble for picking." },
      { who: "narrator", talk: "rice",    text: "The rice paddies are full of water. You'll be out here helping when it's time to harvest." },
      { who: "narrator", talk: "home",    text: "Your house. Your father and Uncle Tou built it before you were born." },
      { who: "narrator", talk: "bamboo",  text: "Bamboo. Uncle Tou cuts it to make baskets." }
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
      "free walk until player reaches 14,10: Go sit by the fire with Grandmother.",
      "player faces left",
      "camera pans to 13,15",
      "father appears at 12,19 facing up",
      "father walks to 14,12",
      "say 3",
      "camera follows player",
      "player faces down",
      "father faces up",
      "say 4",
      "grandma faces player",
      "say 5",
      "say 6"
    ],
    note: { title: "The Secret War", text: [
      "Laos was a French colony from 1893 until 1953. After that, the United States and North Vietnam fought over it.",
      "From 1961 to 1975 the CIA secretly armed a guerrilla army in Laos, much of it Hmong, led by General Vang Pao. The American public wasn't told.",
      "The U.S. dropped over two million tons of bombs on Laos, which makes it the most heavily bombed country per person in history. Tens of thousands of Hmong soldiers and civilians died."
    ] },
    choices: [
      { label: "Go to the airfield", to: "airfield", default: true },
      { label: "Stay and wait", to: "wait" }
    ]
  },

  airfield: {
    chapter: 1, map: "airfield", mood: "dust", when: "May 14, 1975", where: "Long Tieng airfield",
    lines: [
      { who: "narrator", text: "The runway is packed with thousands of people. Every time a plane lands, the whole crowd runs at it." },
      { who: "narrator", text: "Grandmother trips and falls in the dirt. People just step around her." },
      { who: "father",   text: "Come on! The door's still open!" }
    ],
    note: { title: "The Long Tieng airlift", text: [
      "In mid-May 1975 a small airlift flew people from the CIA base at Long Tieng to Thailand. Estimates vary, but somewhere between one and three thousand people got out. Vang Pao left by helicopter on May 14.",
      "Tens of thousands of people were left behind when the flights stopped."
    ] },
    choices: [
      { label: "Run for the plane", to: "airfield_push", default: true },
      { label: "Help Grandmother", to: "airfield_help" }
    ]
  },

  airfield_push: {
    chapter: 1, map: "airfield", mood: "dust", when: "May 14, 1975", where: "Long Tieng airfield",
    lines: [
      { who: "narrator", text: "You get so close you can feel the wind off the propellers. Then the door shuts." },
      { who: "narrator", text: "The plane takes off without you. When you turn around, your mother is helping Grandmother up." },
      { who: "narrator", text: "No more planes come after that. People say the General already left. Nobody's coming back for everyone else." }
    ],
    note: { title: "Who got a seat", text: [
      "Seats mostly went to officers, their families and people close to the leaders. Almost all ordinary families had to escape on foot."
    ] },
    next: "road"
  },

  airfield_help: {
    chapter: 1, map: "airfield", mood: "dust", when: "May 14, 1975", where: "Long Tieng airfield",
    lines: [
      { who: "narrator", text: "You help Grandmother stand up. By the time she's on her feet, the plane is taking off." },
      { who: "grandma",  text: "Why did you stop? You should have gone." },
      { who: "narrator", text: "You don't answer. You just keep holding her arm." },
      { who: "narrator", text: "No more planes come after that. People say the General already left. Nobody's coming back for everyone else." }
    ],
    note: { title: "Keeping families together", text: [
      "Survivors tell many stories like this one. Elders, small children and sick people slowed families down, and families had to decide again and again whether to stay together."
    ] },
    next: "road"
  },

  wait: {
    chapter: 1, map: "village", mood: "night", when: "Autumn 1975", where: "Your village",
    lines: [
      { who: "narrator", text: "A few months go by and nothing happens. Then soldiers show up in the village with a list." },
      { who: "narrator", text: "They say anyone who worked with the Americans has to go to a “seminar.” Just some classes for a few weeks, they say." },
      { who: "narrator", text: "Your father's name is on the list." },
      { who: "father",   text: "Men from the next valley went to seminar last month. Not one of them has come back." }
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
      "say 1",
      "camera pans to 13,15",
      "soldier appears at 12,19 facing up",
      "soldier walks to 13,13",
      "soldier faces up",
      "say 2",
      "say 3",
      "soldier walks to 12,19",
      "soldier leaves",
      "camera follows player",
      "player faces down",
      "father faces right",
      "say 4"
    ],
    note: { title: "“Seminar” camps", text: [
      "After the Lao People's Democratic Republic was declared on December 2, 1975, tens of thousands of former soldiers, officials and teachers were sent to re-education camps.",
      "They were told it would last a few weeks. Many were held for years, and some never came home."
    ] },
    choices: [
      { label: "Leave tonight", to: "pack", default: true },
      { label: "Let Father go to seminar", to: "end_seminar" }
    ]
  },

  /* ================= CHAPTER 2: THE ESCAPE ================= */

  road: {
    chapter: 2, map: "jungle", mood: "dust", when: "Late May 1975", where: "The road to Vientiane", topic: "Refugees",
    lines: [
      { who: "narrator", text: "Your family joins thousands of people walking south, toward the Mekong River and Thailand." },
      { who: "narrator", text: "At a bridge called Hin Heup, soldiers are blocking the road. People start yelling, and then the soldiers shoot." },
      { who: "narrator", text: "Everybody runs. Your family spends the night hiding in a ditch." },
      { who: "father",   text: "We can't use the roads anymore. Not people like us." }
    ],
    note: { title: "Hin Heup, May 29, 1975", text: [
      "A large group of Hmong walking toward Vientiane was stopped at the Hin Heup bridge, and troops opened fire. Accounts of how many people died are different.",
      "After this, escaping meant hiding: walking through the jungle at night."
    ] },
    choices: [
      { label: "Go home and plan an escape", to: "pack", default: true },
      { label: "Run into the jungle now", to: "jungle" }
    ]
  },

  pack: {
    chapter: 2, map: "village", mood: "fire", when: "Night", where: "Your house",
    lines: [
      { who: "narrator", text: "You'll be walking for weeks, at night, through the mountains. You can only bring what you can carry." },
      { who: "mother",   text: "We have room for one more thing. You pick." }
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
      "Many Hmong families kept their savings as silver bars and silver necklaces. On the escape, silver could pay a guide, buy food, or buy a seat in a boat across the Mekong."
    ] },
    choices: [
      { label: "Grandmother's silver", to: "jungle", set: ["silver"] },
      { label: "A bag of rice", to: "jungle", set: ["rice"], default: true }
    ]
  },

  jungle: {
    chapter: 2, map: "jungle", mood: "rain", when: "Weeks later", where: "The forests below Phou Bia",
    lines: [
      { who: "narrator", text: "You sleep during the day and walk at night. It rains almost every day. You keep pulling leeches off your legs." },
      { who: "narrator", text: "The rice is running low. Everyone gets a handful at night.", if: "rice" },
      { who: "narrator", text: "There's barely any food. Mai cries because she's hungry, and you're scared someone will hear her.", if: "!rice" },
      { who: "narrator", text: "When soldiers are close, the adults give the babies a tiny bit of opium so they'll sleep and not cry." },
      { who: "tou",      text: "We need food. We can look in the forest, or go down to that village." }
    ],
    note: { title: "The walk", text: [
      "Escaping through the jungle could take weeks or months. People died from hunger, sickness and gunfire.",
      "Many survivors remember babies being given small amounts of opium to keep them silent near soldiers. It was a desperate choice, and some babies did not wake up."
    ] },
    choices: [
      { label: "Search the forest", to: "forage", default: true },
      { label: "Go to the village", to: "trade" }
    ]
  },

  forage: {
    chapter: 2, map: "jungle", mood: "rain", when: "Weeks later", where: "The forests below Phou Bia",
    lines: [
      { who: "tou",      text: "Bamboo shoots are good. These roots too. Not that leaf, it'll make you sick." },
      { who: "narrator", text: "It takes forever, and you're still hungry. But at least nobody sees you." }
    ],
    note: { title: "Knowing the land", text: [
      "Hmong families were mountain farmers who knew the forest well. That knowledge kept many people alive when roads and villages were too dangerous."
    ] },
    next: "patrol"
  },

  trade: {
    chapter: 2, map: "jungle", mood: "dust", when: "Weeks later", where: "A village in the valley",
    lines: [
      { who: "narrator", text: "A farmer gives you a bag of rice for one of Grandmother's silver bars. He doesn't look at you while he does it.", if: "silver" },
      { who: "narrator", text: "A farmer's wife sneaks you some cold rice wrapped in a leaf. Her husband tells you to go.", if: "!silver" },
      { who: "narrator", text: "On the way out, you see a boy running down the path toward the road, where the soldiers are." },
      { who: "mother",   text: "Grandmother can't walk any more today. She needs to rest." }
    ],
    note: { title: "Informers", text: [
      "Villagers who helped escaping families could be punished. Some reported them out of fear or for a reward, and many families were caught this way."
    ] },
    choices: [
      { label: "Leave now", to: "patrol", default: true },
      { label: "Rest here tonight", to: "end_captured" }
    ]
  },

  patrol: {
    chapter: 2, map: "jungle", mood: "night", when: "Before dawn", where: "A ridge above the trail",
    lines: [
      { who: "narrator", text: "You hear boots on the trail right below you, and a radio, and soldiers laughing about something." },
      { who: "narrator", text: "Mai starts to wake up in your mother's arms. Your heart is beating so hard you're sure they can hear it." }
    ],
    note: { title: "Soldiers in the hills", text: [
      "Soldiers patrolled the routes to the Mekong. Families who got caught were sent back, and men were sometimes sent to camps or shot."
    ] },
    choices: [
      { label: "Lie still", to: "chaofa", default: true },
      { label: "Run uphill", to: "end_captured" }
    ]
  },

  chaofa: {
    chapter: 2, map: "jungle", mood: "rain", when: "The next day", where: "High in the mountains",
    lines: [
      { who: "narrator", text: "After the soldiers leave, some men with old rifles come out of the trees. They're Hmong fighters. They call themselves the Chao Fa." },
      { who: "fighter",  text: "Stay and fight with us. This is our land. If everybody runs to Thailand, who's going to defend it?" },
      { who: "narrator", text: "Your father looks over at you." }
    ],
    note: { title: "The Chao Fa", text: [
      "Some Hmong refused to leave and kept fighting from the mountains around Phou Bia. Small groups and their families lived hidden in the jungle for decades. Some came out to surrender as recently as the 2000s."
    ] },
    choices: [
      { label: "Keep going to the river", to: "mekong", default: true },
      { label: "Stay and fight", to: "end_jungle" }
    ]
  },

  /* ================= CHAPTER 3: THE RIVER ================= */

  mekong: {
    chapter: 3, map: "river", mood: "river", when: "Night", where: "The banks of the Mekong", topic: "Refugees",
    lines: [
      { who: "narrator", text: "You can see lights on the other side of the river. That's Thailand. The river is wide, and the water is moving fast." },
      { who: "narrator", text: "Soldiers patrol this side. You have to cross tonight." },
      { who: "tou",      text: "I can tie bamboo together so we can float. Or we pay that boatman, if we have anything he wants." }
    ],
    note: { title: "Crossing the Mekong", text: [
      "The Mekong was the last barrier. People crossed on bamboo floats, inner tubes and rafts, or by swimming. Those with money paid boatmen.",
      "Guards on the Lao side shot at people in the water, and many people drowned."
    ] },
    choices: [
      { label: "Pay the boatman", to: "boat", needs: "silver", locked: "You have nothing to pay him with" },
      { label: "Swim with bamboo floats", to: "swim", default: true }
    ]
  },

  boat: {
    chapter: 3, map: "river", mood: "river", when: "Night", where: "On the Mekong",
    lines: [
      { who: "boatman",  text: "Twelve people? Fine, get in. Keep your heads down." },
      { who: "narrator", text: "Halfway across, a searchlight swings over the water. Someone on the bank starts shooting." },
      { who: "narrator", text: "Then you feel the boat hit sand." },
      { who: "boatman",  text: "This is Thailand. Get out, go!" }
    ],
    note: { title: "Paying to cross", text: [
      "Boatmen charged whatever families could pay. Some were honest. Others took the money and left people in the middle of the river, or turned them in."
    ] },
    next: "thai_side"
  },

  swim: {
    chapter: 3, map: "river", mood: "river", when: "Night", where: "In the Mekong", set: ["lostTou"],
    lines: [
      { who: "tou",      text: "Hold onto the bamboo. Don't let go no matter what. Just keep kicking." },
      { who: "narrator", text: "The current pulls harder than you expected. You can hear gunshots behind you." },
      { who: "narrator", text: "You make it to the other side with your family. Uncle Tou doesn't." },
      { who: "narrator", text: "You wait on the riverbank until morning, calling his name as quietly as you can." }
    ],
    note: { title: "The people the river took", text: [
      "No one knows how many people died crossing the Mekong. Almost every family that crossed has a story about someone who was lost, and many never found out what happened to them."
    ] },
    next: "thai_side"
  },

  thai_side: {
    chapter: 3, map: "river", mood: "dawn", when: "Sunrise", where: "Nong Khai, Thailand",
    lines: [
      { who: "narrator", text: "Thai police find your family on the riverbank. They don't send you back." },
      { who: "narrator", text: "You ask everyone who crosses after you if they saw a man named Tou. Nobody did.", if: "lostTou" },
      { who: "narrator", text: "They put you on a truck. Hours later it stops in a valley full of tin roofs and more people than you've ever seen in one place." }
    ],
    note: { title: "Arriving in Thailand", text: [
      "Thailand treated the arrivals as illegal immigrants, but allowed camps run with help from the UN refugee agency (UNHCR). At some points, refugees were pushed back across the border."
    ] },
    next: "ban_vinai"
  },

  /* ================= CHAPTER 4: THE CAMP ================= */

  ban_vinai: {
    chapter: 4, map: "camp", mood: "camp", when: "1976 to 1980", where: "Ban Vinai refugee camp, Thailand", topic: "Refugees",
    lines: [
      { who: "narrator", text: "The camp is home now. You wait in line for rice, for water, to see a doctor. You aren't allowed to leave." },
      { who: "narrator", text: "At least you're alive. Mai learns to walk on the dirt paths between the houses." },
      { who: "mother",   text: "Help me sew what happened to us into a cloth, so we don't forget." },
      { who: "narrator", text: "There's also a school in the camp where you could learn English." }
    ],
    note: { title: "Ban Vinai", text: [
      "Ban Vinai opened in 1975 and held more than 40,000 people at its peak. For a while it was the largest Hmong community in the world. It closed in 1992.",
      "Women in the camps sewed paj ntaub, story cloths showing village life, the war and the escape across the Mekong. Selling them helped families survive. Today many are in museums."
    ] },
    choices: [
      { label: "Learn English", to: "interview", set: ["english"], default: true },
      { label: "Sew the story cloth", to: "interview", set: ["cloth"] }
    ]
  },

  interview: {
    chapter: 4, map: "camp", mood: "camp", when: "1980", where: "Ban Vinai resettlement office",
    lines: [
      { who: "official", text: "Where would your family like to go?" },
      { who: "father",   text: "America." },
      { who: "grandma",  text: "I want to go back to Laos. I'll wait as long as it takes." },
      { who: "narrator", text: "Now everybody's looking at you." }
    ],
    note: { title: "Resettlement", text: [
      "Most refugees in the Thai camps were resettled in other countries. The United States took the most, especially after the Refugee Act of 1980. France, Australia and Canada took others.",
      "Some families refused to leave Thailand, hoping to go home to Laos someday."
    ] },
    choices: [
      { label: "America", to: "snow", default: true },
      { label: "France", to: "end_france" },
      { label: "Stay and wait", to: "end_wait" }
    ]
  },

  /* ================= CHAPTER 5: AMERICA ================= */

  snow: {
    chapter: 5, map: "stpaul", mood: "snow", when: "Winter 1980", where: "St. Paul, Minnesota", topic: "Refugees",
    lines: [
      { who: "narrator", text: "The first thing you notice about America is how cold it is." },
      { who: "narrator", text: "Mai runs outside in the snow with no shoes on before anyone can grab her." },
      { who: "narrator", text: "You're fifteen, and you're the only one in your family who speaks English. So you translate for your parents at the doctor and the welfare office.", if: "english" },
      { who: "narrator", text: "Nobody in your family speaks English. You start ninth grade and can't understand anything the teacher says.", if: "!english" },
      { who: "father",   text: "In Laos I was a soldier. Here I can't even read our mail." }
    ],
    note: { title: "Starting over", text: [
      "Tens of thousands of Hmong refugees resettled in the U.S. in the late 1970s and 1980s. Minnesota and California became home to the largest communities.",
      "Many parents had been farmers or soldiers and couldn't find work that used their skills. Kids often learned English first and became their family's translators."
    ] },
    next: "fieldtrip"
  },

  fieldtrip: {
    chapter: 5, map: "fort", mood: "city", when: "Spring 1981", where: "Fort Snelling, Minnesota", topic: "Settler colonialism",
    lines: [
      { who: "narrator", text: "Your class goes on a field trip to Fort Snelling, an old army fort on a hill above two rivers." },
      { who: "teacher",  text: "The pioneers who built this fort turned the wilderness into Minnesota." },
      { who: "narrator", text: "Then a Dakota woman gets up to talk to your class." },
      { who: "dakota",   text: "We call this place Bdote. It's where the two rivers meet, and it's where my people come from." },
      { who: "dakota",   text: "In 1862, after a war over broken treaties, the army held about sixteen hundred Dakota people in a camp right below this fort. Most of them were women, kids and elders. Hundreds died that winter." },
      { who: "dakota",   text: "After that, the government kicked the Dakota out of Minnesota. This land was taken from us, and people live on it today." },
      { who: "narrator", text: "You think about your family leaving Laos. Then you remember your family lives on this land now too." }
    ],
    note: { title: "Settler colonialism", text: [
      "Settler colonialism is when outsiders come to stay, take the land, and replace the people who were already there. Historian Patrick Wolfe put it this way: it's “a structure, not an event.” It keeps going after the first takeover.",
      "After the U.S.–Dakota War of 1862, about 1,600 Dakota people were held in a camp below Fort Snelling through the winter. Estimates of the deaths range from about 130 to 300. Congress then expelled the Dakota from Minnesota.",
      "Refugees like the Hmong didn't choose to come here, and they were displaced by colonial wars themselves. But in the U.S. they live on land taken from Native nations. Asian American and Native scholars ask what it means to be a good neighbor on that land."
    ] },
    choices: [
      { label: "Ask her a question", to: "land_ask", set: ["listened"], default: true },
      { label: "Stay quiet", to: "land_quiet" }
    ]
  },

  land_ask: {
    chapter: 5, map: "fort", mood: "city", when: "Spring 1981", where: "Fort Snelling, Minnesota", topic: "Settler colonialism",
    lines: [
      { who: "narrator", text: "You raise your hand. “My family lost our home too. We came here as refugees. Does that mean we're part of the problem?”" },
      { who: "dakota",   text: "You didn't choose to come here. But you do live on Dakota land now. What matters is what you do about it." },
      { who: "dakota",   text: "Find out whose land you live on. Learn what happened here. And show up for the people who were here first." },
      { who: "narrator", text: "On the bus back to school, you keep thinking about what she said." }
    ],
    note: { title: "Being a good relative", text: [
      "Many Native nations ask newcomers to learn whose land they live on, support tribal sovereignty (a nation's right to govern itself), and listen to Native people about their own history."
    ] },
    next: "vincent"
  },

  land_quiet: {
    chapter: 5, map: "fort", mood: "city", when: "Spring 1981", where: "Fort Snelling, Minnesota", topic: "Settler colonialism",
    lines: [
      { who: "narrator", text: "You don't ask your question." },
      { who: "narrator", text: "On the bus home you look out at the frozen river. Your family got pushed off its land. Now you're living on land that got taken from somebody else." }
    ],
    note: { title: "Two histories, one place", text: [
      "The war that made the Hmong refugees and the taking of Dakota land are different histories. They meet in places like St. Paul, where both communities live today."
    ] },
    next: "vincent"
  },

  vincent: {
    chapter: 5, map: "stpaul", mood: "night", when: "Spring 1983", where: "Your apartment, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "cousin",   text: "Did you hear about Vincent Chin? Chinese American guy in Detroit." },
      { who: "cousin",   text: "Two autoworkers beat him to death with a baseball bat. They were mad at Japan about car jobs, and they thought he was Japanese." },
      { who: "cousin",   text: "The judge gave them probation and a three-thousand-dollar fine. They didn't go to jail at all." },
      { who: "cousin",   text: "Asian Americans everywhere are protesting. There's a meeting tonight. Some of the people who started the Yellow Power movement in the sixties are going to be there." },
      { who: "father",   text: "Don't go making trouble. We're guests in this country." }
    ],
    note: { title: "Vincent Chin", text: [
      "In June 1982, Vincent Chin was beaten to death in Detroit by two white autoworkers. At the time, many Americans blamed Japanese car companies for lost jobs.",
      "In 1983, the judge sentenced the killers to three years of probation and fines of about $3,000. Chinese, Japanese, Korean, Filipino and other Asian Americans organized protests together across the country. Many people see it as the start of a new wave of Asian American civil rights activism."
    ] },
    choices: [
      { label: "Go to the meeting", to: "rally", set: ["joined"], default: true },
      { label: "Stay home", to: "home_quiet" }
    ]
  },

  rally: {
    chapter: 5, map: "basement", mood: "rally", when: "Spring 1983", where: "A church basement, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "narrator",  text: "The church basement is packed. You're the youngest one there." },
      { who: "organizer", text: "During World War Two, the government locked up my whole family in a camp. Just because we were Japanese." },
      { who: "organizer", text: "Back in 1968 we got tired of being called “Oriental.” We picked our own name, Asian American, and we marched with Black, Latino and Native students." },
      { who: "organizer", text: "They call us the “model minority” so we'll stay quiet and so other people of color will resent us. Well, we're done being quiet." },
      { who: "narrator",  text: "You didn't know other Asian Americans had been through stuff like this. You stay until they start stacking the chairs." }
    ],
    note: { title: "Yellow Power", text: [
      "In 1968, students at UC Berkeley formed the Asian American Political Alliance and popularized the term “Asian American” to replace “Oriental.” Inspired by the Black Power movement, they called their movement Yellow Power.",
      "In 1968 and 1969, Asian American students joined Black, Latino and Native students in the Third World Liberation Front strikes at San Francisco State and UC Berkeley. The strikes led to the first college of Ethnic Studies in the country.",
      "At a rally in Oakland in the late 1960s, Asian American activists held a sign that read “Yellow Peril supports Black Power.” During World War Two, about 120,000 Japanese Americans were forced into prison camps."
    ] },
    next: "model"
  },

  home_quiet: {
    chapter: 5, map: "stpaul", mood: "night", when: "Spring 1983", where: "Your apartment, St. Paul", topic: "Yellow Power",
    lines: [
      { who: "narrator", text: "You stay home. Your father says it's safer, and maybe he's right." },
      { who: "narrator", text: "You keep the flyer, though. You fold it up small and stick it in your notebook." }
    ],
    note: { title: "Why some families stayed quiet", text: [
      "Many refugee parents had survived war and persecution, so they taught their kids to keep their heads down. Speaking up felt dangerous. Many of their children grew up to be activists."
    ] },
    next: "model"
  },

  model: {
    chapter: 5, map: "classroom", mood: "city", when: "Fall 1983", where: "Your high school, St. Paul", topic: "Model minority",
    lines: [
      { who: "teacher",  text: "Look at these test scores. Our Asian students work hard and never complain. Some of you could learn something from them." },
      { who: "marcus",   text: "Oh, so now we're the problem?" },
      { who: "narrator", text: "Everybody in class turns to look at you." },
      { who: "narrator", text: "Your teacher doesn't know your father hasn't found a job in three years, or that your family is on welfare, or that you stay up past midnight translating letters for your parents." }
    ],
    note: { title: "The model minority myth", text: [
      "The term “model minority” took off in 1966, when a New York Times Magazine article held up Japanese Americans as a success story. Politicians used the idea to say that Black Americans and other groups just needed to work harder, which made racism sound like it wasn't the problem.",
      "The myth treats very different groups as if they were the same. In the 1990 census, more than half of Hmong Americans lived below the poverty line. Today Hmong, Lao and Cambodian Americans still have some of the lowest college graduation rates of any Asian American group.",
      "The myth also makes struggling Asian American students invisible, because people assume they're fine."
    ] },
    choices: [
      { label: "Speak up", to: "model_speak", set: ["spoke"] },
      { label: "Smile and say nothing", to: "model_quiet", default: true }
    ]
  },

  model_speak: {
    chapter: 5, map: "classroom", mood: "city", when: "Fall 1983", where: "Your high school, St. Paul", topic: "Model minority",
    lines: [
      { who: "narrator", text: "You stand up. Your voice is shaking." },
      { who: "narrator", text: "“That's not fair. My family's struggling too. And don't use me to make Marcus look bad.”" },
      { who: "teacher",  text: "I... I meant that as a compliment." },
      { who: "marcus",   text: "Thanks. For real." },
      { who: "narrator", text: "After class, you and Marcus end up talking in the hallway until the late bell." }
    ],
    note: { title: "A wedge", text: [
      "Critics call the model minority myth a “racial wedge”: it praises one group so that another group gets blamed. Speaking up against it is one way Asian Americans show solidarity with Black Americans."
    ] },
    next: "finale"
  },

  model_quiet: {
    chapter: 5, map: "classroom", mood: "city", when: "Fall 1983", where: "Your high school, St. Paul", topic: "Model minority",
    lines: [
      { who: "narrator", text: "You smile and look down at your desk. It's easier that way." },
      { who: "narrator", text: "Marcus stops sitting near you after that. You wish you'd said something." }
    ],
    note: { title: "The cost of silence", text: [
      "The myth pressures Asian American students to stay quiet about their struggles, and it can make other students resent them. Neither group chose it."
    ] },
    next: "finale"
  },

  /* ================= ENDINGS ================= */

  finale: {
    chapter: 5, map: "stpaul", mood: "dawn", when: "Years later", where: "St. Paul, Minnesota", ending: "Where You’re From",
    lines: [
      { who: "narrator", text: "Years later, you're raising your own kids in St. Paul." },
      { who: "narrator", text: "Your mother's story cloth hangs in your living room. Your kids like to find the tiny people crossing the river.", if: "cloth" },
      { who: "narrator", text: "Every Hmong New Year, your father still sets out food for Uncle Tou.", if: "lostTou" },
      { who: "narrator", text: "You make sure your kids know they live on Dakota land, and what happened to the Dakota here.", if: "listened" },
      { who: "narrator", text: "You never stopped going to those meetings. These days you're the one running them.", if: "joined" },
      { who: "narrator", text: "You became a teacher. Every year, you tell your students the truth about the “model minority” myth.", if: "spoke" },
      { who: "narrator", text: "Sometimes you still think about that day in class and what you should have said.", if: "!spoke" },
      { who: "narrator", text: "When people ask where you're from, you don't have a short answer. You tell them about Laos, the river, the camp, and St. Paul." }
    ],
    note: { title: "Hmong Americans today", text: [
      "More than 300,000 Hmong Americans live in the United States today. The largest communities are in Minnesota, California and Wisconsin.",
      "Hmong Americans have been elected to state legislatures, city councils and school boards. Many families are still dealing with poverty and the trauma of war."
    ] }
  },

  end_france: {
    chapter: 4, map: "stpaul", mood: "city", when: "1980", where: "Paris, France", ending: "A New Language",
    lines: [
      { who: "narrator", text: "Your cousin picks you up at the airport in Paris. He brought winter coats, and they're all too big." },
      { who: "narrator", text: "All the English you learned in the camp doesn't help here. You have to start over with French.", if: "english" },
      { who: "narrator", text: "You start school and learn French. That's your third language, and you're only fifteen.", if: "!english" },
      { who: "narrator", text: "In history class you find out Laos used to be a French colony. Now you live in France. That feels weird." },
      { who: "narrator", text: "Every year you write to the camp to ask about Uncle Tou. They never have any news.", if: "lostTou" }
    ],
    note: { title: "From colony to refuge", text: [
      "France ruled Laos as a colony from 1893 to 1953. After 1975, France accepted thousands of refugees from Laos. Some Hmong families were sent to French Guiana in South America to farm, and that community is still there today."
    ] }
  },

  end_wait: {
    chapter: 4, map: "camp", mood: "camp", when: "1980 to 1992", where: "Ban Vinai", ending: "Waiting",
    lines: [
      { who: "narrator", text: "You tell the interviewer you're staying. Over the next few years, your neighbors leave for America one family at a time." },
      { who: "narrator", text: "Grandmother dies in the camp in 1986. She never gets to go home to the mountains." },
      { who: "narrator", text: "Ban Vinai closes in 1992. You're an adult now, and you still don't know where home is supposed to be." }
    ],
    note: { title: "The ones who waited", text: [
      "When Ban Vinai closed in 1992, some refugees returned to Laos and thousands moved to a Buddhist temple called Wat Tham Krabok.",
      "In 2004, the United States agreed to resettle about 15,000 Hmong from Wat Tham Krabok, almost thirty years after the war ended."
    ] }
  },

  end_seminar: {
    chapter: 1, map: "village", mood: "night", when: "1975 to 1980", where: "Your village", ending: "Left Behind",
    lines: [
      { who: "narrator", text: "Your father walks down the mountain with the other men on the list. He says he'll be back before the rice harvest." },
      { who: "narrator", text: "You get two letters from him the first year. After that, nothing." },
      { who: "narrator", text: "You're ten, and now your family depends on you. Years later you and your mother make it across the Mekong, but you never find out what happened to your father." }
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
      "say 2",
      "say 3"
    ],
    note: { title: "What seminar meant", text: [
      "Prisoners in the re-education camps did forced labor without enough food or medicine, cut off from their families. Some were released after many years. Others died there, and their families were never told."
    ] }
  },

  end_captured: {
    chapter: 2, map: "jungle", mood: "night", when: "1975", where: "On the trail", ending: "Caught",
    lines: [
      { who: "narrator", text: "Soldiers surround your family before you can run. They tie your father's hands and march everyone back the way you came." },
      { who: "narrator", text: "Your father gets sent to a re-education camp. The rest of you go home, and soldiers come by every week to check on you." },
      { who: "narrator", text: "Two years later, you and your mother try to escape again." }
    ],
    note: { title: "Trying again", text: [
      "Many families were caught the first time. Some tried two or three times before they reached Thailand. Others never got another chance."
    ] }
  },

  end_jungle: {
    chapter: 2, map: "jungle", mood: "rain", when: "1975 and after", where: "Phou Bia", ending: "The Mountains",
    lines: [
      { who: "narrator", text: "Your family stays with the Chao Fa. You learn to walk without making noise and to cook without making smoke." },
      { who: "narrator", text: "You're fighting for your home. But more soldiers keep coming, and every year there are fewer of you." },
      { who: "narrator", text: "Decades later you're still hiding in these mountains, and most people outside Laos don't even know you're there." }
    ],
    note: { title: "The jungle groups", text: [
      "Small groups of Hmong resisters and their children lived in hiding in Laos for decades, short of food and medicine and under attack by the military. Journalists and human rights groups reported on them into the 2000s."
    ] }
  }
};

var DISCUSSION = [
  { topic: "Refugees", q: "Which choice was hardest for you? Did any choice feel like there was no good option?" },
  { topic: "Settler colonialism", q: "The Hmong family lost their land, and then settled on land taken from the Dakota. How can both of those things be true at the same time?" },
  { topic: "Model minority", q: "The teacher called it a compliment. Who did it actually hurt, and how?" },
  { topic: "Yellow Power", q: "Why do you think Asian Americans from different countries decided to organize together after Vincent Chin's death?" }
];

var SOURCES = [
  "Kao Kalia Yang, The Latehomecomer: A Hmong Family Memoir (2008)",
  "Anne Fadiman, The Spirit Catches You and You Fall Down (1997)",
  "Keith Quincy, Harvesting Pa Chay's Wheat: The Hmong and America's Secret War in Laos (2000)",
  "Lynellyn D. Long, Ban Vinai: The Refugee Camp (1993)",
  "Minnesota Historical Society, “The U.S.–Dakota War of 1862” (usdakotawar.org)",
  "Candace Fujikane and Jonathan Okamura, eds., Asian Settler Colonialism (2008)",
  "Karen Ishizuka, Serve the People: Making Asian America in the Long Sixties (2016)",
  "Ellen D. Wu, The Color of Success: Asian Americans and the Origins of the Model Minority (2014)",
  "Who Killed Vincent Chin? (documentary, 1987)"
];
