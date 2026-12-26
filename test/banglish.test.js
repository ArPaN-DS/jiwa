const test = require("node:test");
const assert = require("node:assert/strict");
const { romanize } = require("../app/banglish");
const {
  languageCatalog,
  languageCode,
  languageInstructions,
  whisperLanguage,
  quickCommand,
} = require("../app/languages");

test("Bengali replies are shown as Banglish in Latin letters", () => {
  assert.equal(
    romanize("ঠিক আছে, ইউটিউব খুলে দিয়েছি।"),
    "thik ache, YouTube khule diyechi.",
  );
  assert.equal(
    romanize("আমি এখন সার্চ বাটনে ক্লিক করছি"),
    "ami ekhon search button e click korchi",
  );
  const spelled = {
    কাজ: "kaj",
    করতে: "korte",
    বুঝতে: "bujhte",
    দেখতে: "dekhte",
    বন্ধ: "bondho",
    শব্দ: "shobdo",
    সময়: "somoy",
    স্বাগত: "swagot",
    ক্ষমা: "khoma",
    জ্ঞান: "gyan",
    পাঠানো: "pathano",
    খুলছি: "khulchhi",
    রং: "rong",
    হঠাৎ: "hothat",
  };
  for (const [bengali, latin] of Object.entries(spelled))
    assert.equal(romanize(bengali), latin, bengali);
  assert.equal(romanize("১২৩ ভিডিও"), "123 video");
});

test("text without Bengali script is left exactly as it was", () => {
  for (const text of [
    "Done",
    "Paused · You took control",
    "",
    "café 日本",
    "ठीक है",
  ])
    assert.equal(romanize(text), text);
  assert.equal(romanize(undefined), undefined);
});

test("Banglish is a language choice that understands Bengali and English", () => {
  assert.equal(languageCode("bn-Latn"), "bn-Latn");
  assert.equal(whisperLanguage("bn-Latn"), "bn");
  const entry = languageCatalog().find((l) => l.id === "bn-Latn");
  assert.equal(entry.label, "Banglish");
  assert.equal(entry.native, "Banglish");
  const rule = languageInstructions("bn-Latn");
  assert.match(rule, /Bengali, English or Banglish/);
  assert.match(rule, /Latin/);
  assert.match(rule, /never in Bengali script/);
  // Bengali and English quick commands both work.
  assert.deepEqual(quickCommand("নিচে স্ক্রল করো", "bn-Latn"), {
    action: "scroll",
    dy: 600,
  });
  assert.deepEqual(quickCommand("scroll down", "bn-Latn"), {
    action: "scroll",
    dy: 600,
  });
});
