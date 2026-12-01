# Roshni — The Last Lighthouse

Ek 3D narrative-exploration game: Meera apne dadaji ka purana lighthouse bechne aati hai,
aur wahan use aisi chitthiyan milti hain jo pachaas saal purane ek saazish ka sach kholti hain.

**5 missions · 3 endings · 1 raaz.** Koi combat nahi — sirf dhundh, barish, roshni, log, aur sach.

## Khelna

Game browser mein chalta hai (WebGL). `index.html` kholo ya FreeMilk ke **Run** button se preview kholo.

### Controls

| Kaam | Phone | Desktop |
| --- | --- | --- |
| Chalna | screen ke LEFT hisse pe drag | W A S D |
| Ghoomna | RIGHT hisse pe drag | mouse drag |
| Dekho / interact | neeche bada **Dekho** button | E |
| Torch | **Torch** | F |
| Chhupna (stealth) | **Chhupo** | C |
| Chitthiyan | **Chitthiyan** | J |
| Kaam (quests) | **Kaam** | Q |
| Naksha | minimap tap / **◎** | M |
| Madad / Settings | **?** / **⚙** | Esc (band karo) |

Phone ko landscape nahi ghoomana padta — game khud 90° ghoom kar landscape mein rehta hai.

## Story

| Mission | Din / Raat | Mausam | Kya karna hai |
| --- | --- | --- | --- |
| 1 · Aakhri Roshni | Raat 1 · 8:40 PM | Tez barish | Chitthi padho, 3 spark plug dhundo, generator theek karo, roshni jalao |
| 2 · Samundar Ka Raaz | Din 2 · 6:10 AM | Dhundh | Teen buzurgon se milo, diary lo |
| 3 · Dhokha | Raat 3 · 11:50 PM | Toofan | Sundar ke ghar se 3 cheezein churao — roshni se chhup ke |
| 4 · Aakhri Lighthouse | Raat 4 · 2:20 AM | Samundar | Paanch lighthouses sahi kram mein jalao |
| 5 · Nayi Roshni | Subah 5 · 5:55 AM | Saaf subah | Museum, chaalis naam, teen chhote kaam, aur ghanti — **3 endings** |

Har mission ka apna mausam hai: barish, dhundh, toofan, samundar aur saaf subah —
raushni, fog, barish aur aawaz sab mission ke hisaab se badalte hain.

## Tech

- **three.js** (local `vendor/` — koi CDN nahi), plain ES modules, koi build step nahi
- Procedural 3D: island, lighthouse, gaon, samundar, barish, baadal, mist
- Post-processing: bloom + colour grade + vignette + grain
- Sound: sab kuch WebAudio se bana hai (barish, hawa, samundar, piano, dhadkan, signal) — koi audio file nahi
- GTA-style minimap: aap kahan ho, kahan jana hai, kitna door hai

## Files

```
index.html        HUD, cards, minimap, start screen
style.css         saara look (landscape stage, HUD, cards)
src/main.js       renderer, input, camera, minimap, loop
src/game.js       missions, puzzles, story flow, hotspots, map data
src/world.js      main island: lighthouse, gaon, samundar, mausam
src/areas.js      interiors: Sundar ka ghar, paanchva island, museum
src/story.js      chitthiyan, dialogues, missions, endings, text
src/ui.js         HUD/cards/map/minimap/settings/endings UI
src/audio.js      procedural sound engine
src/materials.js  textures (glow, mist, cloud) code se
vendor/           three.js + post-processing (self-contained)
```

## Credits

Story, design, script, art aur sound — sab is repo ke andar, code se bana hua. Koi third-party
asset ya audio file use nahi hui.
