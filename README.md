# Across the Mekong
Made by Caleb and Treasure (voice actors), Aminah (narrator), Suagao (script) and Princeton (code).

Our ethnic studies final project. It's a story game for 9th graders about a Hmong family who escape Laos in 1975 and end up in St. Paul. It covers three ideas from class:

- **Refugee knowledges** (Week 11)
- **Settlers of color** (Week 12)
- **Yellow Power / the Asian American Movement** (Week 10)

## Play
Online: https://soverignsunless.github.io/Mekong/

Or download the repo and open `index.html` in a browser. Keep all the files together.

| Keyboard | Phone | What it does |
| --- | --- | --- |
| Arrows / WASD | D-pad | Walk |
| Z / Enter | A | Talk, look, next line |
| X / Esc | B | Menu |
| H | i | Real history for the scene |

If it's slow on a Chromebook, go to Menu > Settings > Visual effects: Off.

## Files
- `story.js` - all the dialogue, choices and history notes (instructions at the top)
- `js/maps.js` - the maps
- `js/sprites.js` - characters, tiles and colors
- `js/engine.js` - how the game runs
- `js/font.js` - the pixel font (made by `tools/build_font.py`)
- `script.html` - recording script for voice lines
- `classic.html` - our older version of the game
- `playground/` - a place to practice code. The game doesn't use it.

## Adding stuff
- **Lines:** edit `story.js`. Each scene says which map it's on, who's there and what happens.
- **Maps:** add one to `js/maps.js`. Each letter is one tile (the key is at the top of the file).
- **Characters:** add them to `CAST` in `story.js` and give them a look in `LOOKS` in `js/sprites.js`.
- **Voice lines:** save MP3s in `audio/` with the names from `script.html`, then set `AUDIO.enabled = true` in `story.js`.

If a scene's map isn't made yet, the game shows "To be continued". If a cutscene step has a typo, it shows up in the browser console (F12).

## Publishing
Anything pushed to `main` goes live at the link above in a minute or two. You can check it in the Actions tab.

## What's done
- Chapters 1-3 are playable: the village, the airfield, the jungle and the Mekong crossing.
- Endings you can reach so far: Left Behind, Caught, The Mountains.
- Still to build: the camp (Ban Vinai) and the America maps.
