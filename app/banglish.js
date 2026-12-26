// Banglish replies are shown in Latin letters. Spoken Bengali often comes back
// transcribed in Bengali script, so spell it the way people type Banglish:
// "ঠিক আছে, ইউটিউব খুলে দিয়েছি।" becomes "thik ache, YouTube khule diyechi."
const nfc = (text) => text.normalize("NFC");

const consonants = {
  ক: "k",
  খ: "kh",
  গ: "g",
  ঘ: "gh",
  ঙ: "ng",
  চ: "ch",
  ছ: "chh",
  জ: "j",
  ঝ: "jh",
  ঞ: "n",
  ট: "t",
  ঠ: "th",
  ড: "d",
  ঢ: "dh",
  ণ: "n",
  ত: "t",
  থ: "th",
  দ: "d",
  ধ: "dh",
  ন: "n",
  প: "p",
  ফ: "f",
  ব: "b",
  ভ: "bh",
  ম: "m",
  য: "j",
  র: "r",
  ল: "l",
  শ: "sh",
  ষ: "sh",
  স: "s",
  হ: "h",
};
const nukta = {
  ড: "r",
  ঢ: "rh",
  য: "y",
};
const vowels = {
  অ: "o",
  আ: "a",
  ই: "i",
  ঈ: "i",
  উ: "u",
  ঊ: "u",
  ঋ: "ri",
  এ: "e",
  ঐ: "oi",
  ও: "o",
  ঔ: "ou",
};
const signs = {
  "া": "a",
  "ি": "i",
  "ী": "i",
  "ু": "u",
  "ূ": "u",
  "ৃ": "ri",
  "ে": "e",
  "ৈ": "oi",
  "ো": "o",
  "ৌ": "ou",
};
const virama = "্",
  dot = "়",
  khandaTa = "ৎ",
  anusvara = "ং",
  chandrabindu = "ঁ",
  visarga = "ঃ";

// Common Bengali words and English tech terms written in Bengali script.
const words = new Map(
  Object.entries({
    হ্যাঁ: "hya",
    না: "na",
    আমি: "ami",
    তুমি: "tumi",
    আপনি: "apni",
    আমার: "amar",
    তোমার: "tomar",
    আপনার: "apnar",
    আমাকে: "amake",
    এখন: "ekhon",
    এটা: "eta",
    ওটা: "ota",
    এই: "ei",
    ওই: "oi",
    কী: "ki",
    কি: "ki",
    কেন: "keno",
    কোথায়: "kothay",
    কীভাবে: "kibhabe",
    কিভাবে: "kibhabe",
    কেমন: "kemon",
    কত: "koto",
    সব: "sob",
    কিছু: "kichu",
    ঠিক: "thik",
    আছে: "ache",
    আছি: "achi",
    আছো: "acho",
    আছেন: "achen",
    নেই: "nei",
    নাই: "nai",
    আর: "ar",
    এবং: "ebong",
    কিন্তু: "kintu",
    তবে: "tobe",
    যদি: "jodi",
    তাহলে: "tahole",
    তারপর: "tarpor",
    আগে: "age",
    পরে: "pore",
    ভালো: "bhalo",
    খুব: "khub",
    একটু: "ektu",
    একটা: "ekta",
    এখানে: "ekhane",
    ওখানে: "okhane",
    সেখানে: "sekhane",
    চলো: "cholo",
    দেখো: "dekho",
    দেখুন: "dekhun",
    বলো: "bolo",
    বলুন: "bolun",
    খোলো: "kholo",
    খুলুন: "khulun",
    খুলে: "khule",
    করো: "koro",
    করুন: "korun",
    করে: "kore",
    করছি: "korchi",
    করেছি: "korechi",
    দাও: "dao",
    দিন: "din",
    দিয়ে: "diye",
    দিয়েছি: "diyechi",
    নাও: "nao",
    নিন: "nin",
    হয়ে: "hoye",
    হয়েছে: "hoyeche",
    হবে: "hobe",
    ছিল: "chilo",
    বন্ধ: "bondho",
    নিচে: "niche",
    উপরে: "upore",
    বাঁদিকে: "badike",
    ডানদিকে: "dandike",
    নতুন: "notun",
    পুরোনো: "purono",
    পুরনো: "purono",
    পাঠাও: "pathao",
    পাঠান: "pathan",
    পাঠিয়ে: "pathiye",
    পাঠিয়েছি: "pathiyechi",
    মুছে: "muche",
    ফেলো: "felo",
    ফেলুন: "felun",
    দাঁড়াও: "darao",
    থামো: "thamo",
    আচ্ছা: "achha",
    ধন্যবাদ: "dhonnobad",
    বাংলা: "Bangla",
    ক্লিক: "click",
    স্ক্রল: "scroll",
    স্ক্রিন: "screen",
    ইউটিউব: "YouTube",
    সার্চ: "search",
    ভিডিও: "video",
    বাটন: "button",
    বাটনে: "button e",
    বোটাম: "button",
    ওপেন: "open",
    টাইপ: "type",
    ব্রাউজার: "browser",
    ক্রোম: "Chrome",
    উইন্ডো: "window",
    গুগল: "Google",
    নোটপ্যাড: "Notepad",
    ক্যালকুলেটর: "calculator",
    সেটিংস: "settings",
    সেটিং: "setting",
    ফাইল: "file",
    ফোল্ডার: "folder",
    অ্যাপ: "app",
    লিংক: "link",
    লিঙ্ক: "link",
    পেজ: "page",
    ট্যাব: "tab",
    মেসেজ: "message",
    ইমেইল: "email",
    ইমেল: "email",
    ডিলিট: "delete",
    ওকে: "okay",
    সরি: "sorry",
    প্লিজ: "please",
    টাস্ক: "task",
    মাউস: "mouse",
    কিবোর্ড: "keyboard",
    ডাউনলোড: "download",
    আপলোড: "upload",
    চ্যানেল: "channel",
    অপশন: "option",
    বক্স: "box",
    এরর: "error",
    ইন্টারনেট: "internet",
    ওয়েবসাইট: "website",
    অ্যাকাউন্ট: "account",
  }).map(([bengali, latin]) => [nfc(bengali), latin]),
);

function parse(word) {
  const units = [];
  for (const ch of word) {
    const last = units.at(-1);
    if (consonants[ch]) {
      // Handle য-phala and ক্ষ / জ্ঞ conjunct nuances cleanly.
      if (ch === "ষ" && last?.raw === "ক" && last.v === "") {
        last.c = units.length === 1 ? "kh" : "kkh";
        last.v = "o*";
        last.conjunct = true;
        continue;
      }
      if (ch === "ঞ" && last?.raw === "জ" && last.v === "") {
        last.c = units.length === 1 ? "gy" : "gg";
        last.v = "o*";
        last.conjunct = true;
        continue;
      }
      const afterVirama = Boolean(last?.c && last.v === "");
      const c =
        ch === "য" && afterVirama
          ? "y"
          : ch === "ব" && afterVirama && ["স", "শ", "দ"].includes(last.raw)
            ? "w"
            : consonants[ch];
      units.push({ raw: ch, c, v: "o*", conjunct: afterVirama });
    } else if (ch === khandaTa) {
      units.push({ raw: ch, c: "t", v: "" });
    } else if (vowels[ch]) {
      units.push({ c: "", v: vowels[ch], initial: true });
    } else if (ch === dot && last?.raw && nukta[last.raw]) {
      last.c = nukta[last.raw];
    } else if (signs[ch] && last?.c) {
      last.v = signs[ch];
    } else if (ch === virama && last?.c) {
      last.v = "";
    } else if (ch === anusvara && last) {
      last.anusvara = true;
    } else if (ch === chandrabindu && last) {
      last.chandrabindu = true;
    } else if (ch === visarga && last) {
      last.visarga = true;
    }
  }
  return units;
}

// Bengali drops the inherent "o" at the end of most words (except after
// consonant clusters such as "bondho") and between two pronounced syllables
// ("korte", "bujhte").
function dropInherent(units) {
  const n = units.length;
  const last = units[n - 1];
  if (
    n > 1 &&
    last.v === "o*" &&
    !last.conjunct &&
    !last.anusvara &&
    !last.visarga
  )
    last.v = "";
  for (let i = n - 2; i > 0; i--) {
    const u = units[i];
    if (u.v !== "o*" || u.conjunct || u.anusvara || !u.c) continue;
    if (units[i - 1].v !== "" && units[i + 1].c && units[i + 1].v !== "")
      u.v = "";
  }
}

function spell(units) {
  let out = "";
  for (const u of units) {
    const v = u.v === "o*" ? "o" : u.v;
    out += u.c + v + (u.anusvara ? "ng" : "") + (u.visarga ? "h" : "");
  }
  return out;
}

function romanizeWord(word) {
  const known = words.get(word);
  if (known) return known;
  const units = parse(word);
  if (!units.length) return "";
  dropInherent(units);
  return spell(units);
}

function romanize(text) {
  if (typeof text !== "string" || !/[\u0980-\u09FF]/.test(text)) return text;
  return nfc(text)
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/।|॥/g, ".")
    .replace(/[\u0980-\u09FF\u200C\u200D]+/g, (word) =>
      romanizeWord(word.replace(/[\u200C\u200D]/g, "")),
    );
}

module.exports = { romanize };
