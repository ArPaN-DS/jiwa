// "Hey Jiwa, …" typed or heard: drop the wake words before matching.
const { wake } = require("./wake.json");
const names = [...new Set(wake.map((w) => w.split(" ").slice(1).join(" ")))];
const prefix = new RegExp(
  "^(?:(?:hey|hi|hello|okay|ok) )?(?:" + names.join("|") + ")[ ,]+",
  "i",
);
function translateCommand(s, platform = process.platform) {
  const command = s.trimStart().replace(prefix, "");
  if (/^type /i.test(command)) return command;
  const raw = command.trimEnd();
  const exact = {
    "neeche karo": "scroll down",
    "upar karo": "scroll up",
    "agla tab": "next tab",
    "pichla tab": "previous tab",
    "numbers dikhao": "show numbers",
    "नंबर दिखाओ": "show numbers",
    "नीचे करो": "scroll down",
    "ऊपर करो": "scroll up",
    "naya tab": "new tab",
    "left click": "click",
    "left click karo": "click",
    "click karo": "click",
    "right click karo": "right click",
    "double click karo": "double click",
    "neeche scroll karo": "scroll down",
    "niche scroll karo": "scroll down",
    "scroll down karo": "scroll down",
    "upar scroll karo": "scroll up",
    "scroll up karo": "scroll up",
    "नीचे स्क्रॉल करो": "scroll down",
    "ऊपर स्क्रॉल करो": "scroll up",
    "राइट क्लिक करो": "right click",
    "लेफ्ट क्लिक करो": "click",
    "niche koro": "scroll down",
    "niche korun": "scroll down",
    "upore koro": "scroll up",
    "upore korun": "scroll up",
    "porer tab": "next tab",
    "ager tab": "previous tab",
    "notun tab": "new tab",
    "numbers dekhao": "show numbers",
    "number dekhao": "show numbers",
    "click koro": "click",
    "click korun": "click",
    "left click koro": "click",
    "right click koro": "right click",
    "double click koro": "double click",
    "niche scroll koro": "scroll down",
    "niche scroll korun": "scroll down",
    "scroll down koro": "scroll down",
    "upore scroll koro": "scroll up",
    "upore scroll korun": "scroll up",
    "scroll up koro": "scroll up",
    "নিচে করো": "scroll down",
    "নিচে করুন": "scroll down",
    "উপরে করো": "scroll up",
    "উপরে করুন": "scroll up",
    "নিচে স্ক্রল করো": "scroll down",
    "নিচে স্ক্রল করুন": "scroll down",
    "উপরে স্ক্রল করো": "scroll up",
    "উপরে স্ক্রল করুন": "scroll up",
    "নতুন ট্যাব": "new tab",
    "পরের ট্যাব": "next tab",
    "আগের ট্যাব": "previous tab",
    "নম্বর দেখাও": "show numbers",
    "নাম্বার দেখাও": "show numbers",
    "ক্লিক করো": "click",
    "ক্লিক করুন": "click",
    "লেফট ক্লিক করো": "click",
    "রাইট ক্লিক করো": "right click",
    "ডাবল ক্লিক করো": "double click",
  };
  const clean = raw.toLowerCase().replace(/[.!?।]+$/u, "");
  if (Object.hasOwn(exact, clean)) return exact[clean];
  // Win+D shows the desktop. Windows only: on a Mac, Cmd+D duplicates files.
  if (
    platform === "win32" &&
    /^(?:(?:windows|window|win)(?: ?\+ ?| )d(?: key| button)? (?:dabao|daba do|daba de|dabado|chapo|press karo|press kar do|press kar de|press koro|press korun)|(?:desktop|डेस्कटॉप|ডেস্কটপ) (?:dikhao|dikha do|dikhado|dekhao|dekhaw|pe jao|par jao|e jao|दिखाओ|দেখাও|দেখান)|(?:sab|sabhi|saari|sari|saare|sare|sob|shob|সব) (?:windows? |উইন্ডো )?(?:minimi[sz]e|মিনিমাইজ) (?:karo|kar do|kar de|koro|kore dao|korun|করো|করুন|করে দাও)|show (?:the )?desktop|go to (?:the )?desktop|minimi[sz]e (?:all|everything)(?: windows)?)$/u.test(
      clean,
    )
  )
    return "press meta+d";
  return raw
    .replace(
      /^(?:ab |phir |ekhon |tarpor |अब |फिर |এখন |তারপর )?(notepad|(?:google )?chrome|calculator|settings|कैलकुलेटर|(?:गूगल )?क्रोम|নোটপ্যাড|(?:গুগল )?ক্রোম|ক্যালকুলেটর|সেটিংস) (?:ko |ke |को |কে )?(kholo|khol lo|khol do|khulun|khule dao|khule din|open karo|open kar do|open koro|open korun|open kore dao|खोलो|खोल लो|खोल दो|খোলো|খুলুন|খুলে দাও|খুলে দিন|ওপেন করো|ওপেন করুন)[.!?।]?$/i,
      "open $1",
    )
    .replace(/^open (?:कैलकुलेटर|ক্যালকুলেটর)$/, "open calculator")
    .replace(/^open নোটপ্যাড$/, "open notepad")
    .replace(/^open সেটিংস$/, "open settings")
    .replace(
      /^open (?:(?:गूगल )?क्रोम|(?:গুগল )?ক্রোম|google chrome)$/i,
      "open chrome",
    )
    .replace(
      /^(likho|lekho|likhun|लिखो|লেখো|লিখুন|type karo|type koro|type korun) +/i,
      "type ",
    )
    .replace(
      /^(\d+)(?: pe| e| te| নম্বর(?:ে)?) click (?:karo|koro|korun|করো|করুন)$/i,
      "click $1",
    );
}
function search(s, previous) {
  let text = s
    .trim()
    .replace(prefix, "")
    .replace(/^you tube\b/i, "youtube")
    .replace(/^ইউটিউব(?=\s|$|[.!?।])/u, "youtube")
    .replace(/^গুগল(?=\s|$|[.!?।])/u, "google");
  text = text.replace(/^(?:usmein|usme|ab|ekhon|okhane|sekhane) (youtube|google) /i, "$1 ");
  if (/^google chrome\b/i.test(text)) return;
  if (/^search (youtube|google)$/i.test(text)) return "query";
  const home =
    /^(?:open |launch )?(youtube|google)(?: (?:ko |ke )?(?:kholo|khol do|khulun|khule dao|khule din|open karo|open kar do|open koro|open korun|खोलो|খোলো|খুলুন|খুলে দাও|খুলে দিন))?[.!?।]?$/i.exec(
      text,
    );
  if (home) return "https://www." + home[1].toLowerCase() + ".com/";
  const reversed = /^search (?:for )?(.+?) on (youtube|google)$/i.exec(text);
  if (reversed) text = reversed[2] + " " + reversed[1];
  if (previous && !/^(?:search )?(youtube|google)\b/i.test(text)) {
    const follow =
      /^(?:ab |ekhon )?(?:usmein |usme |wahan |okhane |sekhane |ওখানে |সেখানে )?(?:search (?:for )?(.+)|(.+?) (?:search|সার্চ) (?:karo|kar do|koro|kore dao|korun|করো|করুন|করে দাও))$/i.exec(
        text,
      );
    if (follow) text = previous + " " + (follow[1] || follow[2]);
  }
  const match =
    /^(?:search )?(youtube|google)(?: par| pe| mein| me| e| te| for| এ| তে)? (.+)$/i.exec(
      text,
    );
  if (!match) return;
  if (/^(?:search|search karo|search kar do|search koro|search kore dao|সার্চ করো|সার্চ করুন)$/i.test(match[2]))
    return "query";
  const query = match[2]
    // "YouTube kholo aur lofi music search karo": opening the site is not
    // part of what to search for.
    .replace(
      /^(?:ko |ke )?(?:kholo|khol do|khol ke|kholke|khule|khule dao|khulun|open karo|open kar do|open karke|open koro|open kore|खोलो|खोल दो|खोलकर|খোলো|খুলে|খুলে দাও|খুলুন|ওপেন করে)(?: (?:aur|ar|ebong|and|then|phir|tarpor|और|फिर|আর|এবং|তারপর))? /i,
      "",
    )
    .replace(/^search (?:for )?/i, "")
    .replace(
      / (?:search|সার্চ) (?:karo|kar do|koro|kore dao|korun|করো|করুন|করে দাও)$/i,
      "",
    )
    .trim();
  const yt = match[1].toLowerCase() === "youtube";
  const what = query
    // "…aur usme X": usme only says where, in the site just opened.
    .replace(
      /^(?:usmein|usme|uspe|us par|us pe|wahan|wahaan|okhane|sekhane|otate|उसमें|उसपे|वहां|वहाँ|ওখানে|সেখানে|ওটাতে) /i,
      "",
    )
    // "lofi music chalao": the verb is not part of the search.
    .replace(
      / (?:kholo|khol do|khule dao|open karo|open kar do|open koro|chalao|chala do|chaliye dao|play karo|play kar do|play koro|lagao|laga do|dikhao|dikha do|dekhao|khujo|khuje dao|dhundo|dhoondo|search karo|search kar do|search koro|search kore dao|खोलो|खोल दो|चलाओ|लगाओ|दिखाओ|ढूंढो|খোলো|খুলে দাও|চালাও|দেখাও|খোঁজো|সার্চ করো|সার্চ করুন)$/i,
      "",
    )
    .trim();
  if (!what || what.length > 300) return "query";
  // "yashudeveloper channel kholo": a search for channels only, so the
  // channel is the first result even when its handle is spelled differently.
  const channel = yt
    ? /^(?:open )?(.+?) (?:ka |ki |er |का |की |এর )?(?:channel|चैनल|চ্যানেল)$/i.exec(
        what,
      )
    : null;
  if (channel)
    return (
      "https://www.youtube.com/results?search_query=" +
      encodeURIComponent(channel[1].toWellFormed()) +
      "&sp=EgIQAg%253D%253D"
    );
  return (
    (yt
      ? "https://www.youtube.com/results?search_query="
      : "https://www.google.com/search?q=") +
    encodeURIComponent(what.toWellFormed())
  );
}
// "Notepad kholo aur usme hello likho" → ["Notepad kholo", "usme hello likho"].
// Only the first joining word splits, and the caller checks that the first
// part is a whole command of its own. Text to type is never split.
const joiner =
  /,?\s+(?:aur phir|aur fir|ar tarpor|and then|uske baad|iske baad|tarpor|erpor|aur|ar|ebong|and|phir|fir|then|और फिर|उसके बाद|और|फिर|আর তারপর|তারপর|এরপর|আর|এবং)\s+/i;
function splitCommand(s) {
  const command = s.trim().replace(prefix, "");
  if (/^(?:type|likho|lekho|likhun|लिखो|লেখো|লিখুন|type karo|type koro|type korun) /i.test(command))
    return [command];
  // A spoken "khol ke" / "khule" joins the launch to the work inside the app.
  // Keep the rest intact, including source code, punctuation and case.
  const linked =
    /^(.{1,85}?)\s+(?:khol ?ke|khol ?kar|khule|open kar ?ke|open kore|खोल ?के|खोलकर|ओपन कर ?के|খুলে|ওপেন করে)[, ]+(?:aur |ar |tarpor |फिर |और |আর |তারপর )?(.+)$/isu.exec(
      command,
    );
  if (linked && !joiner.test(linked[1]))
    return [linked[1] + " kholo", linked[2]];
  const separated =
    /^((?:(?:open|launch|start) [^,।\n]{1,75}?|[^,।\n]{1,75}? (?:kholo|khol (?:do|de|lo)|khulun|khule (?:dao|din)|open karo|open koro|खोलो|खोल (?:दो|दे|लो)|খোলো|খুলুন|খুলে (?:দাও|দিন))))(?:[,।]\s*|\.\s+|\s+(?=usme(?:in)? |uske andar |okhane |sekhane |otate |उसमें |उसके अंदर |ওখানে |সেখানে |ওটাতে ))(?!(?:and |aur |ar |ebong |then |phir |tarpor |erpor |फिर |और |আর |এবং |তারপর |এরপর ))(.+)$/isu.exec(
      command,
    );
  if (separated && !joiner.test(separated[1]) && !/^\s/.test(separated[2]))
    return [separated[1], separated[2]];
  const at = joiner.exec(command);
  if (!at || !at.index) return [command];
  const rest = command.slice(at.index + at[0].length).trim();
  return rest ? [command.slice(0, at.index), rest] : [command];
}
// A later command that only makes sense after the current one.
const followUp =
  /^(?:phir|fir|then|and then|aur phir|uske baad|iske baad|tarpor|erpor|ar tarpor|फिर|उसके बाद|তারপর|এরপর) +(.+)$/i;
// Dictation uses Windows speech through PowerShell. On a Mac, voice goes to the
// bar, which turns speech into text with local Whisper or a live model.
function dictationFor(op, direct, platform = process.platform) {
  if (op !== "dictate" && (op !== "voice" || direct)) return "";
  if (platform === "win32") return "windows";
  return op === "dictate" ? "unavailable" : "";
}
module.exports = {
  translateCommand,
  search,
  splitCommand,
  followUp,
  dictationFor,
};
