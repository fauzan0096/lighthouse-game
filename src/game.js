import * as THREE from 'three';
import { LETTERS, DIALOGUES, CHAPTERS, MISSIONS, PUZZLES, TOWERS, QUESTS, ENDINGS, QUIPS, objectiveFor } from './story.js';
import { softGlow } from './materials.js';

export function createGame(ctx) {
  const { scene, camera, player, refs, areas, audio, ui } = ctx;
  const P = refs.positions;
  const A = areas.positions;
  const glowTex = softGlow(96);

  const state = {
    chapter: 1,
    started: false,
    letters: [],
    risk: 0,
    towerStep: 0,
    ending: null,
    flags: {
      readLetter1: false,
      fuses: 0,
      powerOn: false,
      lampLit: false,
      raghav: false,
      lakshmi: false,
      baban: false,
      diary: false,
      enteredSundar: false,
      docs: 0,
      decoded: false,
      boatTaken: false,
      towers: 0,
      letter4: false,
      museumOpen: false,
      letter5: false,
      arunFound: false,
      pipeFound: false,
      oilFound: false,
      arunDone: false,
      pipeDone: false,
      oilDone: false,
      gauri: false,
      chai: false,
    },
  };

  const hotspots = [];
  let current = null;
  let pendingNext = null;

  /* ---------------------------------------------------------------- */
  /* helpers                                                           */
  /* ---------------------------------------------------------------- */
  function finishLevel(data, nextFn, stayLine) {
    pendingNext = { data, nextFn, stayLine };
    ui.nextMission(data.nextLabel);
    const goNext = () => {
      pendingNext = null;
      ui.nextMission(null);
      nextFn();
    };
    ui.levelComplete(data, goNext, () => {
      if (stayLine) say(stayLine, 4600);
      ui.toast('Agla mission — upar ka button dabao, jab chaaho.');
    });
  }

  function showNext() {
    if (!pendingNext) return;
    finishLevel(pendingNext.data, pendingNext.nextFn, pendingNext.stayLine);
  }

  function refresh() {
    const m = MISSIONS[state.chapter] || MISSIONS[1];
    ui.objective(objectiveFor(state));
    ui.chapter(`${m.day} · ${CHAPTERS[state.chapter].title}`);
    ui.weather(`${m.time} · ${m.weather}`);
  }

  function openLetter(id, after) {
    const L = LETTERS[id];
    if (!L) return;
    if (!state.letters.includes(id)) state.letters.push(id);
    audio.page();
    ui.overlay({
      title: L.title,
      paragraphs: L.paragraphs,
      onClose: () => { if (after) after(); },
      actions: [{ label: 'Band karo', onClick: () => ui.closeOverlay() }],
    });
  }

  function runLines(name, lines, onDone) {
    let i = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (onDone) onDone();
    };
    const step = () => {
      if (i >= lines.length) {
        ui.closeOverlay();
        finish();
        return;
      }
      const line = lines[i];
      i += 1;
      ui.overlay({
        title: name,
        paragraphs: [line],
        dialogue: true,
        onClose: finish,
        actions: [{ label: i >= lines.length ? 'Theek hai' : 'Aage', onClick: step }],
      });
    };
    step();
  }

  function runDialogue(key, onDone) {
    const d = DIALOGUES[key];
    if (!d) { if (onDone) onDone(); return; }
    runLines(d.name, d.lines, onDone);
  }

  function say(text, ms) { ui.say(text, ms); }

  function toast(text) { ui.toast(text); }

  function go(area, pos, yaw, pitch) {
    ctx.teleport({ area, pos, yaw, pitch });
  }

  /* ---------------------------------------------------------------- */
  /* chapter starts                                                    */
  /* ---------------------------------------------------------------- */
  function enterChapter(n) {
    state.chapter = n;
    state.risk = 0;
    pendingNext = null;
    ui.nextMission(null);
    ui.risk(null);
    refresh();
    const meta = CHAPTERS[n];
    const mission = MISSIONS[n];
    if (refs.setMood) refs.setMood(mission.mood);
    audio.setRain(mission.mood === 'storm' ? 1 : mission.mood === 'dusk' ? 0.6 : mission.mood === 'night' ? 0.3 : 0);

    const place = () => {
      if (n === 1) {
        go('main', new THREE.Vector3(2, 0, 46), 0, 0);
        say('Durgapur. Barish, aur wahi lighthouse — jaise maine chhoda tha.', 5200);
        setTimeout(() => say('Andar jao. Dadaji ki chitthi desk pe hai.', 4800), 5600);
      } else if (n === 2) {
        go('main', new THREE.Vector3(-6, 0, -2), -0.8, 0);
        say('Subah. Dhundh. Koi roshni nahi — sirf Sundar ke ghar mein.', 5200);
        setTimeout(() => say('Gaon walon se milo. Upne teer (▲) follow karo.', 5200), 6000);
      } else if (n === 3) {
        go('main', new THREE.Vector3(-16, 0, 25), 1.18, 0);
        audio.heartbeat(3);
        say('Raat. Toofan. Sundar ka ghar — darwaza khula hai.', 5000);
        setTimeout(() => say('Teen cheezein churani hain. Roshni se chhup ke.', 5200), 5600);
      } else if (n === 4) {
        go('main', new THREE.Vector3(6, 0, 79), Math.PI, 0);
        say('Boat. Paanchva lighthouse samundar ke us paar.', 5200);
        setTimeout(() => say('Paanch towers, sahi kram mein. Naksha yaad rakhna.', 5200), 6000);
      } else if (n === 5) {
        go('main', new THREE.Vector3(0.2, 0, 2.0), 1.3, 0);
        refs.lampPower = 1;
        state.flags.lampLit = true;
        say('Subah. Lighthouse jal raha hai — aur peeche ek kamra hai jise maine kabhi nahi dekha.', 5600);
      }
    };

    ui.titleCard({
      eyebrow: `${mission.day} · ${mission.time} · ${mission.weather}`,
      title: meta.title,
      sub: meta.sub,
    }, () => {
      setTimeout(() => ui.mission(mission, place), 250);
    });
  }

  /* ---------------------------------------------------------------- */
  /* chapter 1                                                         */
  /* ---------------------------------------------------------------- */
  function selectFuse(key, label) {
    if (state.flags.fuses >= 3) return;
    state.flags.fuses += 1;
    const mesh = refs.fuses[key];
    if (mesh) mesh.visible = false;
    audio.note(392.0, 1.6, 0.12);
    audio.clunk();
    toast(`Spark plug mila — ${label} (${state.flags.fuses}/3)`);
    say(QUIPS.fuse[Math.min(state.flags.fuses, QUIPS.fuse.length) - 1], 4200);
    refresh();
  }

  function openFusePuzzle() {
    const dials = [0, 0, 0];
    const wrap = document.createElement('div');
    const row = document.createElement('div');
    row.className = 'dials';
    for (let i = 0; i < 3; i++) {
      const col = document.createElement('div');
      col.className = 'dial';
      const up = document.createElement('button');
      up.className = 'dialBtn';
      up.textContent = '▲';
      const val = document.createElement('div');
      val.className = 'dialVal';
      val.textContent = '0';
      const down = document.createElement('button');
      down.className = 'dialBtn';
      down.textContent = '▼';
      up.addEventListener('click', () => { dials[i] = (dials[i] + 1) % 6; val.textContent = String(dials[i]); audio.click(); });
      down.addEventListener('click', () => { dials[i] = (dials[i] + 5) % 6; val.textContent = String(dials[i]); audio.click(); });
      col.appendChild(up);
      col.appendChild(val);
      col.appendChild(down);
      row.appendChild(col);
    }
    wrap.appendChild(row);
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'Dadaji ki chitthi: "chaalis, shoonya, ek."';
    wrap.appendChild(hint);

    ui.overlay({
      title: 'Generator · Taala',
      node: wrap,
      actions: [
        {
          label: 'Lock lagao',
          onClick: () => {
            if (dials[0] === PUZZLES.generator[0] && dials[1] === PUZZLES.generator[1] && dials[2] === PUZZLES.generator[2]) {
              ui.closeOverlay();
              powerOn();
            } else {
              audio.buzz();
              hint.textContent = 'Lock garajta hai… phir se socho. (chaalis, shoonya, ek)';
              say(QUIPS.wrongCode[Math.floor(Math.random() * QUIPS.wrongCode.length)], 3600);
              ctx.lightning();
            }
          },
        },
        { label: 'Wapas', onClick: () => ui.closeOverlay() },
      ],
    });
  }

  function powerOn() {
    state.flags.powerOn = true;
    refs.lampPower = 0.35;
    refresh();
    audio.clunk();
    audio.chord([130.81, 164.81, 196.0]);
    say('Generator garaj raha hai. Upar lamp ka raasta khul gaya.', 5000);
    setTimeout(() => say('Lighthouse ke andar se seedhi chadho.', 4500), 5200);
  }

  function climbTower() {
    ctx.fadeTo(() => {
      player.surface = 'tower';
      player.pos.set(0, refs.deckY + ctx.EYE, 3.0);
      player.yaw = 0;
      player.pitch = 0.02;
      say(state.flags.powerOn ? 'Lamp. Aur neeche… pura gaon andhere mein.' : 'Lamp bujha hua hai. Pehle neeche generator.', 5200);
    });
  }

  function descendTower() {
    ctx.fadeTo(() => {
      player.surface = 'ground';
      player.pos.set(0, ctx.groundHeight(0, 7.6) + ctx.EYE, 7.6);
      player.yaw = Math.PI;
      player.pitch = 0;
    });
  }

  function pullLever() {
    if (state.flags.lampLit) return;
    if (!state.flags.powerOn) {
      ui.overlay({
        title: 'Lantern room',
        paragraphs: ['Lamp mein roshni nahi hai. Generator band hai.', 'Chitthi yaad karo: chaalis, shoonya, ek — 4 · 0 · 1.'],
        actions: [{ label: 'Theek hai', onClick: () => ui.closeOverlay() }],
      });
      return;
    }
    state.flags.lampLit = true;
    refs.lampPower = 1;
    refresh();
    audio.clunk();
    audio.chord([174.61, 220.0, 261.63, 349.23]);
    say('Roshni… pachaas saal baad.', 5200);
    setTimeout(() => { ctx.lightning(); say('Dur se koi signal de raha hai. Wo humein dekh raha hai.', 5200); }, 6000);
    setTimeout(() => { say('"Tum aakhri ho, Meera."', 6000); audio.whisper(); }, 12000);
    setTimeout(chapterOneEnd, 18000);
  }

  function chapterOneEnd() {
    finishLevel({
      index: 1,
      title: 'Chapter 1 · Aakhri Roshni',
      lines: [
        'Roshni jal gayi. Aur samundar se ek signal aaya — jo sirf tumhare liye tha.',
        'Raste mein Kalu bakri ne nayi torch ka button chaba liya. Ab wo bhi raazdaar hai.',
        'Dadaji ki chitthi ki aakhri line: "Ab gaon jao. Unse milo jo ab tak chup hain."',
      ],
      stats: [`Chitthiyan: ${state.letters.length}`, 'Generator: chalu', 'Roshni: jalti hui'],
      nextLabel: 'Agla mission · Samundar Ka Raaz →',
    }, () => enterChapter(2), 'Gaon wahin hai. Jab chaaho jao — roshni jal rahi hai.');
  }

  /* ---------------------------------------------------------------- */
  /* chapter 2                                                         */
  /* ---------------------------------------------------------------- */
  function talkTo(key) {
    const f = state.flags;
    if (state.chapter === 2) {
      if (key === 'raghav' && !f.diary && f.raghav && f.lakshmi && f.baban) {
        runDialogue('raghav_diary', () => {
          f.diary = true;
          refresh();
          openLetter('diary', chapterTwoEnd);
        });
        return;
      }
      if (f[key]) { runDialogue(key + '_again'); return; }
      runDialogue(key, () => {
        f[key] = true;
        refresh();
        audio.note(174.61, 2.4, 0.1);
        if (f.raghav && f.lakshmi && f.baban && !f.diary) say('Sab kuch chhupa rahe hain. Raghav kaka ke paas wapas jao.', 5600);
      });
      return;
    }
    // chapter 5 — side quests
    if (key === 'lakshmi' && f.arunFound && !f.arunDone) {
      runLines('Lakshmi Tai', [
        'Tumne… mera Arun dhoondh liya?',
        'Toh wo us list mein hai. Ek naam ki jagah, ek insaan ka naam.',
        'Pachaas saal main sirf "beta" keh sakti thi. Aaj main "Arun" keh sakti hoon.',
      ], () => { f.arunDone = true; refresh(); audio.shimmer(); toast('Lakshmi ko sukoon mila.'); });
      return;
    }
    if (key === 'baban' && f.pipeFound && !f.pipeDone) {
      runLines('Baban Mama', [
        'Ye… ye uska pipe hai. Kaath ka. Ek nishaan uski ungli ka aaj bhi hai.',
        'Main ise dekh ke roya nahi, bachi. Main bas dekhta raha.',
        'Ab jaanta hoon wo laut ke nahi aaya — par wo tha. Wo asli tha.',
      ], () => { f.babanPipe = true; f.pipeDone = true; refresh(); audio.shimmer(); toast('Baban ka saathi laut aaya.'); });
      return;
    }
    if (key === 'raghav' && f.oilFound && !f.oilDone) {
      runLines('Raghav Kaka', [
        'Tel laaye ho? Museum se?',
        'Aaj raat main bhai ka diya jalaunga. Pachaas saal baad.',
        'Tumhare dadaji ne mujhe kabhi bataya nahi. Par wo har saal is din darwaza band kar deta tha.',
      ], () => { f.oilDone = true; refresh(); audio.shimmer(); toast('Raghav ke ghar mein diya jala.'); });
      return;
    }
    runDialogue(key + '_again');
  }

  function chapterTwoEnd() {
    say('"S ne dhokha diya."', 5600);
    audio.whisper();
    setTimeout(() => {
      finishLevel({
        index: 2,
        title: 'Chapter 2 · Samundar Ka Raaz',
        lines: [
          'Diary ki aakhri line: "S ne dhokha diya." S — Sundar. Gaon ka sabse ameer aadmi, aur Dadaji ka sabse achha dost.',
          'Gauri ne kaha raat ko lighthouse mein chappal ki awaaz chalti hai. Tum bhi sun rahi thi — koi seedhi chadh raha tha.',
          'Aaj raat gaon mein sirf ek ghar ki roshni tez hai: Sundar ka. Wahi se sach nikalega.',
        ],
        stats: ['Teen buzurg: mile', `Chitthiyan: ${state.letters.length}`, 'Diary: mili'],
        nextLabel: 'Agla mission · Dhokha →',
      }, () => enterChapter(3), 'Ek raat aur. Sundar ka ghar abhi bhi jaag raha hai.');
    }, 5000);
  }

  /* ---------------------------------------------------------------- */
  /* chapter 3                                                         */
  /* ---------------------------------------------------------------- */
  function takeDoc(i) {
    if (state.flags.docs >= 3) return;
    state.flags.docs += 1;
    audio.page();
    audio.note(523.25, 1.2, 0.09);
    toast(`Document mila (${state.flags.docs}/3)`);
    if (i === 1) openLetter('letter3');
    if (i === 2) openLetter('naksha');
    refresh();
    if (state.flags.docs === 3 && !state.flags.decoded) {
      setTimeout(() => say('Teeno mil gaye. Ab khidki ke paas — purane signal decode karo.', 5200), 1600);
    }
  }

  function caughtBySundar() {
    state.risk = 0;
    ui.risk(0);
    audio.buzz();
    audio.heartbeat(2);
    ctx.fadeTo(() => {
      const e = areas.entries.sundar;
      player.pos.set(e.pos.x, areas.floors.sundar + ctx.EYE, e.pos.z);
      player.yaw = e.yaw;
      runDialogue('sundar_caught');
    });
  }

  function openSignalPuzzle() {
    const seq = PUZZLES.signal;
    let entered = [];
    const wrap = document.createElement('div');
    wrap.className = 'signalPuzzle';

    const track = document.createElement('div');
    track.className = 'signalTrack';
    seq.forEach(() => {
      const d = document.createElement('span');
      d.className = 'sigDot';
      track.appendChild(d);
    });
    wrap.appendChild(track);

    const lamp = document.createElement('div');
    lamp.className = 'signalLamp';
    wrap.appendChild(lamp);

    const input = document.createElement('div');
    input.className = 'signalInput';
    wrap.appendChild(input);

    const status = document.createElement('p');
    status.className = 'hint';
    status.textContent = 'Dadaji ka pattern. Dekho, phir dohrao.';
    wrap.appendChild(status);

    const timers = [];
    function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

    function play() {
      clearTimers();
      track.querySelectorAll('.sigDot').forEach((d) => d.classList.remove('on'));
      seq.forEach((kind, i) => {
        const t = i * 720;
        timers.push(setTimeout(() => {
          track.children[i].classList.add('on');
          lamp.classList.add('flash');
          audio.beep(kind === 'long' ? 660 : 880, kind === 'long' ? 0.36 : 0.14, 0.13);
          timers.push(setTimeout(() => {
            track.children[i].classList.remove('on');
            lamp.classList.remove('flash');
          }, kind === 'long' ? 420 : 220));
        }, t + 260));
      });
      timers.push(setTimeout(play, seq.length * 720 + 2400));
    }

    function renderInput() {
      input.innerHTML = '';
      entered.forEach((kind) => {
        const d = document.createElement('span');
        d.className = 'sigDot small';
        if (kind === 'long') d.classList.add('wide');
        input.appendChild(d);
      });
    }

    const buttons = document.createElement('div');
    buttons.className = 'signalBtns';
    [['Chhoti', 'short'], ['Lambi', 'long']].forEach(([label, kind]) => {
      const b = document.createElement('button');
      b.className = 'cardBtn';
      b.textContent = label;
      b.addEventListener('click', () => {
        if (entered.length >= seq.length) return;
        entered.push(kind);
        audio.beep(kind === 'long' ? 660 : 880, kind === 'long' ? 0.3 : 0.12, 0.12);
        renderInput();
        if (entered.length === seq.length) {
          const ok = seq.every((k, i) => k === entered[i]);
          if (ok) {
            clearTimers();
            audio.signalPattern(true);
            state.flags.decoded = true;
            refresh();
            status.textContent = 'Pattern sahi. Samundar ne tumhe pehchaan liya.';
            buttons.style.display = 'none';
            setTimeout(() => {
              ui.closeOverlay();
              sundarConfront();
            }, 1500);
          } else {
            audio.signalPattern(false);
            status.textContent = 'Galat pattern. Phir se suno.';
            entered = [];
            renderInput();
            clearTimers();
            setTimeout(play, 700);
          }
        }
      });
      buttons.appendChild(b);
    });
    wrap.appendChild(buttons);
    renderInput();

    ui.overlay({
      title: 'Light signal · purana pattern',
      node: wrap,
      onClose: clearTimers,
      actions: [{ label: 'Bahar niklo', onClick: () => ui.closeOverlay() }],
    });
    play();
  }

  function sundarConfront() {
    audio.heartbeat(3);
    runDialogue('sundar_confront', () => {
      ctx.fadeTo(() => {
        go('main', new THREE.Vector3(-16, 0, 27), 0.4, 0);
        audio.thunder();
        finishLevel({
          index: 3,
          title: 'Chapter 3 · Dhokha',
          lines: [
            'Tum bhaag nikli — par peeche se roshni gayi. Sundar ne lighthouse jalane ki koshish ki.',
            'Barish ne aag bujha di. Mausam, kam se kam, tumhara dost hai.',
            'Purani chitthi: "agar main mar gaya, to sach mere saath mat dabao — lighthouse #5 pe jao."',
          ],
          stats: [`Document: ${state.flags.docs}/3`, 'Signal: decode', 'Roshni: bachi'],
          nextLabel: 'Agla mission · Aakhri Lighthouse →',
        }, () => enterChapter(4), 'Saans lo. Phir boat. Sundar ab tumhe dhoondh raha hai.');
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* chapter 4                                                         */
  /* ---------------------------------------------------------------- */
  function setTower(index) {
    if (state.flags.towers >= 5) return;
    const symbol = TOWERS[index].symbol;
    const expected = PUZZLES.towerOrder[state.towerStep];
    if (symbol !== expected) {
      audio.signalPattern(false);
      audio.buzz();
      areas.towers.reset();
      state.towerStep = 0;
      state.flags.towers = 0;
      refresh();
      ui.toast('Galat kram — saari roshniyan bujh gayi.');
      say(QUIPS.wrongTower[Math.floor(Math.random() * QUIPS.wrongTower.length)], 3400);
      setTimeout(() => say('Naksha yaad karo: lahar, machhli, langar, chidiya, chaand.', 4400), 3600);
      return;
    }
    areas.towers.set(index, true);
    state.towerStep += 1;
    state.flags.towers = state.towerStep;
    refresh();
    audio.signalPattern(true);
    ui.toast(`${TOWERS[index].label} jal gaya (${state.towerStep}/5)`);
    if (state.towerStep === 5) {
      audio.shimmer();
      audio.chord([174.61, 220.0, 261.63, 349.23]);
      setTimeout(() => say('Paanch roshniyan. Samundar jaag gaya. Beech ke patthar pe jao.', 5600), 900);
      areas.towers.lightBeams = true;
    }
  }

  function plinthRead() {
    if (state.flags.towers < 5) {
      ui.overlay({
        title: 'Patthar',
        paragraphs: ['Patthar pe likha hai: "paanch roshniyan — tab sach."', 'Abhi ' + state.flags.towers + '/5 jal chuki hain.'],
        actions: [{ label: 'Theek hai', onClick: () => ui.closeOverlay() }],
      });
      return;
    }
    if (state.flags.letter4) {
      runLines('Patthar', ['Naam ab bhi wahi hain. Chaalis naam. Koi kam nahi hua.'], null);
      return;
    }
    state.flags.letter4 = true;
    openLetter('letter4', () => {
      setTimeout(() => {
        finishLevel({
          index: 4,
          title: 'Chapter 4 · Aakhri Lighthouse',
          lines: [
            'Paanch lighthouses ek saath jal rahe hain. Aur samundar ne jawab diya — do roshniyan, door se.',
            'Dadaji ka aakhri message: main use bacha nahi paya, par maine sach chhupaya nahi. Ab tum decide karo.',
            'Lighthouse ke andar, peeche ka kamra — jise Dadaji ne chupke se banaya tha. Waha uska aakhri kaam hai.',
          ],
          stats: ['Lighthouse: 5/5', 'Patthar: padha', `Chitthiyan: ${state.letters.length}`],
          nextLabel: 'Agla mission · Nayi Roshni →',
        }, () => enterChapter(5), 'Museum ka darwaza khula hai. Jab taiyaar ho.');
      }, 900);
    });
  }

  /* ---------------------------------------------------------------- */
  /* chapter 5 + endings                                               */
  /* ---------------------------------------------------------------- */
  function questDoneCount() {
    const f = state.flags;
    return [f.arunDone, f.pipeDone, f.oilDone].filter(Boolean).length;
  }

  function openEndingChoice() {
    if (!state.flags.letter5) {
      ui.overlay({
        title: 'Ghanti',
        paragraphs: ['Pehle museum padho — Dadaji ki aakhri chitthi mez pe hai.', 'Ghanti tabhi bajao jab tum sab jaanti ho.'],
        actions: [{ label: 'Theek hai', onClick: () => ui.closeOverlay() }],
      });
      return;
    }
    const done = questDoneCount();
    const actions = [
      {
        label: 'Sach sabke saamne rakho',
        onClick: () => { ui.closeOverlay(); finishEnding('truth'); },
      },
      {
        label: 'Chup raho — gaon ko bachao',
        onClick: () => { ui.closeOverlay(); finishEnding('silence'); },
      },
    ];
    if (done >= 2) {
      actions.splice(1, 0, {
        label: 'Beech ka raasta (bharosa)',
        onClick: () => { ui.closeOverlay(); finishEnding('middle'); },
      });
    }
    ui.overlay({
      title: 'Ghanti bajaao',
      paragraphs: [
        'Ghanti ki awaaz sun ke samundar chup ho jata hai.',
        done >= 2
          ? 'Tumne gaon walon ke chhote kaam kiye hain. Ab ek teesra raasta bhi khula hai.'
          : 'Agar tum gaon walon ka bharosa jeeto (unke chhote kaam karo), ek teesra raasta khulega.',
        'Yaad rakhna: koi raasta galat nahi hai.',
      ],
      node: null,
      actions,
    });
  }

  function finishEnding(key) {
    state.ending = key;
    audio.whisper();
    audio.shimmer();
    const e = ENDINGS[key];
    ui.ending(key, e, () => window.location.reload());
  }

  /* ---------------------------------------------------------------- */
  /* hotspots                                                          */
  /* ---------------------------------------------------------------- */
  function makeMarker(pos, color) {
    const g = new THREE.Group();
    g.position.copy(pos);
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, fog: false })
    );
    g.add(core);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    halo.scale.setScalar(1.6);
    g.add(halo);
    g.userData.baseY = pos.y;
    g.userData.phase = Math.random() * 6.283;
    scene.add(g);
    return g;
  }

  function addHotspot(def) {
    def.area = def.area || 'main';
    def.marker = makeMarker(def.pos, def.color || 0xffd39a);
    if (def.radius == null) def.radius = 2.6;
    hotspots.push(def);
    return def;
  }

  const ORANGE = 0xffb066;
  const GOLD = 0xffd39a;
  const BLUE = 0x9fd8ff;

  /* --- chapter 1 --- */
  addHotspot({
    id: 'letter1', pos: P.letter, radius: 2.3, color: GOLD,
    label: 'Dadaji ki chitthi padho',
    when: () => !state.flags.readLetter1,
    run: () => {
      state.flags.readLetter1 = true;
      refresh();
      openLetter('letter1');
    },
  });

  addHotspot({
    id: 'fuseDock', pos: P.fuseDock, radius: 2.4, color: ORANGE,
    label: 'Spark plug uthao (crate)',
    when: () => !state.collectedDock && state.flags.fuses < 3,
    run: () => { state.collectedDock = true; selectFuse('dock', 'dock ke crate se'); },
  });
  addHotspot({
    id: 'fuseBoat', pos: P.fuseBoat, radius: 2.4, color: ORANGE,
    label: 'Spark plug uthao (toota boat)',
    when: () => !state.collectedBoat && state.flags.fuses < 3,
    run: () => { state.collectedBoat = true; selectFuse('boat', 'toote boat se'); },
  });
  addHotspot({
    id: 'fuseRock', pos: P.fuseRock, radius: 2.4, color: ORANGE,
    label: 'Spark plug uthao (patthar)',
    when: () => !state.collectedRock && state.flags.fuses < 3,
    run: () => { state.collectedRock = true; selectFuse('rock', 'pattharon se'); },
  });

  addHotspot({
    id: 'generator', pos: P.generator, radius: 2.6, color: 0xff8a5a,
    label: 'Generator theek karo',
    when: () => !state.flags.powerOn,
    run: () => {
      if (state.flags.fuses < 3) {
        ui.overlay({
          title: 'Generator',
          paragraphs: [
            `Lock mein teen slot hain. Abhi sirf ${state.flags.fuses}/3 spark plug mile hain.`,
            'Chitthi yaad karo: "ek dock ke crate mein, ek toote hue boat mein, ek un pattharon pe jo tower ke peeche hain."',
          ],
          actions: [{ label: 'Theek hai', onClick: () => ui.closeOverlay() }],
        });
        return;
      }
      openFusePuzzle();
    },
  });

  addHotspot({
    id: 'stairs', pos: P.stairs, radius: 2.5, color: BLUE,
    label: 'Seedhi chadho — upar lantern room',
    when: () => player.surface === 'ground',
    run: climbTower,
  });

  addHotspot({
    id: 'lever', pos: P.lever, radius: 2.6, color: GOLD,
    label: 'Roshni jalao',
    when: () => player.surface === 'tower' && !state.flags.lampLit,
    run: pullLever,
  });
  addHotspot({
    id: 'descent', pos: P.descent, radius: 2.3, color: BLUE,
    label: 'Neeche utro',
    when: () => player.surface === 'tower',
    run: descendTower,
  });

  /* --- villagers --- */
  const npcLabel = { raghav: 'Raghav Kaka', lakshmi: 'Lakshmi Tai', baban: 'Baban Mama' };
  ['raghav', 'lakshmi', 'baban'].forEach((key) => {
    addHotspot({
      id: 'npc_' + key, pos: P[key], radius: 2.8, color: BLUE,
      label: () => {
        const f = state.flags;
        if (state.chapter === 2) {
          if (key === 'raghav' && !f.diary && f.raghav && f.lakshmi && f.baban) return 'Raghav Kaka — diary maango';
          return f[key] ? `${npcLabel[key]} — phir baat karo` : `${npcLabel[key]} — baat karo`;
        }
        if (key === 'lakshmi' && f.arunFound && !f.arunDone) return 'Lakshmi Tai — Arun ka naam batao';
        if (key === 'baban' && f.pipeFound && !f.pipeDone) return 'Baban Mama — pipe do';
        if (key === 'raghav' && f.oilFound && !f.oilDone) return 'Raghav Kaka — tel do';
        return `${npcLabel[key]} — baat karo`;
      },
      when: () => state.chapter === 2 || state.chapter === 5,
      run: () => talkTo(key),
    });
  });

  /* --- gaon ke chhote log (mazaak + thodi dar) --- */
  addHotspot({
    id: 'gauri', pos: P.gauri, radius: 2.6, color: BLUE,
    label: 'Gauri se baat karo',
    when: () => state.chapter <= 2 || state.chapter === 5,
    run: () => {
      const first = !state.flags.gauri;
      state.flags.gauri = true;
      runDialogue(first ? 'gauri' : 'gauri_again');
    },
  });

  addHotspot({
    id: 'kalu', pos: P.goat, radius: 2.5, color: ORANGE,
    label: 'Kalu se baat karo (bakri)',
    when: () => true,
    run: () => runDialogue('kalu'),
  });

  addHotspot({
    id: 'chai', pos: P.chai, radius: 2.3, color: ORANGE,
    label: 'Raghav ke saath chai piyo',
    when: () => state.chapter === 2 || state.chapter === 5,
    run: () => {
      const first = !state.flags.chai;
      state.flags.chai = true;
      runDialogue(first ? 'chai' : 'chai_again', () => {
        if (first) {
          audio.shimmer();
          toast('Chai. Dimaag thoda saaf, dil thoda halka.');
        }
      });
    },
  });

  /* --- Sundar's house --- */
  addHotspot({
    id: 'sundar', pos: P.sundarDoor, radius: 3.0, color: 0xffab5e,
    label: () => (state.chapter === 3 ? 'Sundar ke ghar mein ghuso' : 'Sundar ka ghar'),
    when: () => state.chapter === 2 || state.chapter === 3,
    run: () => {
      if (state.chapter === 2) { runDialogue('sundar'); return; }
      audio.creak();
      state.flags.enteredSundar = true;
      refresh();
      const e = areas.entries.sundar;
      ctx.teleportToArea('sundar', e.pos, e.yaw);
      say('Andar. Chupchaap. Woh jaanta hai ki koi aa sakta hai.', 5000);
    },
  });

  /* --- chapter 3 interior --- */
  addHotspot({
    id: 'doc1', pos: A.doc1, area: 'sundar', radius: 2.2, color: GOLD,
    label: 'Khaata uthao',
    when: () => state.chapter === 3 && !state.collectedDoc1,
    run: () => { state.collectedDoc1 = true; takeDoc(0); },
  });
  addHotspot({
    id: 'doc2', pos: A.doc2, area: 'sundar', radius: 2.2, color: GOLD,
    label: 'Chitthi uthao (almari)',
    when: () => state.chapter === 3 && !state.collectedDoc2,
    run: () => { state.collectedDoc2 = true; takeDoc(1); },
  });
  addHotspot({
    id: 'doc3', pos: A.doc3, area: 'sundar', radius: 2.2, color: GOLD,
    label: 'Light-log uthao',
    when: () => state.chapter === 3 && !state.collectedDoc3,
    run: () => { state.collectedDoc3 = true; takeDoc(2); },
  });
  addHotspot({
    id: 'window', pos: A.window, area: 'sundar', radius: 2.4, color: BLUE,
    label: 'Light signals decode karo',
    when: () => state.chapter === 3 && state.flags.docs >= 3 && !state.flags.decoded,
    run: openSignalPuzzle,
  });
  addHotspot({
    id: 'sundarExit', pos: A.sundarExit, area: 'sundar', radius: 2.4, color: BLUE,
    label: 'Bahar niklo',
    when: () => true,
    run: () => {
      if (state.flags.decoded) { sundarConfront(); return; }
      ctx.teleportToArea('main', new THREE.Vector3(-22, 0, 21), 0.2);
    },
  });

  /* --- chapter 4 --- */
  addHotspot({
    id: 'boat', pos: P.dock, radius: 3.0, color: BLUE,
    label: 'Boat se aakhri lighthouse jao',
    when: () => state.chapter === 4 && !state.flags.boatTaken,
    run: () => {
      state.flags.boatTaken = true;
      refresh();
      audio.creak();
      const e = areas.entries.island;
      ctx.teleportToArea('island', e.pos, e.yaw);
      setTimeout(() => runDialogue('island_arrive'), 700);
    },
  });

  TOWERS.forEach((info, i) => {
    addHotspot({
      id: 'tower' + i, pos: A['tower' + i], area: 'island', radius: 3.0, color: GOLD,
      label: `Roshni jalao — ${info.label}`,
      when: () => state.chapter === 4 && !areas.towers.lit[i],
      run: () => setTower(i),
    });
  });

  addHotspot({
    id: 'plinth', pos: A.plinth, area: 'island', radius: 3.2, color: GOLD,
    label: 'Patthar padho',
    when: () => state.chapter === 4,
    run: plinthRead,
  });

  addHotspot({
    id: 'pipe', pos: A.pipe, area: 'island', radius: 2.6, color: ORANGE,
    label: 'Kaath ka pipe uthao',
    when: () => !state.flags.pipeFound,
    run: () => {
      state.flags.pipeFound = true;
      audio.pickup && audio.pickup();
      audio.note(587.33, 1.4, 0.1);
      toast('Baban ke saathi ka pipe mila.');
      refresh();
    },
  });

  addHotspot({
    id: 'islandExit', pos: A.islandExit, area: 'island', radius: 3.2, color: BLUE,
    label: 'Boat se wapas jao',
    when: () => true,
    run: () => {
      ctx.teleportToArea('main', new THREE.Vector3(6.5, 0, 79), Math.PI * 0.9);
      if (state.chapter === 4) say('Wapas. Ab lighthouse ke andar woh kamra.', 4600);
    },
  });

  /* --- chapter 5 --- */
  addHotspot({
    id: 'museumDoor', pos: P.museumDoor, radius: 2.2, color: GOLD,
    label: 'Peeche ka kamra — museum',
    when: () => state.chapter === 5,
    run: () => {
      if (!state.flags.museumOpen) {
        state.flags.museumOpen = true;
        refresh();
        audio.creak();
      }
      const e = areas.entries.museum;
      ctx.teleportToArea('museum', e.pos, e.yaw);
    },
  });

  addHotspot({
    id: 'memorial', pos: A.memorial, area: 'museum', radius: 3.0, color: GOLD,
    label: 'Malabar ki yaadgah dekho',
    when: () => true,
    run: () => {
      runLines('Yaadgah', [
        'Chalees naam. Ek deewar. Pachaas saal.',
        'Neeche chhota sa likha hai: "inhe yaad rakhna hi sabse chhota badla hai."',
      ], null);
    },
  });

  addHotspot({
    id: 'arunName', pos: A.arunName, area: 'museum', radius: 2.2, color: ORANGE,
    label: 'Roshan naam dekho',
    when: () => !state.flags.arunFound,
    run: () => {
      state.flags.arunFound = true;
      audio.shimmer();
      toast('Arun Sawant · solah saal');
      refresh();
      ui.overlay({
        title: 'Arun Sawant',
        paragraphs: [
          'Ek naam thoda roshan hai — jaise kisi ne use roz chhua ho.',
          'Arun Sawant. Solah saal. Lakshmi Tai ka beta.',
          'Use gaon ki aurat ko batana hoga.',
        ],
        actions: [{ label: 'Theek hai', onClick: () => ui.closeOverlay() }],
      });
    },
  });

  addHotspot({
    id: 'letter5', pos: A.letter5, area: 'museum', radius: 2.2, color: GOLD,
    label: 'Dadaji ki aakhri chitthi padho',
    when: () => !state.flags.letter5,
    run: () => {
      state.flags.letter5 = true;
      refresh();
      openLetter('letter5');
    },
  });

  addHotspot({
    id: 'oilcan', pos: A.oilcan, area: 'museum', radius: 2.2, color: ORANGE,
    label: 'Lamp ka tel uthao',
    when: () => !state.flags.oilFound,
    run: () => {
      state.flags.oilFound = true;
      audio.note(523.25, 1.4, 0.1);
      toast('Lamp ka tel mila — Raghav ke liye.');
      refresh();
    },
  });

  addHotspot({
    id: 'bell', pos: A.bell, area: 'museum', radius: 2.6, color: 0xff8a5a,
    label: 'Ghanti bajao — sach ka faisla',
    when: () => true,
    run: openEndingChoice,
  });

  addHotspot({
    id: 'museumExit', pos: A.museumExit, area: 'museum', radius: 2.4, color: BLUE,
    label: 'Bahar (lighthouse room)',
    when: () => true,
    run: () => { ctx.teleportToArea('main', new THREE.Vector3(-1.6, 0, 1.6), 1.2); },
  });

  /* ---------------------------------------------------------------- */
  /* waypoint                                                          */
  /* ---------------------------------------------------------------- */
  function targetFor() {
    const f = state.flags;
    if (player.area === 'sundar') {
      if (f.docs < 3) {
        const list = [
          { pos: A.doc1, label: 'Khaata · desk' },
          { pos: A.doc2, label: 'Chitthi · almari' },
          { pos: A.doc3, label: 'Light-log · shelf' },
        ];
        let best = list[0];
        let bd = Infinity;
        for (const it of list) {
          const d = camera.position.distanceTo(it.pos);
          if (d < bd) { bd = d; best = it; }
        }
        return f.docs === 0 ? best : best;
      }
      if (!f.decoded) return { pos: A.window, label: 'Khidki · signal' };
      return { pos: A.sundarExit, label: 'Bahar niklo' };
    }
    if (player.area === 'island') {
      if (f.towers < 5) {
        const want = PUZZLES.towerOrder[state.towerStep];
        const idx = TOWERS.findIndex((tw) => tw.symbol === want);
        if (idx >= 0) return { pos: A['tower' + idx], label: `${TOWERS[idx].label} · agla` };
        return { pos: A.plinth, label: 'Patthar' };
      }
      if (!f.letter4) return { pos: A.plinth, label: 'Patthar' };
      return { pos: A.islandExit, label: 'Boat' };
    }
    if (player.area === 'museum') {
      if (!f.letter5) return { pos: A.letter5, label: 'Dadaji ki chitthi' };
      if (!f.letter4) return { pos: A.letter5, label: 'Chitthi' };
      return { pos: A.bell, label: 'Ghanti' };
    }

    if (state.chapter === 1) {
      if (!f.readLetter1) return { pos: P.letter, label: 'Lighthouse ka andar · chitthi' };
      if (f.fuses < 3) {
        const list = [
          { key: 'dock', pos: P.fuseDock, label: 'Spark plug · dock crate' },
          { key: 'boat', pos: P.fuseBoat, label: 'Spark plug · toota boat' },
          { key: 'rock', pos: P.fuseRock, label: 'Spark plug · patthar' },
        ].filter((it) => !state['collected' + it.key[0].toUpperCase() + it.key.slice(1)]);
        let best = null;
        let bd = Infinity;
        for (const it of list) {
          const d = camera.position.distanceTo(it.pos);
          if (d < bd) { bd = d; best = it; }
        }
        return best;
      }
      if (!f.powerOn) return { pos: P.generator, label: 'Generator · shed' };
      if (!f.lampLit) {
        if (player.surface === 'tower') return { pos: P.lever, label: 'Lever · roshni jalao' };
        return { pos: P.stairs, label: 'Seedhi · upar' };
      }
      return null;
    }
    if (state.chapter === 2) {
      const pending = ['raghav', 'lakshmi', 'baban'].filter((k) => !f[k]);
      if (pending.length) {
        let best = pending[0];
        let bd = Infinity;
        for (const k of pending) {
          const d = camera.position.distanceTo(P[k]);
          if (d < bd) { bd = d; best = k; }
        }
        return { pos: P[best], label: npcLabel[best] };
      }
      if (!f.diary) return { pos: P.raghav, label: 'Raghav Kaka · diary' };
      return null;
    }
    if (state.chapter === 3) {
      if (!f.enteredSundar) return { pos: P.sundarDoor, label: 'Sundar ka ghar' };
      return null;
    }
    if (state.chapter === 4) {
      if (!f.boatTaken) return { pos: P.dock, label: 'Boat · dock' };
      return null;
    }
    // chapter 5
    if (!f.museumOpen) return { pos: P.museumDoor, label: 'Museum ka darwaza' };
    const fd = f.arunFound && !f.arunDone;
    const fp = f.pipeFound && !f.pipeDone;
    const fo = f.oilFound && !f.oilDone;
    if (fd) return { pos: P.lakshmi, label: 'Lakshmi Tai' };
    if (fp) return { pos: P.baban, label: 'Baban Mama' };
    if (fo) return { pos: P.raghav, label: 'Raghav Kaka' };
    if (!f.letter5) return { pos: P.museumDoor, label: 'Museum' };
    return { pos: P.museumDoor, label: 'Ghanti · museum' };
  }

  /* ---------------------------------------------------------------- */
  /* per-frame                                                         */
  /* ---------------------------------------------------------------- */
  const fwd = new THREE.Vector3();
  const toHs = new THREE.Vector3();

  function update(dt, t) {
    if (!state.started) return;

    camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() > 0.0001) fwd.normalize();

    let best = null;
    let bestD = Infinity;
    const uiOpen = ui.isOpen();

    for (const hs of hotspots) {
      const active = hs.area === player.area && hs.when();
      hs.marker.visible = active && !uiOpen;
      if (!active) continue;
      hs.marker.position.y = hs.marker.userData.baseY + Math.sin(t * 2 + hs.marker.userData.phase) * 0.1;
      hs.marker.children[0].rotation.y = t * 0.9;
      hs.marker.children[1].material.opacity = 0.35 + Math.sin(t * 3 + hs.marker.userData.phase) * 0.12;

      const d = camera.position.distanceTo(hs.pos);
      if (d > hs.radius) continue;
      toHs.copy(hs.pos).sub(camera.position);
      toHs.y = 0;
      if (toHs.lengthSq() > 0.0001) toHs.normalize();
      if (toHs.dot(fwd) < 0.1) continue;
      if (d < bestD) { bestD = d; best = hs; }
    }

    current = uiOpen ? null : best;
    if (current) {
      const label = typeof current.label === 'function' ? current.label() : current.label;
      ui.prompt(label);
    } else {
      ui.prompt(null);
    }

    // stealth
    if (player.area === 'sundar' && state.chapter === 3 && !state.flags.decoded && !uiOpen) {
      const hidden = areas.guard.inHiding(player.pos);
      const inBeam = areas.guard.isBeamAt(player.pos) && !hidden;
      if (inBeam) state.risk += dt * (player.crouch ? 0.34 : 0.72);
      else state.risk -= dt * 0.32;
      state.risk = Math.max(0, Math.min(1, state.risk));
      ui.risk(state.risk);
      if (state.risk >= 1) caughtBySundar();
    } else if (state.risk !== 0) {
      state.risk = Math.max(0, state.risk - dt);
      ui.risk(state.risk > 0.01 ? state.risk : null);
    }

    // chapter 5 ambience: keep the lamp alive
    if (state.flags.lampLit && refs.lampPower < 1) refs.lampPower = 1;
  }

  function interact() {
    if (!current) {
      say('Paas jao — jis cheez ko dekhna hai, uske bilkul saamne khade ho jao.', 3200);
      return;
    }
    current.run();
  }

  /* ---------------------------------------------------------------- */
  /* map                                                               */
  /* ---------------------------------------------------------------- */
  function mapData() {
    const area = player.area;
    const done = questDoneCount();
    let zone = 'Durgapur · Gaon';
    if (area === 'sundar') zone = 'Sundar ka Ghar · Andar';
    else if (area === 'island') zone = 'Paanchva Lighthouse';
    else if (area === 'museum') zone = 'Dadaji ka Museum';
    else {
      const d = Math.hypot(player.pos.x, player.pos.z);
      if (player.pos.z > 70) zone = 'Durgapur · Dock';
      else if (d < 28) zone = 'Durgapur · Lighthouse';
      else if (d < 48) zone = 'Durgapur · Kinara';
    }
    if (area === 'main') {
      const shapes = [
        { kind: 'circle', x: 0, z: 0, r: 86, color: 'rgba(120,180,220,0.16)', fill: true },
        { kind: 'circle', x: 0, z: 0, r: 20, color: 'rgba(200,220,240,0.14)', fill: true },
        { kind: 'dot', x: 0, z: 0, r: 5, color: '#ffd39a', label: 'Lighthouse' },
        { kind: 'rect', x: 14, z: 4, w: 4, d: 4, color: 'rgba(255,206,138,0.5)', label: 'Shed' },
        { kind: 'rect', x: -8.5, z: 5.5, w: 4, d: 4, color: 'rgba(200,200,200,0.3)' },
        { kind: 'rect', x: -19.5, z: -6.5, w: 4.6, d: 4.2, color: 'rgba(190,190,190,0.3)' },
        { kind: 'rect', x: 15.5, z: -15, w: 4.2, d: 4, color: 'rgba(190,190,190,0.3)' },
        { kind: 'rect', x: 26.5, z: 8, w: 4, d: 3.8, color: 'rgba(190,190,190,0.3)' },
        { kind: 'rect', x: -26, z: 16, w: 8, d: 7, color: 'rgba(255,180,120,0.55)', label: 'Sundar' },
        { kind: 'rect', x: 2, z: 82, w: 3, d: 12, color: 'rgba(120,200,240,0.45)', label: 'Dock' },
        { kind: 'dot', x: -26, z: 40, r: 2.2, color: 'rgba(180,180,180,0.7)' },
        { kind: 'dot', x: 1.5, z: -12, r: 1.6, color: 'rgba(160,200,220,0.7)' },
      ];
      if (state.chapter >= 5) shapes.push({ kind: 'ring', x: 0, z: 0, r: 8, color: 'rgba(255,210,150,0.8)' });
      return {
        title: 'Durgapur · Konkan',
        zone,
        bounds: { minX: -50, maxX: 46, minZ: -30, maxZ: 96 },
        shapes,
        npcs: [
          { x: -17, z: -3, label: 'Raghav', color: '#9fd8ff' },
          { x: 13, z: -12, label: 'Lakshmi', color: '#9fd8ff' },
          { x: 24, z: 6, label: 'Baban', color: '#9fd8ff' },
          { x: 9.5, z: 22.5, label: 'Gauri', color: '#9fd8ff' },
        ],
        player: { x: player.pos.x, z: player.pos.z, yaw: player.yaw },
        footer: `Bharosa: ${done}/3 · Chitthiyan: ${state.letters.length}`,
      };
    }
    if (area === 'sundar') {
      return {
        title: 'Sundar ka ghar',
        zone,
        bounds: { minX: -8, maxX: 8, minZ: -7, maxZ: 7 },
        shapes: [
          { kind: 'rect', x: 0, z: 0, w: 12, d: 10, color: 'rgba(255,206,138,0.12)' },
          { kind: 'rect', x: -3.2, z: -3.0, w: 2.4, d: 1.2, color: 'rgba(255,210,150,0.5)', label: 'Desk' },
          { kind: 'rect', x: 3.4, z: -4.2, w: 1.5, d: 1.0, color: 'rgba(255,210,150,0.5)', label: 'Almari' },
          { kind: 'rect', x: 5.7, z: 1.4, w: 0.4, d: 2.6, color: 'rgba(255,210,150,0.4)' },
          { kind: 'circle', x: 0, z: -3.8, r: 1.2, color: 'rgba(255,190,120,0.75)' },
          { kind: 'circle', x: -5.0, z: 2.9, r: 1.3, color: 'rgba(140,220,180,0.55)', label: 'Chhupo' },
          { kind: 'circle', x: 4.3, z: 2.6, r: 1.3, color: 'rgba(140,220,180,0.55)', label: 'Chhupo' },
        ],
        npcs: [],
        player: { x: player.pos.x, z: player.pos.z, yaw: player.yaw },
        footer: 'Safed roshni se bacho. Parde ke peeche chhupo.',
      };
    }
    if (area === 'island') {
      const shapes = [
        { kind: 'circle', x: 0, z: 0, r: 54, color: 'rgba(120,180,220,0.14)', fill: true },
        { kind: 'circle', x: 0, z: 0, r: 26, color: 'rgba(255,210,150,0.2)' },
        { kind: 'dot', x: 0, z: 0, r: 3, color: '#ffd39a', label: 'Patthar' },
      ];
      TOWERS.forEach((info, i) => {
        const a = Math.PI * 0.5 + (i / TOWERS.length) * Math.PI * 2;
        shapes.push({
          kind: 'dot',
          x: Math.cos(a) * 26,
          z: Math.sin(a) * 26,
          r: 3,
          color: areas.towers.lit[i] ? '#ffe6b0' : 'rgba(200,220,240,0.45)',
          label: info.label,
        });
      });
      shapes.push({ kind: 'rect', x: -40, z: -22, w: 16, d: 6, color: 'rgba(120,140,160,0.35)', label: 'Malabar' });
      return {
        title: 'Paanchva lighthouse',
        zone,
        bounds: { minX: -58, maxX: 58, minZ: -58, maxZ: 58 },
        shapes,
        npcs: [],
        player: { x: player.pos.x - 700, z: player.pos.z + 700, yaw: player.yaw, raw: true },
        footer: 'Kram: lahar → machhli → langar → chidiya → chaand',
      };
    }
    return {
      title: 'Dadaji ka museum',
      zone,
      bounds: { minX: -8, maxX: 8, minZ: -7, maxZ: 7 },
      shapes: [
        { kind: 'rect', x: 0, z: 0, w: 13, d: 10, color: 'rgba(255,206,138,0.12)' },
        { kind: 'rect', x: 0, z: -4.9, w: 9, d: 0.6, color: 'rgba(255,220,170,0.55)', label: 'Yaadgah' },
        { kind: 'rect', x: 3.6, z: -3.8, w: 2.2, d: 1.1, color: 'rgba(255,210,150,0.5)' },
        { kind: 'rect', x: -6.2, z: -1.6, w: 0.6, d: 2.2, color: 'rgba(255,210,150,0.4)' },
        { kind: 'dot', x: 0, z: 1.4, r: 2.2, color: '#ffb066', label: 'Ghanti' },
      ],
      npcs: [],
      player: { x: player.pos.x, z: player.pos.z, yaw: player.yaw },
      footer: 'Ghanti bajane se pehle sab padho.',
    };
  }

  function questData() {
    const f = state.flags;
    return QUESTS.map((q) => {
      const found = f[q.id + 'Found'];
      const done = f[q.id + 'Done'];
      let status = 'Band';
      if (done) status = 'Poora';
      else if (found) status = 'Chal raha';
      else if (state.chapter >= 4) status = 'Khula';
      return {
        title: q.title,
        desc: q.desc,
        status,
        done,
        found,
        reward: q.reward,
      };
    });
  }

  function lettersData() {
    return state.letters.map((id) => ({ id, title: (LETTERS[id] && LETTERS[id].title) || id }));
  }

  function start() {
    state.started = true;
    enterChapter(1);
  }

  return {
    state,
    start,
    update,
    interact,
    waypoint: targetFor,
    mapData,
    questData,
    lettersData,
    openLetter,
    enterChapter,
    showNext,
    current: () => current,
  };
}
