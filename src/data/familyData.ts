export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  generation: "parents" | "birthParents" | "center" | "children";
  relationDetail: string;
  dedication: string;
}

export interface VideoChapter {
  id: number;
  startSec: number;
  endSec: number;
  imageUrl: string;
  kicker: string;
  title: string;
  subtitle: string;
  names: string;
}

export const ASSETS = {
  bouquet: "/src/assets/images/hero_mother_bouquet_1795701238274.jpg",
  familyHearth: "/src/assets/images/tribute_family_hearth_1795701238409.jpg",
  gardenBlossom: "/src/assets/images/tribute_garden_blossom_1795701239081.jpg",
  goldenLanterns: "/src/assets/images/tribute_golden_lanterns_1795701238269.jpg",
};

export const MOTHER_PROFILE = {
  name: "Xamidaxon",
  birthDate: "26.11.1984",
  celebrationDate: "26.11.2026",
  age: 42,
  husband: "Ikromjon",
  sons: ["Islomjon", "Abubakir"],
  daughter: "Rayyonaxon",
  mother: "Ashurxon",
  birthMother: "Muqaddamxon",
  father: "Ne'matjon",
  birthFather: "Muhammadali",
};

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: "nematjon",
    name: "Ne'matjon",
    role: "Otalari",
    generation: "parents",
    relationDetail: "Hayot yo'llarida duogo'y suyanch",
    dedication:
      "Xamidaxonning har bir qadamini duo bilan yoritib turgan aziz otajonlari Ne'matjonning ezgu tilaklari va oq fotihalari hamisha hamroh bo'lsin.",
  },
  {
    id: "ashurxon",
    name: "Ashurxon",
    role: "Onalari",
    generation: "parents",
    relationDetail: "Mehr va tarbiya chashmasi",
    dedication:
      "Onalik mehri, sabri va go'zal tarbiyasini bergan aziz onajonlari Ashurxonga cheksiz hurmat va tashakkur bilan.",
  },
  {
    id: "muhammadali",
    name: "Muhammadali",
    role: "Tug'ishgan otalari",
    generation: "birthParents",
    relationDetail: "Asl ildiz va faxr manbai",
    dedication:
      "Hayot ato etgan aziz otalari Muhammadali nomi har doim e'zozda va shukronalik duolarimizda yashaydi.",
  },
  {
    id: "muqaddamxon",
    name: "Muqaddamxon",
    role: "Tug'ishgan onalari",
    generation: "birthParents",
    relationDetail: "Birinchi nafas va ilohiy mehr",
    dedication:
      "Dunyoga keltirgan, qalblariga eng pok tuyg'ularni joylagan aziz onalari Muqaddamxonga chuqur ehtirom va minnatdorlik.",
  },
  {
    id: "ikromjon",
    name: "Ikromjon",
    role: "Turmush o'rtoqlari",
    generation: "center",
    relationDetail: "Umr yo'ldoshi · Oila tayanchi",
    dedication:
      "Xamidaxon, hayotimning eng go'zal fasli, uyimizning fayzu barakasi. Ikromjon nomidan har bir kuningiz bugungidek nurli va baxtli bo'lishini tilayman.",
  },
  {
    id: "islomjon",
    name: "Islomjon",
    role: "To'ng'ich o'g'illari",
    generation: "children",
    relationDetail: "Birinchi quvonch va faxr",
    dedication:
      "Onajonim Xamidaxon, sizning duoyingiz bilan kamol topayapman. Doimo sog'-salomat bo'lib, yuzingizdan tabassum arimasin!",
  },
  {
    id: "abubakir",
    name: "Abubakir",
    role: "O'g'illari",
    generation: "children",
    relationDetail: "Umid va quvvat qanoti",
    dedication:
      "Mehribon onajonim, bugungi 42 yoshingiz muborak bo'lsin! Siz bizning eng katta boyligimiz va ilhom manbaimizsiz.",
  },
  {
    id: "rayyonaxon",
    name: "Rayyonaxon",
    role: "Erkatoy qizlari",
    generation: "children",
    relationDetail: "Qalblarining malikasi va sirdoshi",
    dedication:
      "Jannatim onam, mening eng yaqin sirdoshim! Sizni dunyodagi hamma narsadan ko'ra ko'proq yaxshi ko'raman, tug'ilgan kuningiz muborak!",
  },
];

export const LONG_BIRTHDAY_SPEECH_UZ = `Assalomu alaykum, qalbi quyoshdek iliq, mehri daryo, uyimizning fayzu barakasi bo'lgan aziz va muhtarama onajonimiz Xamidaxon!

Bugun taqvimning eng nurafshon, eng quvonchli kuni — yigirma oltinchi noyabr. Bundan roppa-rosa qirq ikki yil muqaddam, ming to'qqiz yuz sakson to'rtinchi yilning ayni shu go'zal kunida dunyoga kelib, atrofingizdagi barcha insonlar hayotiga baxt, sokinlik va mehr olib kirdingiz.

Sizning bugungi qutlug' ayyomingizda sizni dunyoga keltirgan aziz ota-onalaringiz Muhammadali va Muqaddamxonga, hamda sizga cheksiz mehr va go'zal tarbiya berib ulg'aytirgan mehribon ota-onangiz Ne'matjon va Ashurxonga chuqur ta'zim va shukronalar aytamiz. Ularning pok duolari sizni hamisha asrab yursin.

Xamidaxon, siz sadoqatli va g'amxo'r turmush o'rtog'ingiz Ikromjon bilan birgalikda mehr, sabr va o'zaro hurmat ustiga qurilgan eng go'zal oila qo'rg'onini yaratdingiz. Bugun esa ikki azamat o'g'lingiz — Islomjon va Abubakir hamda erkatoy va lobar qizingiz Rayyonaxon sizning mehnatlaringiz, tungi duolaringiz va bitmas-tuganmas mehringiz mevasidir.

Onajon, har bir tabassumingiz biz uchun eng oliy mukofot, har bir so'zingiz hayot yo'limizdagi eng ishonchli mayoqdir. Allohdan sizga mustahkam sog'liq, uzoq va mazmunli umr, Ikromjon dadamiz bilan qo'sha qarib, Islomjon, Abubakir va Rayyonaxonning baxt-u kamolini ko'rib yurishingizni tilab qolamiz.

Tug'ilgan kuningiz muborak bo'lsin, aziz Onajon!`;

export const SONG_LYRICS_BU_MENING_ONAM = {
  title: "Bu mening onam",
  subtitle: "Xamidaxon uchun maxsus kuy va satrlar",
  verses: [
    [
      "Tong sahardan duo qilib uyg'ongan,",
      "Farzandlari baxtini deb quvongan,",
      "Yuragida quyosh kabi nur yongan —",
      "Bu mening onam, jonim onamdir.",
    ],
    [
      "Yigirma oltinchi noyabr — baxtli kun,",
      "Gullar ochar bog'larda bugun siz uchun,",
      "Ikromjon, Islomjon, Abubakir hamda Rayyonaxon,",
      "Bir ovozdan aytar: baxtli bo'ling har on!",
    ],
    [
      "Ne'matjon, Ashurxon duosi sizda,",
      "Muhammadali, Muqaddamxon nuri ko'zingizda,",
      "Qirq ikki bahorning go'zal tongida,",
      "Omon bo'ling doim bizning bag'rimizda.",
    ],
  ],
};

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 1,
    startSec: 0,
    endSec: 8,
    imageUrl: ASSETS.bouquet,
    kicker: "26.11.1984 — 26.11.2026",
    title: "Tug'ilgan Kuningiz Muborak, Xamidaxon",
    subtitle: "Qirq ikki yillik nur, mehr va go'zallik bayrami",
    names: "Aziz Onajonimizga bag'ishlanadi",
  },
  {
    id: 2,
    startSec: 8,
    endSec: 16,
    imageUrl: ASSETS.gardenBlossom,
    kicker: "Ildizlar va Duolar",
    title: "Ota-Onalar Duosi — Mangulik Nuri",
    subtitle: "Sizga hayot va mehr bergan muhtaram zotlarga ehtirom",
    names: "Ne'matjon · Ashurxon · Muhammadali · Muqaddamxon",
  },
  {
    id: 3,
    startSec: 16,
    endSec: 24,
    imageUrl: ASSETS.familyHearth,
    kicker: "Baxtli Oila Qo'rg'oni",
    title: "Ikromjon va Xamidaxon Xonadoni",
    subtitle: "Muhabbat, sadoqat va osoyishta xonadon fayzi",
    names: "Umr yo'ldoshi: Ikromjon",
  },
  {
    id: 4,
    startSec: 24,
    endSec: 33,
    imageUrl: ASSETS.bouquet,
    kicker: "Uch Qanot — Uch Yulduz",
    title: "Farzandlar Qalbidagi Eng Aziz Inson",
    subtitle: "Ikki azamat o'g'il va bir lobar qizning cheksiz muhabbati",
    names: "Islomjon · Abubakir · Rayyonaxon",
  },
  {
    id: 5,
    startSec: 33,
    endSec: 41,
    imageUrl: ASSETS.gardenBlossom,
    kicker: "Bu Mening Onam",
    title: "Har Bir Tabassumingiz — Bizning Baxtimiz",
    subtitle: "Sog'liq, xotirjamlik va yuz yoshgacha barakali umr tilaymiz",
    names: "Qalblarimizdagi abadiy bahor",
  },
  {
    id: 6,
    startSec: 41,
    endSec: 48,
    imageUrl: ASSETS.goldenLanterns,
    kicker: "26 Noyabr Bayram Ayyomi",
    title: "42 Yoshingiz Muborak Bo'lsin, Onajon!",
    subtitle: "Butun oila sizni cheksiz yaxshi ko'radi",
    names: "Ikromjon, Islomjon, Abubakir, Rayyonaxon",
  },
];
