const { test } = require("node:test");
const assert = require("node:assert/strict");
const { search, translateCommand } = require("../app/jiwa-commands");
const { local } = require("../app/commands");
test("Google Chrome commands avoid web search", () => {
  for (const command of ["Google Chrome band kar de", "Google Chrome kholo"])
    assert.equal(search(command, "google"), undefined);
  assert.equal(translateCommand("Google Chrome kholo"), "open chrome");
  assert.equal(
    search("Google par chrome downloads"),
    "https://www.google.com/search?q=chrome%20downloads",
  );
});
test("YouTube launch, follow-up search and Calculator", () => {
  for (const phrase of ["open YouTube", "YouTube kholo", "YouTube khol do"])
    assert.equal(search(phrase), "https://www.youtube.com/");
  for (const phrase of [
    "search for jazz",
    "usmein jazz search kar do",
    "YouTube pe jazz search karo",
    "search jazz on youtube",
  ])
    assert.equal(
      search(phrase, "youtube"),
      "https://www.youtube.com/results?search_query=jazz",
    );
  assert.equal(search("search for jazz"), undefined);
  assert.equal(search("youtube search karo"), "query");
  assert.equal(local("calculator khol do").text, "calculator");
});
test("Hinglish and Hindi shortcuts", () => {
  for (const [phrase, action, text] of [
    ["Notepad kholo", "open", "notepad"],
    ["Chrome kholo", "open", "chrome"],
    ["Jiwa, likho Hello", "type", "Hello"],
    ["लिखो नमस्ते", "type", "नमस्ते"],
    ["agla tab", "press", "ctrl+tab"],
  ]) {
    const v = local(phrase);
    assert.equal(v.action, action);
    assert.equal(v.text, text);
  }
  assert.equal(local("upar karo").dy, -600);
  assert.equal(translateCommand("numbers dikhao"), "show numbers");
  assert.equal(translateCommand("4 pe click karo"), "click 4");
});
test("ambiguous launch, chained or negated actions stay unmatched", () => {
  for (const s of [
    "Notepad mat kholo",
    "Chrome kholo aur delete karo",
    "chrome.exe /x",
    "run cmd.exe",
  ])
    assert.equal(local(s), undefined);
});
test("encoded queries stay on allowlisted hosts", () => {
  for (const s of [
    "YouTube par AI tutorials search karo",
    "Google par &x=1# search karo",
    "YouTube https://example.org/hello",
  ]) {
    const u = new URL(search(s));
    assert.ok(["www.youtube.com", "www.google.com"].includes(u.host));
    assert.equal(u.searchParams.size, 1);
  }
  assert.equal(
    search("youtube par AI tutorials search karo"),
    "https://www.youtube.com/results?search_query=AI%20tutorials",
  );
  assert.equal(search("https://example.org/"), undefined);
});

test("opening the site is not part of the search", () => {
  for (const phrase of [
    "YouTube kholo aur lofi music search karo",
    "youtube khol ke lofi music search karo",
    "YouTube open karo and lofi music",
    "YouTube खोलो और lofi music",
  ])
    assert.equal(
      search(phrase),
      "https://www.youtube.com/results?search_query=lofi%20music",
      phrase,
    );
  assert.equal(
    search("Google kholo aur weather search karo"),
    "https://www.google.com/search?q=weather",
  );
});

test("a channel opens a search for channels, and usme is not searched", () => {
  const channels = (name) =>
    "https://www.youtube.com/results?search_query=" +
    name +
    "&sp=EgIQAg%253D%253D";
  for (const phrase of [
    "YouTube open kar do aur usme yashudeveloper channel kholo",
    "YouTube kholo aur yashudeveloper ka channel dikhao",
    "YouTube par yashudeveloper channel",
  ])
    assert.equal(search(phrase), channels("yashudeveloper"), phrase);
  const u = new URL(search("YouTube kholo aur usme a&b=1 channel kholo"));
  assert.equal(u.host, "www.youtube.com");
  assert.equal(u.searchParams.get("search_query"), "a&b=1");
  // Not a channel on Google, and verbs are not searched.
  assert.equal(
    search("Google par yashudeveloper channel"),
    "https://www.google.com/search?q=yashudeveloper%20channel",
  );
  for (const phrase of [
    "YouTube kholo aur usme lofi music chalao",
    "youtube pe lofi music play karo",
  ])
    assert.equal(
      search(phrase),
      "https://www.youtube.com/results?search_query=lofi%20music",
      phrase,
    );
});

test("a chained command splits once, after a command of its own", () => {
  const { splitCommand, followUp } = require("../app/jiwa-commands");
  assert.deepEqual(splitCommand("Notepad kholo aur usme hello likho"), [
    "Notepad kholo",
    "usme hello likho",
  ]);
  assert.deepEqual(splitCommand("Hey Jiwa, Chrome kholo phir YouTube kholo"), [
    "Chrome kholo",
    "YouTube kholo",
  ]);
  assert.deepEqual(splitCommand("calculator kholo, then type 5"), [
    "calculator kholo",
    "type 5",
  ]);
  // Text to type is never split, and a joining word alone is not a command.
  assert.deepEqual(splitCommand("likho hello aur bye"), [
    "likho hello aur bye",
  ]);
  assert.deepEqual(splitCommand("aur kuch"), ["aur kuch"]);
  // The caller runs the first part alone only when it is a command.
  const [head] = splitCommand("hello aur bye likho");
  assert.equal(local(head), undefined);
  assert.equal(
    local(splitCommand("Notepad kholo aur usme hello likho")[0]).text,
    "notepad",
  );
  assert.equal(followUp.exec("phir save karo")[1], "save karo");
  assert.equal(followUp.exec("uske baad YouTube kholo")[1], "YouTube kholo");
  assert.equal(followUp.exec("phirki"), null);
});

test("Windows dictation runs only on Windows, and Mac voice goes to the bar", () => {
  const { dictationFor } = require("../app/jiwa-commands");
  assert.equal(dictationFor("dictate", false, "win32"), "windows");
  assert.equal(dictationFor("voice", false, "win32"), "windows");
  assert.equal(dictationFor("voice", true, "win32"), "");
  // No PowerShell on a Mac. Voice uses the bar, and dictation says why not.
  assert.equal(dictationFor("voice", false, "darwin"), "");
  assert.equal(dictationFor("voice", true, "darwin"), "");
  assert.equal(dictationFor("dictate", false, "darwin"), "unavailable");
  assert.equal(dictationFor("send", false, "win32"), "");
});

test("Bengali and Banglish shortcuts, search, chaining, and refusals", () => {
  const { splitCommand, followUp } = require("../app/jiwa-commands");
  const {
    declinedAction,
    correctedLaunch,
    LocalCommands,
  } = require("../app/commands");

  for (const [phrase, action, text] of [
    ["Notepad khule dao", "open", "notepad"],
    ["নোটপ্যাড খোলো", "open", "notepad"],
    ["Chrome open koro", "open", "chrome"],
    ["গুগল ক্রোম খুলুন", "open", "chrome"],
    ["ক্যালকুলেটর খোলো", "open", "calculator"],
    ["Jiwa, lekho Nomoshkar", "type", "Nomoshkar"],
    ["লেখো নমস্কার", "type", "নমস্কার"],
    ["porer tab", "press", "ctrl+tab"],
    ["আগের ট্যাব", "press", "ctrl+shift+tab"],
    ["notun tab", "press", "primary+t"],
    ["নতুন ট্যাব", "press", "primary+t"],
    ["screenshot nao", "save_screenshot", undefined],
    ["স্ক্রিনশট নাও", "save_screenshot", undefined],
    ["screenshot desktop e save koro", "save_screenshot", "desktop"],
  ]) {
    const step = local(phrase, "auto", "win32");
    assert.equal(step?.action, action, phrase);
    assert.equal(step?.text, text, phrase);
  }

  assert.equal(local("niche koro").dy, 600);
  assert.equal(local("উপরে করো").dy, -600);
  assert.equal(translateCommand("numbers dekhao"), "show numbers");
  assert.equal(translateCommand("নম্বর দেখাও"), "show numbers");
  assert.equal(translateCommand("4 e click koro"), "click 4");
  assert.equal(translateCommand("ডেস্কটপ দেখাও", "win32"), "press meta+d");
  assert.equal(
    translateCommand("সব উইন্ডো মিনিমাইজ করো", "win32"),
    "press meta+d",
  );

  assert.equal(search("YouTube khule dao"), "https://www.youtube.com/");
  assert.equal(search("ইউটিউব খোলো"), "https://www.youtube.com/");
  assert.equal(
    search("YouTube e lofi music search koro"),
    "https://www.youtube.com/results?search_query=lofi%20music",
  );
  assert.equal(
    search("YouTube khule lofi music chalao"),
    "https://www.youtube.com/results?search_query=lofi%20music",
  );
  assert.equal(
    search("okhane jazz search koro", "youtube"),
    "https://www.youtube.com/results?search_query=jazz",
  );
  assert.equal(
    search("YouTube kholo ar yashudeveloper er channel kholo"),
    "https://www.youtube.com/results?search_query=yashudeveloper&sp=EgIQAg%253D%253D",
  );

  assert.deepEqual(splitCommand("Notepad khule hello lekho"), [
    "Notepad kholo",
    "hello lekho",
  ]);
  assert.deepEqual(splitCommand("Chrome kholo tarpor YouTube kholo"), [
    "Chrome kholo",
    "YouTube kholo",
  ]);
  assert.deepEqual(splitCommand("lekho hello ar bye"), ["lekho hello ar bye"]);
  assert.equal(followUp.exec("tarpor save koro")[1], "save koro");
  assert.equal(followUp.exec("তারপর সেভ করো")[1], "সেভ করো");

  assert.equal(
    correctedLaunch("Notepad kholo, না Chrome kholo", "auto", "win32"),
    "Chrome kholo",
  );
  for (const phrase of [
    "Notepad kholo na",
    "Chrome khulbe na",
    "নোটপ্যাড খুলো না",
    "ক্রোম ওপেন করো না",
  ]) {
    assert.equal(declinedAction(phrase), true, phrase);
    assert.equal(local(phrase), undefined, phrase);
  }
  assert.equal(declinedAction("lekho Notepad kholo na"), false);

  const lc = new LocalCommands(() => 1000);
  lc.completed(lc.match("niche koro"));
  assert.equal(lc.peek("aro ektu").dy, 200);
  assert.equal(lc.peek("আরও একটু").dy, 200);
  assert.equal(lc.peek("আবার স্ক্রল করো").dy, 600);
});
