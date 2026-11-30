// Image Labelling and Image-to-Text tasks, generated from emoji "picture" scenes.
// Because the generator knows exactly what is in each picture, every explanation
// (per label and per caption phrase) is guaranteed to be correct.

const ITEMS = {
  dog: { e: "🐕", one: "a dog", many: "dogs", noun: "dog", confuse: "cat" },
  cat: { e: "🐈", one: "a cat", many: "cats", noun: "cat", confuse: "dog" },
  bird: { e: "🐦", one: "a bird", many: "birds", noun: "bird", confuse: "butterfly" },
  butterfly: { e: "🦋", one: "a butterfly", many: "butterflies", noun: "butterfly", confuse: "bird" },
  tree: { e: "🌳", one: "a tree", many: "trees", noun: "tree", confuse: "palm" },
  palm: { e: "🌴", one: "a palm tree", many: "palm trees", noun: "palm tree", confuse: "tree" },
  flower: { e: "🌻", one: "a sunflower", many: "sunflowers", noun: "sunflower", confuse: "tulip" },
  tulip: { e: "🌷", one: "a tulip", many: "tulips", noun: "tulip", confuse: "flower" },
  ball: { e: "⚽", one: "a football", many: "footballs", noun: "football", confuse: "basketball" },
  basketball: { e: "🏀", one: "a basketball", many: "basketballs", noun: "basketball", confuse: "ball" },
  bike: { e: "🚲", one: "a bicycle", many: "bicycles", noun: "bicycle", confuse: "motorbike" },
  motorbike: { e: "🏍️", one: "a motorbike", many: "motorbikes", noun: "motorbike", confuse: "bike" },
  car: { e: "🚗", one: "a car", many: "cars", noun: "car", confuse: "taxi" },
  taxi: { e: "🚕", one: "a taxi", many: "taxis", noun: "taxi", confuse: "car" },
  bus: { e: "🚌", one: "a bus", many: "buses", noun: "bus", confuse: "truck" },
  truck: { e: "🚚", one: "a truck", many: "trucks", noun: "truck", confuse: "bus" },
  house: { e: "🏠", one: "a house", many: "houses", noun: "house", confuse: "shop" },
  shop: { e: "🏪", one: "a shop", many: "shops", noun: "shop", confuse: "house" },
  person: { e: "🚶", one: "a person walking", many: "people walking", noun: "person walking", confuse: "runner" },
  runner: { e: "🏃", one: "a person running", many: "people running", noun: "person running", confuse: "person" },
  apple: { e: "🍎", one: "an apple", many: "apples", noun: "apple", confuse: "tomato" },
  tomato: { e: "🍅", one: "a tomato", many: "tomatoes", noun: "tomato", confuse: "apple" },
  banana: { e: "🍌", one: "a banana", many: "bananas", noun: "banana", confuse: "corn" },
  corn: { e: "🌽", one: "a corn cob", many: "corn cobs", noun: "corn cob", confuse: "banana" },
  bread: { e: "🍞", one: "a loaf of bread", many: "loaves of bread", noun: "loaf of bread", confuse: "cheese" },
  cheese: { e: "🧀", one: "a piece of cheese", many: "pieces of cheese", noun: "piece of cheese", confuse: "bread" },
  cup: { e: "☕", one: "a cup of coffee", many: "cups of coffee", noun: "cup of coffee", confuse: "tea" },
  tea: { e: "🍵", one: "a cup of green tea", many: "cups of green tea", noun: "cup of green tea", confuse: "cup" },
  laptop: { e: "💻", one: "a laptop", many: "laptops", noun: "laptop", confuse: "desktop" },
  desktop: { e: "🖥️", one: "a desktop computer", many: "desktop computers", noun: "desktop computer", confuse: "laptop" },
  phone: { e: "📱", one: "a mobile phone", many: "mobile phones", noun: "mobile phone", confuse: "phoneold" },
  phoneold: { e: "☎️", one: "a desk telephone", many: "desk telephones", noun: "desk telephone", confuse: "phone" },
  book: { e: "📕", one: "a book", many: "books", noun: "book", confuse: "notebook" },
  notebook: { e: "📒", one: "a notebook", many: "notebooks", noun: "notebook", confuse: "book" },
  chair: { e: "🪑", one: "a chair", many: "chairs", noun: "chair", confuse: "couch" },
  couch: { e: "🛋️", one: "a sofa", many: "sofas", noun: "sofa", confuse: "chair" },
  boat: { e: "⛵", one: "a sailing boat", many: "sailing boats", noun: "sailing boat", confuse: "ship" },
  ship: { e: "🚢", one: "a ship", many: "ships", noun: "ship", confuse: "boat" },
  fish: { e: "🐟", one: "a fish", many: "fish", noun: "fish", confuse: "dolphin" },
  dolphin: { e: "🐬", one: "a dolphin", many: "dolphins", noun: "dolphin", confuse: "fish" },
  umbrella: { e: "⛱️", one: "a beach umbrella", many: "beach umbrellas", noun: "beach umbrella", confuse: "rain" },
  rain: { e: "☂️", one: "a rain umbrella", many: "rain umbrellas", noun: "rain umbrella", confuse: "umbrella" },
  crab: { e: "🦀", one: "a crab", many: "crabs", noun: "crab", confuse: "lobster" },
  lobster: { e: "🦞", one: "a lobster", many: "lobsters", noun: "lobster", confuse: "crab" },
  cow: { e: "🐄", one: "a cow", many: "cows", noun: "cow", confuse: "goat" },
  goat: { e: "🐐", one: "a goat", many: "goats", noun: "goat", confuse: "sheep" },
  sheep: { e: "🐑", one: "a sheep", many: "sheep", noun: "sheep", confuse: "goat" },
  chicken: { e: "🐔", one: "a chicken", many: "chickens", noun: "chicken", confuse: "rooster" },
  rooster: { e: "🐓", one: "a rooster", many: "roosters", noun: "rooster", confuse: "chicken" },
  tractor: { e: "🚜", one: "a tractor", many: "tractors", noun: "tractor", confuse: "truck" },
};

const SCENES = {
  park: { name: "in a park", bg: ["#BDE7FF", "#8FD16A"], items: ["dog", "cat", "bird", "butterfly", "tree", "flower", "tulip", "ball", "basketball", "bike", "person", "runner"] },
  street: { name: "on a city street", bg: ["#CFE3F7", "#B8B8B8"], items: ["car", "taxi", "bus", "truck", "bike", "motorbike", "house", "shop", "person", "runner", "tree"] },
  kitchen: { name: "on a kitchen table", bg: ["#FFF1DC", "#C98B4E"], items: ["apple", "tomato", "banana", "corn", "bread", "cheese", "cup", "tea"] },
  office: { name: "in an office", bg: ["#EEF0F6", "#9AA7B8"], items: ["laptop", "desktop", "phone", "phoneold", "book", "notebook", "cup", "chair", "couch"] },
  beach: { name: "on a beach", bg: ["#A7E3FF", "#F5DEA3"], items: ["palm", "boat", "ship", "fish", "dolphin", "umbrella", "crab", "lobster", "person"] },
  farm: { name: "on a farm", bg: ["#C9EBFF", "#A8D672"], items: ["cow", "goat", "sheep", "chicken", "rooster", "tractor", "house", "tree"] },
};

const NUM = ["no", "one", "two", "three", "four", "five", "six"];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// small seeded random generator, so the same task always looks the same
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
function shuffle(r, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const countPhrase = (key, n) => (n === 1 ? ITEMS[key].one : `${NUM[n]} ${ITEMS[key].many}`);
function joinList(parts) { return parts.length < 2 ? parts.join("") : parts.slice(0, -1).join(", ") + " and " + parts.at(-1); }

// Build a scene: objects with counts and positions (x,y in a 100×60 box)
function makeScene(r, tier) {
  const sceneKey = pick(r, Object.keys(SCENES));
  const scene = SCENES[sceneKey];
  const distinct = tier === "easy" ? 2 + Math.floor(r() * 2) : tier === "medium" ? 3 + Math.floor(r() * 2) : 4 + Math.floor(r() * 2);
  const maxCount = tier === "easy" ? 2 : tier === "medium" ? 3 : 4;
  const size = tier === "easy" ? 13 : tier === "medium" ? 10.5 : 8.5;
  // never put an item and its look-alike in the same picture (keeps answers unambiguous)
  const chosen = [];
  for (const k of shuffle(r, scene.items)) {
    if (chosen.length >= distinct) break;
    if (chosen.some((c) => ITEMS[c].confuse === k || ITEMS[k].confuse === c)) continue;
    chosen.push(k);
  }
  // grid cells so objects don't overlap
  const cols = 6, rows = 3;
  const cells = shuffle(r, Array.from({ length: cols * rows }, (_, i) => i));
  const objects = [];
  const counts = {};
  for (const k of chosen) {
    const n = 1 + Math.floor(r() * maxCount);
    counts[k] = n;
  }
  // In hard pictures each kind of object stays on one side (left or right),
  // so "on the left / on the right" is always clear.
  const left = shuffle(r, cells.filter((c) => c % cols < 3));
  const right = shuffle(r, cells.filter((c) => c % cols >= 3));
  let ci = 0;
  for (const [idx, k] of chosen.entries()) {
    for (let j = 0; j < counts[k]; j++) {
      const cell = tier === "hard"
        ? ((idx % 2 === 0 ? left : right).shift() ?? (left.shift() ?? right.shift()))
        : cells[ci++ % cells.length];
      const cx = (cell % cols) * (100 / cols) + 100 / cols / 2 + (r() - 0.5) * 4;
      const cy = 14 + Math.floor(cell / cols) * 15 + (r() - 0.5) * 3;
      objects.push({ key: k, x: cx, y: cy, size: size * (0.9 + r() * 0.25) });
    }
  }
  return { sceneKey, scene, counts, objects };
}

function sideOf(objects, key) {
  const xs = objects.filter((o) => o.key === key).map((o) => o.x);
  const avg = xs.reduce((a, b) => a + b, 0) / xs.length;
  return avg < 42 ? "left" : avg > 58 ? "right" : "middle";
}

// ---------------- Image Labelling ----------------
function labellingTask(seed, tier, n) {
  const r = rng(seed);
  const { sceneKey, scene, counts, objects } = makeScene(r, tier);
  const present = Object.keys(counts);
  let options = [];
  if (tier === "hard") {
    // counted labels: some correct, some with the wrong number, some look-alikes
    present.forEach((k, idx) => {
      const right = idx === 0 || r() < 0.55;            // at least one label is exactly right
      const shown = right ? counts[k] : counts[k] === 1 ? 2 : counts[k] + (r() < 0.5 ? 1 : -1);
      options.push({ label: countPhrase(k, shown), key: k, count: shown, correct: shown === counts[k] });
    });
    const look = [...new Set(present.map((k) => ITEMS[k].confuse))].filter((c) => c && !present.includes(c));
    for (const c of shuffle(r, look).slice(0, 2)) options.push({ label: countPhrase(c, 1 + Math.floor(r() * 2)), key: c, correct: false, absent: true });
  } else {
    for (const k of present) options.push({ label: ITEMS[k].noun, key: k, correct: true });
    const pool = tier === "easy"
      ? Object.values(SCENES).filter((s) => s !== scene).flatMap((s) => s.items)
      : [...present.map((k) => ITEMS[k].confuse), ...scene.items];
    const absent = shuffle(r, [...new Set(pool)].filter((k) => ITEMS[k] && !present.includes(k)));
    for (const k of absent.slice(0, tier === "easy" ? 3 : 3)) options.push({ label: ITEMS[k].noun, key: k, correct: false, absent: true });
  }
  options = shuffle(r, options).map((o, i) => ({ ...o, id: i }));
  // explanations for every option
  for (const o of options) {
    const actual = counts[o.key];
    if (o.correct) o.note = `Visible: there ${actual === 1 ? "is" : "are"} ${countPhrase(o.key, actual)} ${ITEMS[o.key].e} (${sideOf(objects, o.key)} of the picture).`;
    else if (!actual) {
      const lookAlike = present.find((k) => ITEMS[k].confuse === o.key);
      o.note = lookAlike ? `Not in the picture. Careful: the ${ITEMS[lookAlike].e} is ${ITEMS[lookAlike].one}, not ${ITEMS[o.key].one}.` : `Not in the picture. Don't label things that are just "likely" ${scene.name}.`;
    } else o.note = `Wrong number: there ${actual === 1 ? "is" : "are"} actually ${countPhrase(o.key, actual)} ${ITEMS[o.key].e}, not ${NUM[o.count]}.`;
  }
  return {
    type: "image-labelling", tier, n, id: `image-labelling-${tier}-${n}`,
    prompt: tier === "hard" ? "Select every label that is exactly right, including the number." : "Select ALL labels that are clearly visible in the picture.",
    scene: { key: sceneKey, bg: scene.bg, objects },
    options, multi: true,
    summary: `The picture shows ${joinList(present.map((k) => countPhrase(k, counts[k])))} ${scene.name}.`,
    lesson: tier === "hard" ? "Count twice, and check the label's number word as carefully as the object." : tier === "medium" ? "Look-alikes are traps: a cat is not a dog, a bus is not a truck." : "Only tick what you can actually see.",
  };
}

// ---------------- Image-to-Text (captions) ----------------
function captionTask(seed, tier, n) {
  const r = rng(seed);
  const { sceneKey, scene, counts, objects } = makeScene(r, tier);
  const present = Object.keys(counts);
  const withPos = tier === "hard";
  const truthParts = present.map((k) => ({ k, n: counts[k], side: withPos ? sideOf(objects, k) : null }));
  const phrase = (p) => countPhrase(p.k, p.n) + (p.side && p.side !== "middle" ? ` on the ${p.side}` : "");
  const sentence = (parts, where = scene.name) => cap(joinList(parts.map(phrase))) + ` ${where}.`;

  // build each caption as a list of checkable pieces
  const truth = { parts: truthParts, where: scene.name };
  const variants = [];
  const otherScenes = Object.entries(SCENES).filter(([k]) => k !== sceneKey);
  // count error
  { const parts = truthParts.map((p) => ({ ...p })); const i = Math.floor(r() * parts.length); parts[i].n = parts[i].n === 1 ? 2 : parts[i].n + (r() < 0.5 ? -1 : 1); variants.push({ kind: "count", parts, where: scene.name }); }
  // hallucination: add something absent
  { const absent = shuffle(r, scene.items.filter((k) => !present.includes(k))); const add = absent[0] || "bird"; variants.push({ kind: "hallucination", parts: [...truthParts, { k: add, n: 1, side: null, fake: true }], where: scene.name }); }
  // look-alike swap
  { const parts = truthParts.map((p) => ({ ...p })); const i = Math.floor(r() * parts.length); const c = ITEMS[parts[i].k].confuse; if (c && !present.includes(c)) { parts[i] = { ...parts[i], k: c, swappedFrom: parts[i].k }; variants.push({ kind: "lookalike", parts, where: scene.name }); } }
  // wrong setting
  { const [, s] = pick(r, otherScenes); variants.push({ kind: "setting", parts: truthParts, where: s.name }); }
  // position swap (hard)
  if (withPos) {
    const parts = truthParts.map((p) => ({ ...p, side: p.side === "left" ? "right" : p.side === "right" ? "left" : p.side }));
    if (parts.some((p, i) => p.side !== truthParts[i].side)) variants.push({ kind: "position", parts, where: scene.name });
  }
  // omission (medium/hard): true but incomplete
  if (tier !== "easy" && truthParts.length > 2) { const i = Math.floor(r() * truthParts.length); variants.push({ kind: "omission", parts: truthParts.filter((_, j) => j !== i), where: scene.name, missing: truthParts[i] }); }

  const wantKinds = tier === "easy" ? ["setting", "hallucination", "lookalike"] : tier === "medium" ? ["count", "hallucination", "lookalike", "omission"] : ["count", "position", "omission", "hallucination", "lookalike"];
  const pool = shuffle(r, variants.filter((v) => wantKinds.includes(v.kind)));
  const wrong = pool.slice(0, 2);
  // In some hard tasks every caption is flawed: the honest answer is "None is accurate".
  const noneCorrect = tier === "hard" && n % 6 === 0 && pool.length >= 3;
  const chosen = noneCorrect ? pool.slice(0, 3) : [{ kind: "correct", ...truth }, ...wrong];

  const explainPieces = (c) => {
    const pieces = c.parts.map((p) => {
      const actual = counts[p.k];
      const text = phrase(p);
      if (p.fake) return [text, false, `There is no ${ITEMS[p.k].noun} ${ITEMS[p.k].e} in the picture (hallucination).`];
      if (p.swappedFrom) return [text, false, actual === undefined && counts[p.swappedFrom] === 1 ? `That is ${ITEMS[p.swappedFrom].one} ${ITEMS[p.swappedFrom].e}, not ${ITEMS[p.k].one} (look-alike mistake).` : `Those are ${ITEMS[p.swappedFrom].many} ${ITEMS[p.swappedFrom].e}, not ${ITEMS[p.k].many} (look-alike mistake).`];
      if (actual !== p.n) return [text, false, `Wrong count: there ${actual === 1 ? "is" : "are"} ${countPhrase(p.k, actual)} ${ITEMS[p.k].e}.`];
      if (withPos && p.side && p.side !== "middle" && p.side !== sideOf(objects, p.k)) return [text, false, `Wrong side: they are on the ${sideOf(objects, p.k)}.`];
      return [text, true, `Correct: ${countPhrase(p.k, actual)} ${ITEMS[p.k].e}${p.side && p.side !== "middle" ? `, on the ${p.side}` : ""}.`];
    });
    pieces.push([c.where, c.where === scene.name, c.where === scene.name ? "Correct setting." : `Wrong setting: this is ${scene.name}.`]);
    if (c.missing) pieces.push([`(missing: ${phrase(c.missing)})`, false, `Leaves out ${phrase(c.missing)}, so it's incomplete (omission).`]);
    return pieces;
  };

  let options = chosen.map((c) => ({ text: sentence(c.parts, c.where), kind: c.kind, correct: c.kind === "correct", pieces: explainPieces(c) }));
  options = shuffle(r, options);
  options.push({ text: "None of these captions is accurate.", kind: "none", correct: noneCorrect, pieces: [] });
  options = options.map((o, i) => ({ ...o, id: i }));
  const KIND = { correct: "Every piece is true. This is the accurate caption.", count: "Count error.", hallucination: "Hallucination: mentions something that isn't there.", lookalike: "Look-alike mistake: names the wrong object.", setting: "Wrong setting.", position: "Left and right are swapped.", omission: "Omission: true, but leaves out something important.", none: noneCorrect ? "Correct: every caption above contains at least one error." : "Not the right choice: one caption above is fully accurate." };
  for (const o of options) o.note = KIND[o.kind];

  return {
    type: "image-to-text", tier, n, id: `image-to-text-${tier}-${n}`,
    prompt: "Which caption describes the picture most accurately?",
    scene: { key: sceneKey, bg: scene.bg, objects },
    options, multi: false,
    summary: `The picture shows ${joinList(truthParts.map(phrase))} ${scene.name}.`,
    lesson: noneCorrect ? "Sometimes no option is right. Saying so honestly is part of the job." : tier === "hard" ? "Check every piece: objects, numbers, sides and setting." : tier === "medium" ? "Numbers, look-alikes and missing objects make a caption less accurate." : "Make sure every object and the place are really in the picture.",
  };
}

const PER_TIER = 25;
const SEEDS = { easy: 1000, medium: 2000, hard: 3000 };
export const IMAGE_LABELLING = [];
export const IMAGE_TO_TEXT = [];
for (const tier of ["easy", "medium", "hard"]) {
  for (let i = 1; i <= PER_TIER; i++) {
    IMAGE_LABELLING.push(labellingTask(SEEDS[tier] + i * 7919, tier, i));
    IMAGE_TO_TEXT.push(captionTask(SEEDS[tier] + i * 104729, tier, i));
  }
}
export const itemEmoji = (k) => (ITEMS[k] ? ITEMS[k].e : EXTRA_EMOJI[k] || "");
// Decor used only by task videos (not part of the labelling item pool).
const EXTRA_EMOJI = { raincloud: "🌧️", sun: "☀️", cloud: "☁️" };
