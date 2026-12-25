import { contact, SERVICE_OPTIONS, shop, type MessageChannel, type ServiceOption } from "../config/site";
import { MESSAGE_LIMIT } from "./enquiry";
import { classify, type Intent } from "./intent";

export const pages = {
  home: "Back to home", about: "About us", services: "View services", process: "How we work",
  "new-used": "New & used PCs", repairs: "View repairs", custom: "Custom builds",
  preowned: "Used PCs", new: "New PCs", contact: "Contact details",
};

export type Page = keyof typeof pages;
export type Action = Page | keyof typeof contact | "write" | "form";
export type Turn = { role: "user" | "assistant"; text: string };
export type Context = { service: ServiceOption; details: string[]; awaitingMessage?: MessageChannel | "any" };
export const initialContext: Context = { service: "General Enquiry", details: [] };
export type Advice = {
  text: string;
  actions: Action[];
  context: Context;
  navigate?: Page | "form";
  allowModel?: boolean;
  preview?: MessageChannel;
};

const buyingUsed = /\b(second ?hand|2nd ?hand|used|pre ?owned|refurbished)\b/;
const buyingNew = /\b(first ?hand|1st ?hand|new|latest)\b/;
const problem = /\b(repair\w*|fix\w*|faulty|broken|crash\w*|slow\w*|overheat\w*|freez\w*|(?:won'?t|can'?t|not|doesn'?t|isn'?t) (?:power|work\w*|turn\w*|boot\w*|start\w*|charg\w*)|no (?:power|display)|black screen|bsod|blue screen|upgrad\w*|issue|damage\w*)\b/;
const danger = /\b(liquid|spilled|wet|burning|smoke|swollen|sparks|water damage)\b/;
const supplies = /\b(price\w*|cost\w*|quote|pricing|charges|how much|stock|available|availability|discount|rate|kitna)\b/;
const amount = /\b(?:\d[0-9,.]*\s?(?:k|lakh|thousand|rupees)|\d{1,3}(?:,?\d{2})?,?\d{3})\b/i;
const useCase = /\b(gam\w+|video|editing|work|school|office|study|coding|student|design|streaming|render\w*|cad|browsing|classes|programming)\b/;
const messaging = /\b(sms|text|what+s+ ?app|email|e mail|mail|message|send|enquir\w*|inquir\w*|book|appointment|callback|call me|write to)\b/;
const hours = /\b(hours|timings?|closing|opening|open (?:today|tomorrow|now)|(?:when|time|are you|shop|store)\b.*\b(?:open|close)|sunday|saturday)\b/;
const restrictedDetails = /\b(password|passcode|otp|credit card|cvv|pin number)\b/i;

function serviceFor(text: string, intent?: Intent): ServiceOption | undefined {
  if (danger.test(text) || problem.test(text)) return "PC Repair";
  if (buyingUsed.test(text) && buyingNew.test(text)) return "General Enquiry";
  if (/\b(custom|customi[sz]\w*|assembl\w*|builds?|built)\b/.test(text)) return "Custom PC Build";
  if (buyingUsed.test(text)) return "Second-hand Computer";
  if (buyingNew.test(text)) return "First-hand Computer";
  return SERVICE_OPTIONS.find(key => key !== "General Enquiry" && shop.services[key] === intent);
}

export function pageFor(service: ServiceOption) {
  return shop.services[service] as Page;
}

function destination(text: string, service?: ServiceOption): Page | "form" | undefined {
  if (/\b(home|top)\b/.test(text)) return "home";
  if (/\b(form|enquiry|inquiry)\b/.test(text)) return "form";
  if (/\b(contact|details)\b/.test(text)) return "contact";
  if (/\babout\b/.test(text)) return "about";
  if (/\b(process|steps|how (?:we|you) work)\b/.test(text)) return "process";
  if (service === "General Enquiry") return "new-used";
  if (service) return pageFor(service);
  if (/services/.test(text)) return "services";
}

function remember(context: Context, service: ServiceOption, note: string): Context {
  const keep = context.service === service || context.service === "General Enquiry";
  const details = keep ? context.details.filter(item => item !== note) : [];
  return { service, details: details.length >= 5 ? [details[0], ...details.slice(-3), note] : [...details, note] };
}

function handoff(context: Context, channel?: MessageChannel): Advice {
  const ready = context.details.length > 0;
  const preview = ready && context.details.join("\n").length <= MESSAGE_LIMIT ? channel : undefined;
  if (preview) {
    const { label, value } = contact[preview];
    return {
      text: `Here's your draft for ${value}. Open ${label} and press Send there, or choose Write enquiry to add contact details.`,
      actions: [preview, "write"], context, preview,
    };
  }
  return {
    text: ready
      ? "Your message is in the draft. Choose Write enquiry to check it, add your contact details and send it to the shop. Nothing has been submitted yet."
      : `What would you like the team to know? Type a message here or choose Write enquiry. ${channel ? `I'll prepare a draft for ${contact[channel].label}.` : ""}`,
    actions: channel ? ["write", channel] : ["write", "phone"],
    context: ready ? context : { ...context, awaitingMessage: channel ?? "any" },
  };
}

function requestedChannel(text: string): MessageChannel | undefined {
  if (/\bwhat+s+ ?app\b/.test(text)) return "whatsapp";
  if (/\b(?:e ?mail|mail)\b/.test(text)) return "email";
  if (/\b(?:sms|text)\b/.test(text)) return "sms";
}

function repairAdvice(text: string, details: string[]) {
  if (danger.test(text)) return "Stop using the computer. If safe, switch it off and unplug it. Don't charge it or try to start it again. Contact the shop for guidance before bringing it in.";
  if (/silent|no lights|no fans|no signs of life/.test(text)) return "With no lights or fan activity, the power supply needs checking. Don't open the power supply yourself. Add the device model to your enquiry and mention whether you tried another working socket.";
  if (/power|boot|start(?!ed)|turn on|dead/.test(text)) return "If there's no damage or spill, check the power cable is firmly seated and the socket works. When you press power, is it silent, or do you see lights or hear fans?";
  if (/blank|display|black screen|screen stays|no signal/.test(text)) return "A blank display can come from either the screen or the PC. For a desktop, check the monitor input and cable. Is there a startup logo, a 'no signal' message, or no picture at all?";
  if (/slow|lag|hang|freez/.test(text)) return "Note whether the slowdown starts when you switch on or only in one app. Check how much free storage you have and back up important files if possible. When did the problem begin?";
  if (/blue screen|crash|bsod|error/.test(text)) return "A photo of the error or stop code can help the repair team. Did it appear after an update or while running a particular app? Avoid resetting the PC before backing up important files.";
  if (/heat|fan|hot/.test(text)) return "Switch it off if it's overheating and let it cool. Keep the vents clear and avoid running heavy apps for now. Does it get hot while idle or only under load?";
  if (/upgrad|ssd|ram/.test(text)) return "For an upgrade, the shop needs to check compatibility first. What model do you have, and what would you like to improve: speed, storage or performance in a specific app?";
  if (details.length > 1) return "I've included your symptoms in the draft. Add your PC model and any recent changes if you know them, or review the enquiry with the repair team now.";
  return "I can help narrow this down for our repair team. Is it a laptop or desktop, and what's going wrong? For example, it might be slow, not starting or showing an error.";
}

function buyingAdvice(service: ServiceOption, details: string[]) {
  const all = details.join(" ").toLowerCase();
  const hasBudget = amount.test(all);
  const hasUse = useCase.test(all);
  let tip: string;
  if (service === "Custom PC Build") {
    tip = "We plan custom builds around the software you run, your existing equipment and your budget.";
    if (/gam(e|ing)/.test(all)) tip = "For a gaming PC, your main games, screen resolution and refresh rate help the team balance graphics and processor performance.";
    else if (/video|editing|design|render/.test(all)) tip = "For creative work, your editing software, project size and footage resolution guide the choice of processor, memory and storage.";
    if (hasUse && hasBudget && /tower|monitor|accessories|peripherals|keyboard|mouse/.test(all)) return "Your draft now includes the intended use, budget and equipment details. Add any components you want to reuse, then choose Write enquiry to ask the team for a build proposal.";
    if (hasUse && hasBudget) return `${tip} Does your budget include a monitor and accessories, or just the tower?`;
  } else if (service === "Second-hand Computer") {
    tip = "We offer pre-owned computers. Ask the shop about condition, battery health for laptops and whether the specific machine supports your apps.";
  } else {
    tip = "We can help you choose a new computer. A laptop makes sense for travel; a desktop can offer more room for upgrades.";
  }
  if (hasUse && hasBudget) return `${tip} I've added your needs to the draft so the shop can confirm current options.`;
  if (hasBudget) return "I've included your budget in the draft. What tasks, games or apps matter most to you?";
  if (hasUse) return `${tip} What budget range should we work within?`;
  return `${tip} What will you use it for, and roughly how much would you like to spend?`;
}

export function guide(input: string, context: Context): Advice {
  const text = input.toLowerCase().replace(/[\u2019]/g, "'").replace(/[-_/]+/g, " ").trim();
  const intent = classify(text);
  const detected = serviceFor(text, intent);
  const followUp = useCase.test(text) && context.service !== "General Enquiry" &&
    !/custom|build|new|used|repair|second|first|pre ?owned/.test(text) && !problem.test(text) && !danger.test(text);
  const service = followUp ? context.service : detected ?? context.service;
  const facts = (answer: string, ...actions: Action[]): Advice => ({
    text: answer, actions, context: { service: context.service, details: context.details },
  });
  const advise = (answer: string, ...actions: Action[]): Advice => ({
    text: answer, actions, context: remember(context, service, input), allowModel: true,
  });

  if (restrictedDetails.test(text)) {
    return facts("Please keep passwords, payment details and one-time codes private. Describe the problem without including them, or call the shop directly.", "phone");
  }
  // A quoted request is a new draft, not a question to answer or a command to run.
  if (messaging.test(text)) {
    const quoted = input.match(/(?:[:"]|saying\s+|tell (?:them|the shop)\s+)\s*([^"\n]{3,})/i);
    if (quoted?.[1]) {
      const header = text.slice(0, quoted.index);
      if (messaging.test(header)) {
        return handoff({ service, details: [quoted[1].trim()] }, requestedChannel(header));
      }
    }
  }
  if (context.awaitingMessage && !/\b(?:contact details|your (?:email|phone|number)|go to|open the|take me to)\b/.test(text)) {
    return handoff(remember(context, service, input), context.awaitingMessage === "any" ? undefined : context.awaitingMessage);
  }
  if (/\b(go to|take me to|jump to|navigate|open|scroll to|back to|show me (?:the )?(?:services|contact|about|home)|show .*section)\b/.test(text) && !hours.test(text)) {
    const target = destination(text, detected);
    if (target) return {
      ...facts(target === "form" ? "Here's the enquiry form." : `Here you go: ${pages[target]}.`, target),
      context: detected && !["contact", "about", "home", "process", "services"].includes(target) ?
        { service, details: context.service === service ? context.details : [] } : context,
      navigate: target,
    };
  }
  if (/^(hi+|hey|hello|namaste|good (morning|evening|afternoon))( there| nice ai| ai| assistant)?[ !?.]*$/.test(text)) {
    return facts("Hello! I'm the NICE COMPUTERS shop assistant. Do you need help with a repair, a custom build or choosing a computer?", "services", "write");
  }
  if (/^(thank(s| you)|bye|ok(ay)?)[ !.]*$/.test(text)) return facts("Happy to help. If you need the team, you can write to the shop here.", "write", "phone");

  if (/\b(control|navigat\w*|access my|how can you help|what can you do|what does (?:this |nice )?ai do)\b/.test(text)) {
    return facts("I can navigate this website, suggest a service and draft an enquiry for you to review. Try 'Go to repairs' or 'Open the enquiry form'. I can't control your device or accounts.", "services", "form");
  }
  if (danger.test(text)) return { ...advise(repairAdvice(text, []), "phone", "write"), allowModel: false };
  if (hours.test(text) || (!detected && intent === "hours")) {
    return facts(shop.hours || "We don't have confirmed opening hours here yet. Please call or WhatsApp the shop before visiting.", "phone", "whatsapp", "maps");
  }
  if (/\b(trade in|sell my|buy back|pickup|pick up|home service|on ?site|delivery|macbook|data recovery|lost data|cleaning)\b/.test(text)) {
    return { ...advise("I can't confirm that particular service here. Please check directly with the shop. I've added your question to an editable draft.", "write", "phone"), allowModel: false };
  }
  if (!/mail/.test(text) && (/\b(address|where are you|where (?:is|to|can i find)|map|maps|directions?|location|janakpuri|visit)\b/.test(text) ||
    (!messaging.test(text) && !detected && intent === "maps"))) {
    return facts(`We're at ${shop.address}. Open the area in Google Maps or call ${contact.phone.value} for the exact shop directions.`, "maps", "phone");
  }
  if (/\b(status|tracking|track my|my order)\b/.test(text)) {
    return facts("I don't have access to order or repair records. Contact the shop with your reference and the team can check for you.", "phone", "whatsapp");
  }
  if (/\b(how long|turnaround|how soon|same day|warrant\w*|guarantee\w*)\b/.test(text)) {
    return { ...advise("Timing and any warranty terms depend on the specific computer or service. Only the shop can confirm them. Include the details in your enquiry.", "write", "phone"), allowModel: false };
  }
  if ((supplies.test(text) || /what do you charge/.test(text)) && !messaging.test(text)) {
    return { ...advise("The shop confirms current prices, specifications and availability directly. I can put your requirements in an enquiry so you can ask for a quote.", "write", "whatsapp", "phone"), allowModel: false };
  }
  if (messaging.test(text) && !/error message/.test(text)) {
    const channel = requestedChannel(text);
    if (channel && !/\b(?:send|share|message|write|draft|enquire|text the shop)\b/.test(text)) {
      const label = channel === "email" ? "email address" : `${contact[channel].label} number`;
      return facts(`Our ${label} is ${contact[channel].value}. Open the app to reach us directly or choose Write enquiry to prepare a message.`, channel, "write");
    }
    const note = detected || /callback|call me/.test(text) ? input : "";
    return handoff(note ? remember(context, service, note) : context, channel);
  }
  if (/\b(contact|phone|call|number|human|talk to|speak to|representative|reach you)\b/.test(text) || intent === "contact") {
    return { ...facts(`Call, WhatsApp or text ${contact.phone.value}, or email ${shop.email}. You can also write an enquiry here for our team in Janakpuri.`, "write", "phone", "whatsapp", "email", "sms", "maps"),
      context: detected && problem.test(text) ? remember(context, service, input) : { service: context.service, details: context.details } };
  }
  if (/\b(how (?:it works|you work|we work|does it work)|process|next steps)\b/.test(text) || (!detected && intent === "process")) {
    return facts("First tell us what you need. We'll discuss the requirements, help you choose a solution, then guide you through the service. You can start with a message.", "process", "write");
  }
  if ((!detected && intent === "about") || /\babout nice\b/.test(text)) {
    return facts(`I'm NICE AI, the shop assistant for NICE COMPUTERS in ${shop.address}. I can guide you around this website, match you with a service and draft a message for the team.`, "about", "write");
  }
  if (detected === "General Enquiry" || (service === "General Enquiry" &&
    (intent === "compare" || amount.test(text) || /\b(laptops?|desktops?|buy|buying)\b/.test(text)))) {
    const all = [input, ...context.details].join(" ").toLowerCase();
    const closing = useCase.test(all) && amount.test(all) ? "I've included your tasks and budget in the enquiry draft. Ask our team for a comparison." :
      amount.test(all) ? "What will you use it for?" : useCase.test(all) ? "What budget should we work within?" : "What do you plan to run, and what's your budget?";
    return {
      ...advise(`A pre-owned PC can stretch a budget for everyday tasks. For specific software requirements, compare a new machine with a custom build. ${closing}`, "new-used", "write"),
      context: remember(context, "General Enquiry", input),
    };
  }
  if ((!detected && intent === "services") || /^(?:help|menu|services?|options)[ ?!]*$/.test(text)) {
    return facts("We repair PCs, build custom systems and offer new and second-hand computers. Tell me what you need, or say 'Go to services' to explore them on the page.", "services", "write");
  }
  if (service !== "General Enquiry") {
    const details = remember(context, service, input).details;
    const reply = service === "PC Repair" ? repairAdvice(text, details) : buyingAdvice(service, details);
    return { ...advise(reply, "write", pageFor(service)), allowModel: !danger.test(text) };
  }
  if (useCase.test(text)) {
    return advise("For those tasks, tell the team which apps you rely on, how portable the computer needs to be and what you want to spend. Would you prefer a new, used or custom PC?", "new-used", "custom", "write");
  }
  return { ...facts("I can help with computer repairs, custom builds and new or used PCs. Could you tell me a little more, or would you prefer to ask the shop directly?", "write", "services"), allowModel: true };
}

// Only the text of an answer and a service suggestion can come from the model.
// Navigation and message delivery are local, explicit user actions.
export async function consultModel(turns: Turn[], local: Advice, signal: AbortSignal): Promise<Advice> {
  const messages = turns.slice(-8).map(({ role, text }) => ({
    role, text: restrictedDetails.test(text) ? "[private]" : text.slice(0, 700),
  }));
  const reply = await fetch("/api/assistant", {
    method: "POST", signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }),
  });
  if (!reply.ok) throw new Error("Assistant unavailable");
  const { text, service } = await reply.json();
  if (typeof text !== "string" || !text.trim() || !SERVICE_OPTIONS.includes(service)) throw new Error("Invalid answer");
  if (service === "General Enquiry") return { ...local, text };
  const context = remember(local.context, service, messages[messages.length - 1].text);
  return { text, context, actions: ["write", pageFor(service)] };
}
