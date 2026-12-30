// =========================================================
// पौधों की सूची — Plants page ka POORA data isi file mein hai
//
// Naya paudha jodna ho → PLANTS mein neeche wale TEMPLATE jaisa ek object jodo. Bas.
// Chips, ginti, search, mausam ka carousel, tulna (compare) — sab apne aap update.
//
// Galti se koi field chhoot jaaye / galat ho jaaye to page NAHI tootega:
// plantsModel.js har entry jaanchta hai — kharab entry chhod deta hai aur
// dev mode mein console pe batata hai ki kya galat hai.
//
// TODO(client): asli list, kismein, dooriyan, mausam aur photos confirm karwane hain.
// =========================================================

/* ---------- TEMPLATE (copy karke bharo) ----------
{
  id: "jamun",                          // a-z, 0-9, "-" · URL mein jaata hai (/plants?plant=jamun) · badalna mat
  category: "fruit",                    // neeche CATEGORIES ki koi id
  name: { hi: "जामुन", en: "Jamun" },
  aka: ["jamun", "java plum"],          // search ke liye aur naam (Hinglish spelling bhi)
  line: { hi: "…", en: "…" },           // ek line — detail panel mein
  shot: "/plants/real/jamun-1.webp",    // card ki main photo — nursery mein thaili wala paudha (1:1)
  tree: "/plants/real/jamun-2.webp",    // doosri photo — fal ke saath (desktop hover + detail tab) (1:1)
  realPhotos: [],                       // client ki asli nursery photos (detail mein "असली पौधा" tab)
  real: true,                           // shot/tree client ki ASLI photos hain? (tab: पौधा · फल के साथ · और)
  grafted: true,                        // कलमी? (card pe tag)
  months: [6, 7, 8],                    // lagane ke mahine · 0 = जनवरी … 11 = दिसंबर
  harvest: [5, 6],                      // fal ke mahine (na ho to [] )
  spacing: [8, 8],                      // meter mein [lambai, chaudai] → "1 एकड़ में ~" apne aap
  step: 1,                              // + / − kitne se badhe (default 1 · bade order ke liye +10/+50/+100 alag se hain)
  varieties: [                          // kismein (optional) · img na ho to "shot" dikhegi
    { id: "ras-raj", name: { hi: "रसराज", en: "Rasraj" }, note: { hi: "…", en: "…" }, img: "/plants/jamun-rasraj.webp" },
  ],
  show: true,                           // false = site pe chhupa (data rehta hai)
},
-------------------------------------------------- */

// Chips isi order mein dikhte hain. Jis category mein ek bhi paudha nahi, uska chip apne aap chhupta hai.
export const CATEGORIES = [
  { id: "fruit", label: { hi: "फलदार", en: "Fruit" } },
  { id: "citrus", label: { hi: "नींबू वर्गीय", en: "Citrus" } },
  { id: "timber", label: { hi: "इमारती लकड़ी", en: "Timber" } },
  { id: "shade", label: { hi: "छायादार", en: "Shade" } },
  { id: "flower", label: { hi: "फूल वाले", en: "Flowering" } },
];

// Purane / doosre links ke liye — "/plants?cat=more" jaise
export const CATEGORY_ALIASES = { more: "fruit", fruits: "fruit", lemon: "citrus" };

// TODO(client): har paudhe ke mahine, dooriyan aur kismein confirm (UP ke hisaab se aam andaaza hai)
// Order = grid ka order. Asli photo (real: true) wale pehle; baaki (namoona photo) unke baad.
// TODO(client): pear, amla, teak, neem, gulmohar ki asli photos aate hi unhe bhi real: true karo.
export const PLANTS = [
  {
    id: "mango",
    size: { hi: "2–3 फ़ुट", en: "2–3 ft" },
    category: "fruit",
    name: { hi: "आम", en: "Mango" },
    aka: ["aam", "am", "mango", "dasheri", "dussehri", "langra", "chausa", "amrapali"],
    line: {
      hi: "फलों का राजा — उत्तर प्रदेश का सबसे प्यारा पेड़।",
      en: "The king of fruits — Uttar Pradesh's favourite tree.",
    },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/mango-1.webp",
    tree: "/plants/real/mango-2.webp",
    real: true,
    grafted: true,
    months: [6, 7, 8],
    harvest: [5, 6],
    spacing: [10, 10],
    varieties: [
      {
        id: "dasheri",
        name: { hi: "दशहरी", en: "Dasheri" },
        note: { hi: "लंबा, मीठा और बिना रेशे का", en: "Long, sweet and fibreless" },
        img: "/plants/mango-dasheri.webp",
      },
      {
        id: "langra",
        name: { hi: "लंगड़ा", en: "Langra" },
        note: { hi: "पकने पर भी हरा, ख़ूब ख़ुशबूदार", en: "Stays green when ripe, very aromatic" },
        img: "/plants/mango-langra.webp",
      },
      {
        id: "chausa",
        name: { hi: "चौसा", en: "Chausa" },
        note: { hi: "बड़ा और बहुत रसीला, देर से पकता है", en: "Large and very juicy, ripens late" },
        img: "/plants/mango-chausa.webp",
      },
      {
        id: "amrapali",
        name: { hi: "आम्रपाली", en: "Amrapali" },
        note: { hi: "छोटा पेड़, गहरा नारंगी गूदा — घर के लिए भी", en: "Compact tree, deep orange flesh — great for homes" },
        img: "/plants/mango-amrapali.webp",
      },
      {
        id: "miyazaki",
        name: { hi: "मियाज़ाकी", en: "Miyazaki" },
        // TODO(photo): public/plants/varieties/mango-miyazaki.webp aate hi → img: "/plants/varieties/mango-miyazaki.webp",
      },
    ],
  },
  {
    id: "guava",
    category: "fruit",
    name: { hi: "अमरूद", en: "Guava" },
    aka: ["amrud", "amrood", "amarood", "guava", "taiwan", "pink", "golden", "red diamond", "red king", "black diamond", "barf khana", "hisar", "safeda"],
    line: {
      hi: "जल्दी फल देने वाला, घर और बाग़ दोनों के लिए।",
      en: "Quick to bear fruit — for homes and orchards alike.",
    },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/guava-1.webp",
    tree: "/plants/real/guava-2.webp",
    real: true,
    grafted: true,
    months: [1, 2, 6, 7, 8],
    harvest: [10, 11, 0],
    spacing: [6, 6],
    size: { hi: "1.5–2 फ़ुट", en: "1.5–2 ft" },
    // Rate list (Dec 2026) ki 7 kismein — har kism ka apna rate (rateList.js)
    // TODO(photo): Muse se banwa ke public/plants/varieties/ mein daalo, phir kism mein img jodo:
    //   guava-golden-8 · guava-red-diamond · guava-red-king · guava-black-diamond · guava-barf-khana · guava-hisar-safeda (.webp, 1:1)
    //   Tab tak amrud ki apni photo dikhti hai.
    varieties: [
      {
        id: "taiwan-pink",
        name: { hi: "ताइवान पिंक", en: "Taiwan Pink" },
        note: { hi: "अंदर से गुलाबी, स्वाद में मीठा", en: "Pink inside, sweet to taste" },
        img: "/plants/guava-taiwan.webp",
      },
      { id: "golden-8", name: { hi: "गोल्डन 8", en: "Golden 8" } },
      { id: "red-diamond", name: { hi: "रेड डायमंड", en: "Red Diamond" } },
      { id: "red-king", name: { hi: "रेड किंग", en: "Red King" } },
      { id: "black-diamond", name: { hi: "ब्लैक डायमंड", en: "Black Diamond" } },
      { id: "barf-khana", name: { hi: "बर्फ़ ख़ाना", en: "Barf Khana" } },
      { id: "hisar-safeda", name: { hi: "हिसार सफ़ेदा", en: "Hisar Safeda" } },
    ],
  },
  {
    id: "litchi",
    size: { hi: "1.5–2.5 फ़ुट", en: "1.5–2.5 ft" },
    category: "fruit",
    name: { hi: "लीची", en: "Litchi" },
    aka: ["lichi", "litchi", "lychee", "shahi", "longan", "logan"],
    line: { hi: "गर्मियों की मिठास — रसीली, ख़ुशबूदार।", en: "The sweetness of summer — juicy and fragrant." },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/litchi-1.webp",
    real: true,
    grafted: true,
    months: [7, 8],
    harvest: [4, 5],
    spacing: [10, 10],
    varieties: [
      { id: "shahi", name: { hi: "शाही", en: "Shahi" }, note: { hi: "गहरा लाल, बहुत मीठा", en: "Deep red, very sweet" } },
      { id: "china", name: { hi: "चाइना", en: "China" }, note: { hi: "बड़ा फल, थोड़ी देर से", en: "Bigger fruit, a little later" } },
      {
        id: "longan",
        name: { hi: "लोंगन (भूरी लीची)", en: "Longan (brown litchi)" },
        note: { hi: "भूरा छिलका, सफ़ेद मीठा गूदा", en: "Brown skin, sweet white flesh" },
        img: "/plants/new/litchi-longan.webp",
      },
    ],
  },
  {
    id: "chikoo",
    size: { hi: "1–2 फ़ुट", en: "1–2 ft" },
    category: "fruit",
    name: { hi: "चीकू", en: "Chikoo" },
    aka: ["chiku", "chikoo", "sapota", "sapodilla", "kalipatti"],
    line: { hi: "शहद जैसा मीठा, साल में दो बार फल।", en: "Honey-sweet, fruits twice a year." },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/chikoo-1.webp",
    tree: "/plants/real/chikoo-2.webp",
    real: true,
    grafted: true,
    months: [1, 2, 6, 7, 8],
    harvest: [1, 2, 3],
    spacing: [8, 8],
    varieties: [
      { id: "kalipatti", name: { hi: "काली पत्ती", en: "Kalipatti" }, note: { hi: "मीठा, अंडाकार फल", en: "Sweet, oval fruit" } },
      { id: "cricket-ball", name: { hi: "क्रिकेट बॉल", en: "Cricket Ball" }, note: { hi: "बड़ा, गोल फल", en: "Big, round fruit" } },
    ],
  },
  {
    id: "kinnow",
    size: { hi: "2–3 फ़ुट", en: "2–3 ft" },
    category: "citrus",
    name: { hi: "किन्नू", en: "Kinnow" },
    aka: ["kinnu", "kinnow", "kino", "santra", "mandarin", "orange"],
    line: { hi: "सर्दियों का रसीला संतरा — जूस के लिए सबसे अच्छा।", en: "Winter's juicy mandarin — best for juice." },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/kinnow-1.webp",
    tree: "/plants/real/kinnow-2.webp",
    real: true,
    grafted: true,
    months: [1, 2, 6, 7, 8],
    harvest: [11, 0, 1],
    spacing: [6, 6],
  },
  {
    id: "mosambi",
    size: { hi: "2–3 फ़ुट", en: "2–3 ft" },
    category: "citrus",
    name: { hi: "मौसमी", en: "Mosambi" },
    aka: ["mosambi", "mausami", "musambi", "sweet lime", "sweet lemon"],
    line: { hi: "हल्का मीठा, रस से भरा — हर घर का फल।", en: "Mildly sweet and full of juice — a household favourite." },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/mosambi-1.webp",
    tree: "/plants/real/mosambi-2.webp",
    real: true,
    grafted: true,
    months: [1, 2, 6, 7, 8],
    harvest: [9, 10, 11],
    spacing: [6, 6],
  },
  {
    id: "lemon",
    category: "citrus",
    name: { hi: "नींबू", en: "Lemon" },
    aka: ["nimbu", "neembu", "nimboo", "lemon", "lime", "kagzi", "kagji", "sharbati", "balaji", "kumbhkar", "pant"],
    line: { hi: "पतला छिलका, ख़ूब रस — साल भर काम का।", en: "Thin skin, lots of juice — useful all year." },
    // Client ki asli nursery photos (scripts/build-real-photos.py)
    shot: "/plants/real/lemon-1.webp",
    tree: "/plants/real/lemon-2.webp",
    real: true,
    grafted: true,
    months: [1, 2, 6, 7, 8],
    harvest: [6, 7, 8, 9],
    spacing: [6, 6],
    // Rate list: 5 kismein, sab ek rate
    // TODO(photo): public/plants/varieties/lemon-sahi-sarbati · lemon-balaji · lemon-kumbhkar · lemon-pant-1 (.webp, 1:1) → img jodo
    varieties: [
      { id: "kagzi", name: { hi: "कागज़ी नींबू", en: "Kagzi Nimbu" }, img: "/plants/real/lemon-1.webp" },
      { id: "sahi-sarbati", name: { hi: "साही शरबती", en: "Sahi Sarbati" } },
      { id: "balaji", name: { hi: "बालाजी नींबू", en: "Balaji Nimbu" } },
      { id: "kumbhkar", name: { hi: "कुंभकार नींबू", en: "Kumbhkar Nimbu" } },
      { id: "pant-lemon-1", name: { hi: "पंत लेमन 1", en: "Pant Lemon 1" } },
    ],
  },
  {
    id: "pear",
    category: "fruit",
    name: { hi: "नाशपाती", en: "Pear" },
    aka: ["nashpati", "naspati", "pear", "patharnakh"],
    line: { hi: "कुरकुरी और रसीली — सर्दियों में लगाइए।", en: "Crisp and juicy — plant it in winter." },
    shot: "/plants/pear.webp",
    tree: "/hero-trees/pear.webp",
    grafted: true,
    months: [11, 0, 1],
    harvest: [6, 7],
    spacing: [6, 6],
  },
  {
    id: "amla",
    size: { hi: "2–2.5 फ़ुट", en: "2–2.5 ft" },
    category: "fruit",
    name: { hi: "आँवला", en: "Amla" },
    aka: ["amla", "aonla", "anwla", "awla", "gooseberry", "indian gooseberry"],
    line: { hi: "सेहत का ख़ज़ाना — कम देखभाल में भरपूर फल।", en: "A health treasure — plenty of fruit, little care." },
    shot: "/plants/amla.webp",
    tree: "/hero-trees/amla.webp",
    grafted: true,
    months: [6, 7, 8],
    harvest: [10, 11, 0],
    spacing: [8, 8],
    varieties: [
      { id: "na-7", name: { hi: "NA-7", en: "NA-7" }, note: { hi: "बड़ा फल, भरपूर पैदावार", en: "Big fruit, heavy yield" } },
      { id: "chakaiya", name: { hi: "चकैया", en: "Chakaiya" }, note: { hi: "अचार-मुरब्बे के लिए", en: "Great for pickle and murabba" } },
    ],
  },
  {
    id: "teak",
    size: { hi: "1–2 फ़ुट", en: "1–2 ft" },
    category: "timber",
    name: { hi: "सागवान", en: "Teak" },
    aka: ["sagwan", "sagon", "sagaun", "teak", "timber"],
    line: { hi: "मज़बूत, क़ीमती लकड़ी — आने वाले कल की बचत।", en: "Strong, valuable timber — savings for tomorrow." },
    shot: "/plants/teak.webp",
    tree: "/hero-trees/teak.webp",
    grafted: false,
    months: [5, 6, 7],
    harvest: [],
    spacing: [3, 3],
  },
  {
    id: "neem",
    size: { hi: "2–3 फ़ुट", en: "2–3 ft" },
    category: "shade",
    name: { hi: "नीम", en: "Neem" },
    aka: ["neem", "nim", "margosa"],
    line: { hi: "घनी छाँव और साफ़ हवा — आँगन का साथी।", en: "Dense shade and clean air — a courtyard companion." },
    shot: "/plants/neem.webp",
    tree: "/hero-trees/neem.webp",
    grafted: false,
    months: [6, 7, 8],
    harvest: [],
    spacing: [6, 6],
  },
  {
    id: "gulmohar",
    category: "flower",
    name: { hi: "गुलमोहर", en: "Gulmohar" },
    aka: ["gulmohar", "gulmohur", "flame tree", "flame of the forest", "flower"],
    line: { hi: "गर्मियों में लाल-नारंगी फूलों की छतरी।", en: "A canopy of red-orange blooms every summer." },
    shot: "/plants/gulmohar.webp",
    tree: "/hero-trees/gulmohar.webp",
    grafted: false,
    months: [6, 7, 8],
    harvest: [],
    spacing: [8, 8],
  },

  // ---------- Checkout ke rate-list wale paudhe (Dec 2026, e-commerce redesign) ----------
  // TODO(client): asli photo, line, mahine, doori — Paji se. Tab tak khaali (kuch gadha nahi).
  {
    id: "papaya",
    category: "fruit",
    name: { hi: "पपीता", en: "Papaya" },
    aka: ["papita", "papeeta", "papaya", "red baby", "red lady", "15 number"],
    line: { hi: "8–10 महीने में फल — सबसे जल्दी कमाई।", en: "Fruit in 8–10 months — the quickest return." },
    shot: "/plants/checkout/papaya.webp",
    grafted: false,
    varieties: [
      {
        id: "red-baby",
        name: { hi: "रेड बेबी", en: "Red Baby" },
        note: { hi: "लाल गूदा, मीठा", en: "Red flesh, sweet" },
        img: "/plants/new/papaya-red-baby.webp",
      },
      { id: "15-number", name: { hi: "15 नंबर", en: "15 Number" }, img: "/plants/new/papaya-15-number.webp" },
    ],
  },
  {
    id: "banana",
    category: "fruit",
    name: { hi: "केला", en: "Banana" },
    aka: ["kela", "banana", "g9", "g 9", "grand naine"],
    line: { hi: "टिशू-कल्चर पौधा — 11–14 महीने में पहली घार।", en: "Tissue-culture plant — first bunch in 11–14 months." },
    shot: "/plants/checkout/banana.webp",
    grafted: false,
    varieties: [
      {
        id: "g9",
        name: { hi: "G9 (ग्रैंड नैन)", en: "G9 (Grand Naine)" },
        note: { hi: "टिशू-कल्चर पौधा", en: "Tissue-culture plant" },
        img: "/plants/new/banana-g9.webp",
      },
    ],
  },
  {
    id: "apple",
    size: { hi: "3–4 फ़ुट", en: "3–4 ft" },
    category: "fruit",
    name: { hi: "सेब", en: "Apple" },
    aka: ["seb", "sev", "apple", "harman", "hariman", "hrmn 99", "harman 99"],
    line: { hi: "मैदानी इलाक़ों में भी फल देने वाला सेब।", en: "An apple that fruits in the plains too." },
    shot: "/plants/new/apple.webp",
    grafted: true,
    varieties: [
      {
        id: "harman-99",
        name: { hi: "हरिमन 99 (HRMN-99)", en: "Harman 99 (HRMN-99)" },
        note: { hi: "कम ठंड वाली किस्म — 3–4 फ़ुट पौधा", en: "Low-chill variety — 3–4 ft plant" },
        img: "/plants/new/apple-harman-99.webp",
      },
    ],
  },
  {
    id: "dragon-fruit",
    category: "fruit",
    name: { hi: "ड्रैगन फ्रूट", en: "Dragon Fruit" },
    aka: ["dragon", "dragon fruit", "pitaya", "kamalam", "ड्रैगन"],
    line: { hi: "कम पानी, ऊँचा दाम — खंभे पर चढ़ने वाली बेल।", en: "Low water, high price — a climbing cactus on a pole." },
    shot: "/plants/new/dragon-fruit.webp",
    grafted: false,
    varieties: [
      {
        id: "vietnam-white",
        name: { hi: "वियतनाम व्हाइट", en: "Vietnam White" },
        note: { hi: "गुलाबी छिलका, सफ़ेद गूदा", en: "Pink skin, white flesh" },
        img: "/plants/new/dragon-vietnam-white.webp",
      },
      {
        id: "american-beauty",
        name: { hi: "अमेरिकन ब्यूटी", en: "American Beauty" },
        note: { hi: "गहरा बैंगनी-लाल गूदा", en: "Deep purple-red flesh" },
        img: "/plants/new/dragon-american-beauty.webp",
      },
      {
        id: "royal-red",
        name: { hi: "रॉयल रेड", en: "Royal Red" },
        note: { hi: "लाल गूदा", en: "Red flesh" },
        img: "/plants/new/dragon-royal-red.webp",
      },
      {
        id: "physical-graffiti",
        name: { hi: "फ़िज़िकल ग्रैफ़िटी", en: "Physical Graffiti" },
        note: { hi: "हल्का गुलाबी गूदा", en: "Light pink flesh" },
        img: "/plants/new/dragon-physical-graffiti.webp",
      },
      {
        id: "yellow-dragon",
        name: { hi: "येलो ड्रैगन", en: "Yellow Dragon" },
        note: { hi: "पीला छिलका, सफ़ेद गूदा", en: "Yellow skin, white flesh" },
        img: "/plants/new/dragon-yellow-dragon.webp",
      },
    ],
  },
  {
    id: "pomegranate",
    size: { hi: "2–2.5 फ़ुट", en: "2–2.5 ft" },
    category: "fruit",
    name: { hi: "अनार", en: "Pomegranate" },
    aka: ["anar", "anaar", "pomegranate"],
    shot: "/plants/checkout/pomegranate.webp",
    grafted: false,
  },
  {
    id: "fig",
    size: { hi: "1–2 फ़ुट", en: "1–2 ft" },
    category: "fruit",
    name: { hi: "अंजीर", en: "Fig" },
    aka: ["anjeer", "anjir", "fig"],
    shot: "/plants/checkout/fig.webp",
    grafted: false,
  },
  {
    id: "avocado",
    size: { hi: "2–4 फ़ुट", en: "2–4 ft" },
    category: "fruit",
    name: { hi: "एवोकाडो", en: "Avocado" },
    aka: ["avocado", "makhanphal"],
    shot: "/plants/checkout/avocado.webp",
    grafted: false,
  },
  {
    id: "eucalyptus",
    size: { hi: "1 फ़ुट", en: "1 ft" },
    category: "timber",
    name: { hi: "यूकेलिप्टस", en: "Eucalyptus" },
    aka: ["eucalyptus", "safeda", "safeda ped", "nilgiri"],
    shot: "/plants/checkout/eucalyptus.webp",
    grafted: false,
  },
  {
    id: "poplar",
    size: { hi: "12 फ़ुट", en: "12 ft" },
    category: "timber",
    name: { hi: "पॉपलर", en: "Poplar" },
    aka: ["poplar", "popular"],
    shot: "/plants/checkout/poplar.webp",
    grafted: false,
  },
  {
    id: "mahogany",
    size: { hi: "2–4 फ़ुट", en: "2–4 ft" },
    category: "timber",
    name: { hi: "महोगनी", en: "Mahogany" },
    aka: ["mahogany", "mahogni"],
    shot: "/plants/checkout/mahogany.webp",
    grafted: false,
  },
  {
    id: "sandalwood",
    size: { hi: "1 फ़ुट", en: "1 ft" },
    category: "timber",
    name: { hi: "चंदन", en: "Sandalwood" },
    aka: ["chandan", "sandalwood", "sandal"],
    shot: "/plants/checkout/sandalwood.webp",
    grafted: false,
  },
  {
    id: "toon",
    size: { hi: "2–3 फ़ुट", en: "2–3 ft" },
    category: "timber",
    name: { hi: "तून", en: "Toon" },
    aka: ["toon", "tun", "toona"],
    shot: "/plants/checkout/toon.webp",
    grafted: false,
  },
  {
    id: "shisham",
    size: { hi: "2–3 फ़ुट", en: "2–3 ft" },
    category: "timber",
    name: { hi: "शीशम", en: "Shisham" },
    aka: ["shisham", "sheesham", "sisu", "sissoo"],
    shot: "/plants/checkout/shisham.webp",
    grafted: false,
  },
  // Rate list (Dec 2026) ki size table mein — rate abhi nahi (site pe "रेट पूछें")
  {
    id: "rudraksh",
    category: "shade",
    size: { hi: "1–3 फ़ुट", en: "1–3 ft" },
    name: { hi: "रुद्राक्ष", en: "Rudraksh" },
    aka: ["rudraksh", "rudraksha", "rudrax", "rudraaksh"],
    shot: "/plants/checkout/rudraksh.webp",
    grafted: false,
    // TODO(photo): public/plants/checkout/rudraksh.webp (Muse, 1:1) aate hi ye line hatao — tab tak site pe chhupa
    show: false,
  },
];
