// Saara narrative text — Hinglish (Roman), design doc ke hisaab se.

export const CHAPTERS = {
  1: { tag: 'Chapter 1 · Aakhri Roshni', title: 'Aakhri Roshni', sub: 'The Last Light' },
  2: { tag: 'Chapter 2 · Samundar Ka Raaz', title: 'Samundar Ka Raaz', sub: "The Sea's Secret" },
  3: { tag: 'Chapter 3 · Dhokha', title: 'Dhokha', sub: 'Betrayal' },
  4: { tag: 'Chapter 4 · Aakhri Lighthouse', title: 'Aakhri Lighthouse', sub: 'The Last Lighthouse' },
  5: { tag: 'Chapter 5 · Nayi Roshni', title: 'Nayi Roshni', sub: 'New Light' },
};

// Har mission ka apna din/raat aur mausam.
export const MISSIONS = {
  1: {
    tag: 'Mission 1 · Aakhri Roshni',
    day: 'Raat 1', time: '8:40 PM', weather: 'Tez barish', mood: 'dusk',
    brief: [
      'Durgapur. Barah saal baad laut ke aayi ho — lighthouse bechna hai, aur jaldi nikalna hai.',
      'Par andar Dadaji ki chitthi tumhara intezaar kar rahi hai.',
      'Barish tez ho rahi hai. Taala kholo, generator jalao, samundar ko roshni bhejo.',
    ],
    tip: 'Darwaze ke saamne khade ho ke "Dekho" dabao — andar chale jao.',
    spoken: 'दुर्गापुर। बारह साल बाद लौटी हो। लाइटहाउस बेचना है, पर अंदर दादाजी की चिट्ठी तुम्हारा इंतज़ार कर रही है।',
  },
  2: {
    tag: 'Mission 2 · Samundar Ka Raaz',
    day: 'Din 2', time: '6:10 AM', weather: 'Dhundh', mood: 'day',
    brief: [
      'Subah. Barish ruk gayi, par dhundh ne poora gaon nigal liya hai.',
      'Teen buzurg ab bhi chup hain. Unme se kisi ke paas woh diary hai.',
      'Sach dhundh mein hai. Dheere chalo, dhyaan se suno.',
    ],
    tip: 'Teeno buzurgon se baat karo. Phir Raghav Kaka ke paas wapas jao.',
    spoken: 'सुबह। बारिश रुक गई, पर धुंध ने पूरा गाँव निगल लिया है। तीन बुज़ुर्ग अब भी चुप हैं।',
  },
  3: {
    tag: 'Mission 3 · Dhokha',
    day: 'Raat 3', time: '11:50 PM', weather: 'Toofan', mood: 'storm',
    brief: [
      'Raat. Toofan. Sundar ka ghar — darwaza khula hai.',
      'Teen cheezein churani hain: khaata, chitthi, light-log.',
      'Guard ki safed roshni ghoomti hai. Parde ke peeche chhupo — warna pakde jaoge.',
    ],
    tip: '"Chhupo" dabao jab roshni paas aaye. Phir aage badho.',
    spoken: 'रात। तूफ़ान। सुंदर का घर — दरवाज़ा खुला है। रोशनी से छुपो, वरना पकड़े जाओगे।',
  },
  4: {
    tag: 'Mission 4 · Aakhri Lighthouse',
    day: 'Raat 4', time: '2:20 AM', weather: 'Samundar', mood: 'night',
    brief: [
      'Boat. Paanchva lighthouse samundar ke paar, ek chhupae hue island pe.',
      'Paanch lighthouses sahi kram mein jalo. Naksha tumhare paas hai.',
      'Ek galti — saari roshniyan bujh jayengi. Dobara shuru karna padega.',
    ],
    tip: 'Kram: lahar → machhli → langar → chidiya → chaand.',
    spoken: 'रात। समुंदर। पाँचवाँ लाइटहाउस एक छुपे हुए द्वीप पर है। क्रम याद रखना।',
  },
  5: {
    tag: 'Mission 5 · Nayi Roshni',
    day: 'Subah 5', time: '5:55 AM', weather: 'Saaf subah', mood: 'dawn',
    brief: [
      'Subah. Samundar chup hai. Lighthouse ke peeche ek kamra hai jise tumne kabhi nahi dekha.',
      'Dadaji ka museum. Chaalis naam. Aur ek ghanti.',
      'Gaon walon ke chhote kaam poore karo — teesra raasta khulega.',
    ],
    tip: 'Ghanti se pehle sab padho: memorial, aakhri chitthi, aur teen chhote kaam.',
    spoken: 'सुबह। समुंदर चुप है। लाइटहाउस के पीछे एक कमरा है, जिसे तुमने कभी नहीं देखा।',
  },
};

export const LETTERS = {
  letter1: {
    title: 'Chitthi · 1 (Dadaji ki likhawat)',
    paragraphs: [
      'Meera,',
      'agar tum ye padh rahi ho, to matlab main nahi raha.',
      'Lighthouse mat bechna. Roshni jalao — warna sab kuch dobara hoga.',
      'Yaad hai, jab tum chhoti thi? Tum kehti thi ki lighthouse ek aankh hai jo samundar ko dekhti hai. Tum sahi thi. Ye sirf ek tower nahi hai. Ye chaukidaar hai. Hum sirf roshni nahi bhejte the, hum kisi ko bacha rahe the.',
      'Taala wahi hai jo hum us raat bhejte the — chaalis, shoonya, ek. Teen spark plug chahiye honge: ek dock ke crate mein, ek toote hue boat mein, ek un pattharon pe jo tower ke peeche hain.',
      'Main pachaas saal se ye sach chhupa raha hoon. Ab tum aa gayi ho.',
      'Mujhe maaf kar dena?',
      '— Dadaji',
      'P.S. Ghar ke bahar ek bakri hai — Kalu. Use kuch mat dena. Wo sab kha jaati hai. Chitthi bhi.',
    ],
  },
  diary: {
    title: 'Diary · 1971 (S.S. Malabar)',
    paragraphs: [
      'Malabar ke papers kehte hain: cargo — machhli. Jhooth. Raaton mein humne unki lights dekhi thi. Smuggling ka maal.',
      'Hum aath keepers the. Har raat ek signal: ek roshni — rasta saaf. Do roshni — ruk jao. Teen roshni — khatra.',
      'Us raat humne teen baar jalaya. Malabar ruk gaya. Phir uske baad wali roshni… wo humne nahi bheji thi.',
      'Kisi ne humara pattern jaanta tha. Kisi ne nayi roshni jala di.',
      'Agli subah chaalis log mile the. Unke munh mein namak bhara hua tha.',
      '"S ne dhokha diya."',
    ],
  },
  letter3: {
    title: 'Chitthi · 3 (Sundar ke almari se)',
    paragraphs: [
      'Meera, agar tum Sundar ke ghar mein ho, to tum bahut aage aa gayi ho.',
      'Aur bahut khatre mein bhi.',
      'Sundar mera dost tha. Bachpan ka. Hum dono ne ek hi raat mein apne pita ko samundar mein khoya tha. Usne mujhse zyada kuch khoya — apni maa, apna ghar, apna naam. Aur usne soch liya ki samundar se dosti karke hi wo sab wapas paa sakta hai.',
      'Usne smugglers ko humara signal-pattern bata diya. Us raat usne khud ek jhoothi roshni jala di — do bar. "Ruk jao." Malabar ruki, aur peeche se aane wala patthar use le dooba.',
      'Aaj gaon usi ko bhagwan maanta hai. Aur mujhe chor.',
      'Almari mein teen cheezein hain — khaata, uski chitthi, aur light-log. Le lo. Sab kuch le lo.',
      'Par ek baat yaad rakhna: sach ek hathyar hai. Jise tum bachaana chahogi, usi ko ye kaat sakta hai.',
      'Khidki pe purane signals ab bhi aate hain. Unhe dohrao — sach tumhe khud batayega.',
      '— D.',
    ],
  },
  naksha: {
    title: 'Naksha · paanch lighthouses',
    paragraphs: [
      'Ye naksha Dadaji ne apne haath se banaya hai — paanch lighthouses, paanch nishaan.',
      'Upar likha hai: "Roshni ka koi apna ghar nahi hota. Wo sirf raasta dikhati hai. Isliye paanchon ek saath — aur usi kram mein jaise samundar ne unhe diya tha."',
      'Kram, neeche se upar:',
      '1 · LAHAR   (lehar, jo pehle aayi)',
      '2 · MACHHLI  (jo uske neeche tairti hai)',
      '3 · LANGAR   (jo use rokta hai)',
      '4 · CHIDIYA  (jo uske upar udti hai)',
      '5 · CHAAND   (jo sabko dekhta hai)',
      'Aur sabse neeche, chhote aksharon mein: "Agar main mar gaya, to sach mere saath mat dabao — lighthouse #5 pe jao."',
    ],
  },
  letter4: {
    title: 'Chitthi · 4 (Island ke patthar pe)',
    paragraphs: [
      'Meera,',
      'tum aa gayi. Main jaanta tha.',
      'Is patthar ke neeche Malabar hai. Chaalis log. Unke naam mere haathon se likhe hue hain — kuch isi deewar pe, kuch museum ki deewar pe.',
      'Main use bacha nahi paya. Par maine sach bhi nahi bataya. Ye mera sabse bada paap hai, Meera — chup rehna. Chup rehna kisi ko nahi bachata, wo sirf dard ko lamba karta hai.',
      'Paanch roshniyan tumne jala di. Ab samundar jaanta hai ki koi ab bhi dekh raha hai.',
      'Ab tum decide karo — maaf karna hai ya badla lena hai. Dono theek hain. Bas ek baat: jo faisla tum lo, usse gaaon ki neend mat todna, jab tak tum uske liye khadi nahi ho sakti.',
      'Museum mein mera aakhri kaam hai. Ghanti baja dena — main sun lunga.',
      '— Dadaji',
    ],
  },
  letter5: {
    title: 'Chitthi · 5 (Museum ki mez pe)',
    paragraphs: [
      'Meera,',
      'ye kamra maine chupke se banaya tha, un aakhri saalon mein — jab gaon ke log mujhse aankh milana band kar gaye the.',
      'Har cheez yahan un logon ki hai jo laut ke nahi aaye. Lakshmi ka beta. Baban ka saathi. Raghav ka bhai. Unke naam deewar pe hain, aur unki kahaniyan in almariyon mein.',
      'Maine ek cheez seekhi: sach ko dabana nahi chahiye, par sach ko phenkna bhi nahi chahiye. Use rakhna padta hai — jaise roshni. Thaame rakho, sahi jagah pe rakho.',
      'Ab paanchve chapter ka faisla tumhara hai. Teeno raaste galat nahi hain.',
      'Bas yaad rakhna: lighthouse bechna mat. Ye aankh band ho gayi, to samundar andha ho jayega.',
      '— Dadaji',
      'P.S. Ghanti bajao. Main sun raha hoon.',
    ],
  },
};

export const DIALOGUES = {
  raghav: {
    name: 'Raghav Kaka',
    lines: [
      'Wapas jao, Meera. Jo doob gaya, wo dobara upar aayega.',
      'Tumhare dadaji achhe aadmi the. Par achhe aadmi ki bhi raatein hoti hain.',
      'Gaon ke log bhool gaye hain. Main nahi bhoola.',
      'Mera bhai us jahaz pe tha. Chaalis saal se main uske naam ka patthar nahi dekh paya.',
    ],
  },
  raghav_again: {
    name: 'Raghav Kaka',
    lines: ['Abhi kuch nahi bolunga, bachi. Pehle baaki logon se milo. Unse suno.'],
  },
  raghav_diary: {
    name: 'Raghav Kaka',
    lines: [
      'Ruk. Ek baat hai…',
      'Ye diary tumhare dadaji ne mujhe di thi. Usne kaha tha — "jab Meera aa jaye, tab dena."',
      'Aath keepers. Chaalis laashein. Aur ek naam jo aaj tak gaon mein koi zor se nahi leta.',
    ],
  },
  lakshmi: {
    name: 'Lakshmi Tai',
    lines: [
      'Tum bilkul Dadaji jaisi ho. Wahi aankhein. Wahi zid.',
      'Us raat ke baad gaon mein koi roshni nahi jalti. Sirf Sundar ke ghar mein.',
      'Main apne bete ko kho chuki hoon, bachi. Chaalis log gaye the us raat. Chaalis.',
      'Arun. Mera beta Arun. Wo sirf solah saal ka tha.',
    ],
  },
  lakshmi_again: {
    name: 'Lakshmi Tai',
    lines: ['Raghav ke paas ja. Wo tumhe wo cheez dega jo main nahi de sakti.'],
  },
  baban: {
    name: 'Baban Mama',
    lines: [
      'Mera saathi us jahaz pe tha. Main aaj bhi subah samundar dekhta hoon.',
      'Sundar ka naam mat le, bachi. Konkan ke samundar mein uski roshni ab bhi jal rahi hai.',
      'Hum sab jaante hain. Aur hum sab chup hain. Ye hamara paap hai.',
      'Uska ek pipe tha, kaath ka. Malabar ke malbe mein reh gaya. Wo kabhi wapas nahi aaya.',
    ],
  },
  baban_again: {
    name: 'Baban Mama',
    lines: ['Ek raat, ek roshni — aur chaalis zindagiyan. Ab tum chalo.'],
  },
  sundar: {
    name: 'Sundar ka ghar',
    lines: [
      'Ghar ke andar roshni hai. Baaki gaon andhere mein hai.',
      'Darwaza band nahi hai. Koi andar se band nahi karta — gaon mein sabku pata hai, yahan raat ko kaun jaagta hai.',
      'Agar himmat hai to andar aao, Meera. Par chupchaap. Kaka ke paas sach rakhne ki jagah nahi hai.',
    ],
  },
  sundar_caught: {
    name: 'Sundar',
    lines: [
      'Tum ho? Itni raat ko?',
      'Meera… tum wohi ho na, jo chhoti thi aur samundar se darti thi?',
      'Jao. Abhi. Main tumhe kuch nahi bataunga — par tumhare dadaji ki chitthiyan tumhe bata dengi.',
      'Aur unhe mat chhedna. Kuch sach aise hote hain ki unhe jan kar insaan apni neend kho deta hai.',
    ],
  },
  sundar_confront: {
    name: 'Sundar · Raat',
    lines: [
      'Kya soch kar aayi thi? Ki poori kahani tumhe daadaji ki almari se mil jayegi?',
      'Maine pachaas saal gaaon ko sambhala hai. Tumhare dadaji ne kya kiya? Ek raat, ek jhooth — aur gaon ka naam mita diya.',
      'Maine woh roshni nahi jalaayi thi. Maine sirf... rok diya tha. Ek raat nahi, pachaas saal ka raasta rok diya tha.',
      'Tum bhi jaanti ho, na? Sach batane se ghar nahi banta. Ghar toot jaate hain.',
    ],
  },
  voice1: { name: 'Samundar', lines: ['Tum aakhri ho, Meera.'] },
  island_arrive: { name: 'Aakhri Lighthouse', lines: ['Paanch tower. Paanch nishaan. Aur beech mein ek patthar.'] },
  gauri: {
    name: 'Gauri (bachchi)',
    lines: [
      'Aap Meera didi ho? Aapke Dadaji mujhe toffee dete the. Chori chhupke — kyunki Mummy mana karti thi.',
      'Main ek baar raat ko lighthouse gayi thi. Andar koi tha. Koi seedhi chadh raha tha. Chappal ki awaaz.',
      'Par Dadaji to akela rehte the. Aur woh chappal… woh aaj bhi chalti hai. Aapko dar nahi lagta?',
      'Mujhe nahi lagta. Woh bura nahi hai. Woh bas kuch dhoondh raha hai.',
    ],
  },
  gauri_again: {
    name: 'Gauri',
    lines: [
      'Raat ko bahar mat jaana, didi. Woh chappal aapke peeche bhi chalegi.',
      'Aur haan — Kalu ko apna kuch mat dena. Woh pichhle hafte meri chappal kha gayi thi. Ek hi.',
    ],
  },
  chai: {
    name: 'Raghav Kaka',
    lines: [
      'Baith. Ek cup chai. Tumhare Dadaji ke haath jaisi nahi hogi — par achhi hai.',
      'Dekh, samundar kabhi chup nahi hota. Woh bas awaaz badalta hai. Aaj woh dheema hai. Iska matlab woh sun raha hai.',
      'Ek baat aur. Tumhare Dadaji raat bhar neend mein hilte rehte the. Pachaas saal. Main jaanta hoon — hum dono ek hi deewar ke us paar sote the.',
      'Chai khatam karo. Thandi chai pe sach nahi bolte.',
    ],
  },
  chai_again: {
    name: 'Raghav Kaka',
    lines: ['Chai khatam. Ab jao. Aur Meera — agar tum wo darwaza kholo, to mujhe pehle bata dena.'],
  },
  kalu: {
    name: 'Kalu (bakri)',
    lines: [
      'Kalu tumhe dekh kar chabana band kar deti hai. Poora ek second ke liye.',
      '"Mehhh," kehti hai woh. Iska matlab: tu wapas aa gayi. Aur kuch khane ko laayi?',
      'Dadaji ki chitthi mein iska naam tha. "Sab kuch kha jaati hai." Generator ka taala bhi? Nahi. Aaj nahi.',
    ],
  },
};

export const PUZZLES = {
  generator: [4, 0, 1],
  // chhota/lamba — purane keepers ka signal (teen roshni = khatra)
  signal: ['long', 'short', 'short', 'long', 'short'],
  towerOrder: ['lahar', 'machhli', 'langar', 'chidiya', 'chaand'],
};

// Meera ki andar ki awaaz — mazaak ke saath, taaki game bhaari na lage.
export const QUIPS = {
  fuse: [
    'Ek spark plug. Chhota, ziddi, zaroori — bilkul meri tarah.',
    'Do ho gaye. Ab generator ko manana baaki hai.',
    'Teeno. Meera 3 — pachaas saal ka sannata 0.',
  ],
  wrongCode: [
    'Taala garajta hai — jaise koi purana aadmi hans raha ho.',
    'Nahi. "Chaalis, shoonya, ek." Dadaji ne aasan nahi chhoda tha.',
  ],
  wrongTower: [
    'Sab bujh gaya. Samundar mazaak nahi samajhta.',
    'Paanch roshniyan, ek hi kram. Dobara.',
  ],
};

export const TOWERS = [
  { symbol: 'lahar', label: 'Lahar', glyph: '≈' },
  { symbol: 'machhli', label: 'Machhli', glyph: '⤳' },
  { symbol: 'langar', label: 'Langar', glyph: '⚓' },
  { symbol: 'chidiya', label: 'Chidiya', glyph: '⌃' },
  { symbol: 'chaand', label: 'Chaand', glyph: '☾' },
];

export const QUESTS = [
  {
    id: 'arun',
    title: 'Arun ka naam',
    desc: 'Lakshmi Tai ne apne bete ka naam bataya — Arun. Museum ki yaadgah deewar pe usse dhundho.',
    reward: 'Lakshmi ko sukoon mila.',
  },
  {
    id: 'pipe',
    title: 'Baban ka saathi',
    desc: 'Malabar ke malbe mein Baban Mama ke saathi ka kaath ka pipe pada hai. Use wapas lao.',
    reward: 'Baban ne azadi ki saans li.',
  },
  {
    id: 'oil',
    title: 'Raghav ka diya',
    desc: 'Raghav Kaka apne bhai ke naam ka diya jalana chahte hain. Museum se lamp ka tel lao.',
    reward: 'Raghav ke ghar mein pachaas saal baad roshni hui.',
  },
];

export const ENDINGS = {
  truth: {
    title: 'Ending · Sach',
    paragraphs: [
      'Meera ne sab kuch sabke saamne rakh diya — khaata, chitthi, light-log. Samundar ke kinare ek mod pe, poora gaon khada tha.',
      'Gaon toota. Sundar ka ghar khaali hua. Chaar parivaron ne sach suna jo unse chaalis saal chhupaya gaya tha — aur pehli baar unke aansu kisi ne gine.',
      'Meera ne lighthouse nahi becha. Usne use ek aakhri baar jalaya — sirf ek raat ke liye. Us raat samundar ne jawab diya: do roshniyan, door se.',
      'Kuch sach ghar banate hain. Kuch sach chhat hata dete hain — par andar aane wali roshni phir bhi aati hai.',
      '— Roshni',
    ],
  },
  silence: {
    title: 'Ending · Chup',
    paragraphs: [
      'Meera ne khaata wapas almari mein rakh diya aur chabi samundar mein phenk di.',
      'Gaon soya raha. Sundar ka naam waisa hi raha. Lakshmi Tai aaj bhi apne bete ka naam lete hue ruk jaati hain.',
      'Meera lighthouse nahi bechi — wo har raat roshni jalaati hai, aur langar-pe patthar pe ek chhoti si line likh aayi: "maaf karna."',
      'Kuch sach dab jaate hain, par dab ke bhi zinda rehte hain. Samundar jhooth nahi bhoolta. Wo sirf intezaar karta hai.',
      '— Roshni',
    ],
  },
  middle: {
    title: 'Ending · Beech ka Raasta',
    paragraphs: [
      'Meera ne sach ko ek mauke pe nahi phenka — usne use Damu hari ke memorial mein rakh diya, saath mein ek register: jise pata karna hai, jaan sakta hai.',
      'Sundar ne pehli baar public mein dadaji ka naam liya — bina bhaari swar ke. Gaon ne nahi maafa, par gaon ne suna.',
      'Paanch lighthouses ke parivaron ke liye ek boat chali us raat — us jagah, jahan Malabar dooba tha. Phool, ek diya, aur ek patthar pe likha sach.',
      'Roshni ke andar ek chhota museum hai. Uske darwaze pe ek taala nahi — ek kursi hai. Koi bhi aa sakta hai, baith sakta hai, padh sakta hai.',
      'Meera ne menson ke model ki tarah lighthouse ko rakh liya: ek cheez na bechna, na todna — bas jalate rehna.',
      '— Roshni',
    ],
  },
};

export const MUSEUM_NAMES = [
  { name: 'Arun Sawant', highlight: true },
  { name: 'Gopal Naik' }, { name: 'Rustam Ali' }, { name: 'Sunderan Padhi' },
  { name: 'Vinayak Parab' }, { name: 'Babu Rao' }, { name: 'Mohan Tandel' },
  { name: 'Krishna Bhonsle' }, { name: 'Anil Koli' }, { name: 'Devaram Sutar' },
  { name: 'Shankar Naik' }, { name: 'Hari Chavan' }, { name: 'Yashwant Dhanu' },
  { name: 'Prakash Sural' }, { name: 'Namu Mestry' }, { name: 'Gajanan Warli' },
  { name: 'Bharat Pagi' }, { name: 'Jiva Raut' }, { name: 'Eknath Gowda' },
  { name: 'Irfan Sheikh' }, { name: 'Datta Mane' }, { name: 'Shamrao Palkar' },
  { name: 'Tukaram Sathe' }, { name: 'Ramlal Yadav' }, { name: 'Narayan Zore' },
  { name: 'Sadiq Konkani' }, { name: 'Ganesh Kadam' }, { name: 'Kalu Bhoir' },
  { name: 'Madhav Pingle' }, { name: 'Waman Chitre' }, { name: 'Sakharam Dalvi' },
  { name: 'Balu Ghadge' }, { name: 'Yesu Naik' }, { name: 'Sanjay Keni' },
  { name: 'Murlidhar Joshi' }, { name: 'Pandu Gaonkar' }, { name: 'Raghav Barve' },
  { name: 'Ashok Tare' }, { name: 'Gulab Shinde' },
];

const NPC_NAMES = { raghav: 'Raghav Kaka', lakshmi: 'Lakshmi Tai', baban: 'Baban Mama' };

export function npcName(key) {
  return NPC_NAMES[key] || key;
}

// Chapter ke hisaab se objective — HUD pe dikhta hai.
export function objectiveFor(game) {
  const f = game.flags;
  const ch = game.chapter;
  if (ch === 1) {
    if (!f.readLetter1) return 'Lighthouse ke andar jao — Dadaji ki chitthi desk pe hai.';
    if (f.fuses < 3) return `Generator ke 3 spark plug dhundo (${f.fuses}/3) — dock, boat, patthar.`;
    if (!f.powerOn) return 'Generator theek karo — shed mein (taala: 4 · 0 · 1).';
    if (!f.lampLit) return 'Andar se seedhi chadho — phir lever kheencho.';
    return 'Roshni…';
  }
  if (ch === 2) {
    const talked = ['raghav', 'lakshmi', 'baban'].filter((k) => f[k]).length;
    return talked < 3
      ? `Gaon ke buzurgon se milo (${talked}/3).`
      : 'Raghav Kaka ke paas wapas jao — unke paas kuch hai.';
  }
  if (ch === 3) {
    if (!f.enteredSundar) return 'Raat. Sundar ke ghar jao — darwaza khula hai.';
    if (f.docs < 3) return `Sundar ke kamre se 3 cheezein churao (${f.docs}/3) — chhup ke.`;
    if (!f.decoded) return 'Khidki ke paas jaake purane light-signals decode karo.';
    return 'Bahar niklo — jaldi.';
  }
  if (ch === 4) {
    if (!f.boatTaken) return 'Dock pe boat lo — paanchva lighthouse.';
    if (f.towers < 5) return `Paanch lighthouses sahi kram mein jalao (${f.towers}/5) — naksha dekho.`;
    return 'Beech ke patthar pe Dadaji ka aakhri message.';
  }
  if (!f.museumOpen) return 'Lighthouse ke andar peeche ka kamra — museum.';
  const quests = ['arun', 'pipe', 'oil'].filter((q) => f[q + 'Found'] && !f[q + 'Done']).length;
  if (!f.letter5read) return 'Museum mein Dadaji ki aakhri chitthi padho.';
  if (quests > 0) return `Gaon walon ke chhote kaam (${quests} baaki) — ya seedha faisla.`;
  return 'Ghanti bajao — sach ka faisla.';
}

export function chapterTag(chapter) {
  const c = CHAPTERS[chapter] || CHAPTERS[1];
  return c.tag;
}

// Bolne wala narration (Devanagari) — device ki apni Hindi voice se.
export const SPOKEN = {
  letters: {
    letter1: 'मीरा, अगर तुम ये पढ़ रही हो, तो मतलब मैं नहीं रहा। लाइटहाउस मत बेचना। रोशनी जलाओ। ताले का कोड: चालीस, शून्य, एक। मुझे माफ़ कर देना।',
    diary: 'मालाबार चोरी का जहाज़ था। तीन रोशनी का मतलब था खतरा। लेकिन उस रात किसी ने वो रोशनी भेजी जो हमने नहीं भेजी थी।',
    letter3: 'मीरा, मेरा दोस्त सुंदर था। उसने हमारा पैटर्न गद्दारों को बेच दिया। आज गाँव उसी को भगवान मानता है।',
    naksha: 'पाँच लाइटहाउस। क्रम याद रखना: लहर, मछली, लंगर, चिड़िया, चाँद।',
    letter4: 'इस पत्थर के नीचे मालाबार है। चालीस लोग। मैं उन्हें बचा नहीं पाया, और सच भी नहीं बताया। ये मेरा सबसे बड़ा पाप है।',
    letter5: 'ये कमरा मैंने उन आखिरी सालों में छुपके से बनाया था। अब फैसला तुम्हारा है। बस लाइटहाउस मत बेचना।',
  },
  hooks: {
    1: 'तुम आखिरी हो, मीरा।',
    2: 'एस ने धोखा दिया।',
    3: 'जो डूब गया, वो दोबारा ऊपर आएगा।',
    4: 'अब तुम तय करो — माफ़ करना है या बदला लेना है।',
    5: 'घंटी बजाओ। सच का फैसला करो।',
  },
  endings: {
    truth: 'मीरा ने सब कुछ सबके सामने रख दिया। गाँव टूटा, पर चालीस साल का झूठ खत्म हुआ।',
    silence: 'मीरा ने कुछ नहीं बताया। गाँव सोता रहा। सच चुप रहा, पर ज़िंदा रहा।',
    middle: 'मीरा ने सच को एक जगह रख दिया, जहाँ जो जानना चाहे जान सके। गाँव धीरे-धीरे ठीक हुआ।',
  },
};
