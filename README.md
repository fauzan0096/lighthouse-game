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
| Awaaz (bolne wala) | Settings mein toggle | — |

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
- **Living gaon (GTA-style):** aadmi, aurtein, bachche aur budhe apne raste par chalte hain —
  asli walk-cycle, ruk kar saans lena, paas aane par tumhari taraf munh ghumana. Saath mein
  murgiyan, gaay, sookhti machhli, kapde ki rassi, barrels aur nariyal ke ped (instanced — ek
  draw call). Har ped/insaan ke neeche contact shadow, isliye zameen par chipke lagte hain.
- Coconut palms: curved trunk + 9 patte per ped, poora grove sirf 3 draw call mein
- Post-processing: bloom + colour grade + vignette + grain
- **Environment reflections:** har mausam ka apna procedural sky-box (canvas gradient + sooraj/chaand),
  PMREM se environment map banta hai aur samundar, peetal, lantern glass aur wet zameen usme
  reflect karte hain. Koi HDRI file nahi — sab code se. (Technique apne three-playground repo se.)
- **Rim light + physical materials:** tower ke peeche thandi rim light (3D depth), aur peetal/glass
  ke liye MeshPhysicalMaterial (clearcoat) — lamp aur lens ab asli kaanch-jaisa lagta hai.
- Seagulls din ke mission mein tower ke chaaron taraf udte hain; lamp jalne par uske andar
  dhool ke kan roshni mein tairte hain.
- Music: code se bana score — D-minor pad + bass + ek yaad reh jaane wali 4-bar dhun,
  halki arpeggio aur kabhi-kabhi ek bell. Reverb ke saath, mission ke mausam aur tension ke
  hisaab se khulta/bharta hai; dialogue ke waqt khud dheema ho jata hai.
- Sound: sab kuch WebAudio se bana hai (barish, hawa, samundar, piano, dhadkan, signal, foghorn) —
  koi audio file nahi. Barish ki awaaz ab band-passed aur dheemi hai, aur master pe compressor
  hai taaki kuch bhi "phata" na lage.
- **Mission ke baad:** har chapter poora hone par "Mission poora" card aata hai — stats ke saath —
  aur do raaste: **Agla mission →** ya **Yahin ruko**. Ruk gaye to upar ka "Agla mission" chip
  hamesha maujood rehta hai, jab chaaho next level shuru karo.
- Gaon ke naye log: **Gauri** (chhoti bachchi jo lighthouse ki chappal-wali kahani sunati hai),
  **Kalu** (bakri jo sab kuch kha jaati hai) aur **Raghav ke saath chai** — mazaak, thodi dar,
  aur thoda sukoon, sab ek jagah.
- **Voice narration:** sirf **dialogue** bolta hai (NPC ki baat-cheet) — device ki apni awaaz (speechSynthesis) se. Hindi voice ho to Devanagari, warna Hinglish en-IN voice se. Baaki sab (chitthi, brief, hint, ending) chup rehta hai. Settings mein on/off.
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
src/audio.js      procedural sound engine + score
src/voice.js       device ki Hindi awaaz se narration
src/materials.js  textures (glow, mist, cloud) code se
vendor/           three.js + post-processing (self-contained)
```

## Credits

Story, design, script, art aur sound — sab is repo ke andar, code se bana hua. Koi third-party
asset ya audio file use nahi hui.
