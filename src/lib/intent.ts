// A small example-based intent classifier. Character trigrams also match typos
// and word endings, without downloading a model or sending chat to a service.
const examples = {
  repairs: [
    "repair", "pc repairs", "fix my broken laptop", "broken screen", "troubleshoot an issue",
    "diagnostics", "no power", "not booting", "not turning on", "won't turn on", "no display",
    "does not start", "stopped working", "isn't working", "can't start", "stuck on startup", "black screen",
    "slow performance", "running slowly", "windows error", "crashing", "won't boot", "crashes",
    "keeps restarting", "blue screen", "overheating", "loud fans", "freezing", "hangs", "virus",
    "upgrade old computer", "keyboard damage", "battery not charging", "water damage", "ssd upgrade",
    "screen flickering", "dead laptop", "boots then shuts down", "pc chalu nahi ho raha", "kharab hai",
    "no lights", "broken hinge", "laptop won't charge", "cracked display", "speaker problem", "replace laptop screen",
  ],
  custom: [
    "custom pc build", "customized desktop", "build", "custom built", "builds", "assemble", "assembly",
    "gaming setup", "gaming rig", "custom workstation", "streaming setup", "video editing rig",
    "assemble a system", "build for design", "parts list", "components", "configuration", "pc banwana hai",
  ],
  preowned: [
    "used pc", "preowned computer", "pre owned", "secondhand", "second hand", "2nd hand",
    "refurbished", "pre loved", "preowned laptop options", "buy used", "purana laptop",
  ],
  new: [
    "brand new", "new computer", "first hand", "firsthand", "1st hand", "buy new", "latest models",
    "latest laptop", "new computers", "naya laptop",
  ],
  compare: [
    "new vs used", "compare options", "new or second hand", "what should I buy", "help me choose",
    "buy a pc", "recommend a computer", "buying advice", "buy laptop", "choosing between options",
  ],
  maps: ["location", "directions", "address", "where are you located", "store address", "find the shop", "kahan hai"],
  hours: ["hours", "opening time", "timings", "open today", "what time do you open", "when are you open", "closing time"],
  contact: ["contact", "get in touch", "talk to someone", "reach you", "human assistance", "customer support", "enquiry", "email address"],
  services: ["services", "how can you help", "what do you do", "what can you help with", "what do you offer", "what can you do"],
  about: ["about you", "about the shop", "who are you", "who is nice computers", "business information"],
  process: ["process", "how does it work", "how do you work", "next steps", "how to get started"],
};

export type Intent = keyof typeof examples;
type Features = Map<string, number>;

function features(input: string) {
  const tokens = input.toLowerCase().replace(/['\u2019]/g, "").match(/[a-z0-9]+/g) ?? [];
  const vector: Features = new Map();
  for (const token of tokens) {
    if (/^(a|and|the|i|we|is|my|it|can|me|for|to|in|your|you|need|want|please|pc|pcs|laptop|computer|desktop|an)$/.test(token)) continue;
    vector.set(token, 1);
    const word = `^${token}$`;
    for (let i = 0; i < word.length - 2; i++) vector.set(`#${word.slice(i, i + 3)}`, .42);
  }
  return vector;
}

const samples = Object.entries(examples).flatMap(([label, phrases]) =>
  phrases.map(phrase => ({ intent: label as Intent, vector: features(phrase) }))
);
const counts: Features = new Map();
for (const sample of samples) {
  for (const term of sample.vector.keys()) counts.set(term, (counts.get(term) ?? 0) + 1);
}

// Inverse document frequency gives distinctive terms more weight than common ones.
function normalise(vector: Features) {
  let length = 0;
  for (const [term, weight] of vector) {
    const score = weight * Math.log(1 + samples.length / (counts.get(term) ?? 1));
    vector.set(term, score);
    length += score ** 2;
  }
  length = Math.sqrt(length);
  for (const [term, weight] of vector) vector.set(term, weight / length);
  return vector;
}

samples.forEach(sample => normalise(sample.vector));

export function classify(input: string): Intent | undefined {
  const query = normalise(features(input));
  let best = .29;
  let intent: Intent | undefined;
  for (const sample of samples) {
    let score = 0;
    for (const [term, weight] of sample.vector) score += weight * (query.get(term) ?? 0);
    if (score > best) {
      intent = sample.intent;
      best = score;
    }
  }
  return intent;
}
