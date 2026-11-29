# Across the Mekong

A top-down pixel-art story game about a Hmong family who leave Laos in 1975 and start over in St. Paul, Minnesota.
Made by Caleb (voice actor), Aminah (narrator), Suagao (script) and Princeton (code).

## Play it

**Online:** https://soverignsunless.github.io/Mekong/

**From the files:** open `index.html` in any browser (Chrome, Edge, Firefox, Safari). Nothing to install, and it works offline.
Keep the whole folder together: the game needs `story.js` and the `js` folder next to `index.html`.

| Keyboard | Phone / tablet | Does |
| --- | --- | --- |
| Arrow keys / WASD | D-pad | Walk |
| Z / Enter | A | Talk, look, next line |
| X / Esc | B | Menu |
| H | i button | The real history for this scene |

If it runs slowly on a Chromebook: Menu, Settings, Visual effects: Off.

## What's in this folder

| File | What it is | Who edits it |
| --- | --- | --- |
| `story.js` | Every line, choice, history note, and how each scene is staged | Suagao (script) |
| `js/maps.js` | The maps, drawn as grids of letters | Princeton |
| `js/sprites.js` | Colors, characters and tile art, all drawn in code | Princeton |
| `js/engine.js` | Walking, camera, cutscenes, dialogue, menus, effects | Princeton |
| `js/font.js` | The game's pixel font (made by `tools/build_font.py`, don't edit by hand) | |
| `tools/build_font.py` | Draws each letter of the font; run it after changing a letter | |
| `script.html` | Recording script: every line, who reads it, and its audio file name | Caleb, Aminah |
| `audio/` | Voice recordings go here | Caleb, Aminah |
| `classic.html` | The older Netflix-style version | |

## Adding to the game

### Change or add lines (no coding)
Everything the player reads is in `story.js`. The notes at the top of that file explain every field.
Add new lines at the **end** of a scene's `lines` list, so existing audio file names don't shift.

### Add a new scene
Copy an existing scene in `story.js`, give it a new name, and point a choice at it with `to: "your_scene_name"`.
Each scene says which `map` it happens on, where everyone starts (`cast`) and what happens (`steps`), for example:

```js
steps: [
  "fade in",
  "say 1",
  "father walks to 13,12",
  "camera pans to 13,15",
  "free walk until player reaches 14,10: Go sit by the fire.",
  "say 2-4"
]
```

Coordinates are `column,row` on the map, counting from 0 at the top-left.
If a scene uses a map that doesn't exist yet, the game shows a "To be continued" screen instead of breaking.

### Add a new map
Add an entry to `MAPS` in `js/maps.js`. Each map is a list of equal-length rows; each letter is one 16x16 tile.
The tile letters are listed at the top of that file. To make a new kind of tile:
1. Draw it in `TILE_DRAW` in `js/sprites.js`.
2. If people can't walk through it, add its letter to `TILE_INFO.solid` in `js/maps.js`.

### Add a new character
1. Add them to `CAST` in `story.js` (their name in the dialogue box, and who voices them).
2. Give them a look in `LOOKS` in `js/sprites.js`: hair style, skin, clothes and colors. Walk animations are made automatically.

### Add voice recordings
Name each file `<scene>-<line number>.mp3` (for example `village-4.mp3`), put it in `audio/`,
and set `AUDIO.enabled = true` in `story.js`. `script.html` lists every file name. Missing files just fall back to text.

### Change a letter in the font
Edit the letter's grid in `tools/build_font.py`, then run `python3 tools/build_font.py` (needs `pip install fonttools`).

## Publishing
Every change on the `main` branch is published to the link above automatically (see `.github/workflows/pages.yml`).
It usually takes a minute or two. You can watch it under the repo's **Actions** tab.

## Checking your changes
Open `index.html` and play through the part you changed. If something doesn't happen, open the browser console
(F12): a step the game doesn't understand is reported there as "Story step not understood".

## What's built so far
- Chapter 1, the village: fully playable, including the "Left Behind" ending.
- Coming next: the airfield, jungle trail and Mekong crossing (chapters 1 to 3), then the camp and America.
