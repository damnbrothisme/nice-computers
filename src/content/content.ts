import { shop, type ServiceOption } from "../config/site";

/* ------------------------------------------------------------------ */
/* Shared types                                                        */
/* ------------------------------------------------------------------ */
export type HeadlineSegment = { text: string; serif?: boolean };
export type Headline = HeadlineSegment[][];

export type ChapterKey = "repairs" | "custom" | "preowned" | "new";

export type ChapterContent = {
  key: ChapterKey;
  number: string;
  /** Short label shown in the chapter's top rule, e.g. "PC Repairs". */
  name: string;
  headline: Headline;
  body: string;
  note: string;
  cta: string;
  service: ServiceOption;
};

export type ServiceMedia = {
  /** Set to a path such as "/images/workshop.jpg" once real photography exists. */
  src: string | null;
  alt: string;
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
export const HERO_COPY = {
  support:
    "From expert PC repairs to custom-built systems and new and pre-owned computers, NICE\u00a0COMPUTERS helps you get more from technology.",
  ctaPrimary: "Explore Our Services",
  ctaSecondary: "Contact NICE COMPUTERS",
  scrollCue: "Scroll to explore",
};

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */
export const SERVICES_INTRO = {
  eyebrow: "Services / What we do",
  meta: "Services 01 / 04",
  title: [
    [{ text: "FOUR SERVICES." }],
    [{ text: "ONE STANDARD.", serif: true }],
  ] as Headline,
  body: "Whether your PC has stopped working or you're ready for a different computer, start with what you need.",
};

export const NEW_USED_INTRO = {
  eyebrow: "New & Used PCs",
  meta: "Services 03 / 04",
  title: [
    [{ text: "THE RIGHT MACHINE." }],
    [{ text: "ON YOUR TERMS.", serif: true }],
  ] as Headline,
  body: "Not sure whether to buy new or pre-owned? Tell us which apps you use and what you'd like to spend. We'll help you compare your options.",
};

export const SERVICE_CHAPTERS: Record<ChapterKey, ChapterContent> = {
  repairs: {
    key: "repairs",
    number: "01",
    name: "PC Repairs",
    headline: [[{ text: "WE FIX" }], [{ text: "WHAT MATTERS." }]],
    body: "From startup problems to unexpected slowdowns, NICE COMPUTERS can help with computer repairs. Describe what you see and when it started so we can discuss the next step.",
    note: "If you see an error message, include the exact wording in your enquiry.",
    cta: "Contact About Repairs",
    service: "PC Repair",
  },
  custom: {
    key: "custom",
    number: "02",
    name: "Custom PC Builds",
    headline: [[{ text: "BUILT" }], [{ text: "AROUND ", serif: false }, { text: "YOU.", serif: true }]],
    body: "What will you do on your new PC? We start with the software you run, the performance you need and your budget. Then we plan a custom system around you.",
    note: "Let us know if you have a monitor or components you'd like to keep.",
    cta: "Discuss a custom build",
    service: "Custom PC Build",
  },
  preowned: {
    key: "preowned",
    number: "03",
    name: "Second-hand Computers",
    headline: [[{ text: "SMARTER TECHNOLOGY." }], [{ text: "NEW POSSIBILITIES." }]],
    body: "For everyday work, a second-hand computer could be a good fit. Talk to NICE COMPUTERS about the tasks you need it for and the pre-owned options that suit your budget.",
    note: "Ask about the condition and specifications of any machine you're considering.",
    cta: "Ask about pre-owned",
    service: "Second-hand Computer",
  },
  new: {
    key: "new",
    number: "04",
    name: "First-hand Computers",
    headline: [[{ text: "THE LATEST." }], [{ text: "YOUR ", serif: false }, { text: "WAY.", serif: true }]],
    body: "Looking for a brand-new computer? We'll help you compare first-hand options, from a desktop for your workspace to a computer you can take with you.",
    note: "Contact the shop for current prices, specifications and availability.",
    cta: "Ask about new computers",
    service: "First-hand Computer",
  },
};

export const SERVICE_MEDIA: Record<ChapterKey, ServiceMedia> = {
  repairs: {
    src: null,
    alt: "NICE COMPUTERS repair workshop",
  },
  custom: {
    src: null,
    alt: "NICE COMPUTERS custom-built PC photography",
  },
  preowned: {
    src: null,
    alt: "Second-hand and pre-owned computers at NICE COMPUTERS",
  },
  new: {
    src: null,
    alt: "First-hand computers available at NICE COMPUTERS",
  },
};

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */
export type FileRow = { label: string; value: string | null };

export const ABOUT_COPY = {
  eyebrow: "About NICE COMPUTERS",
  meta: "Company profile",
  title: [
    [{ text: "BUILT ON" }],
    [{ text: "TECHNOLOGY." }],
    [{ text: "DRIVEN BY TRUST.", serif: true }],
  ] as Headline,
  paragraphs: [
    `NICE COMPUTERS is based in ${shop.address}. We repair computers, build custom PCs and help you choose between new and pre-owned systems.`,
    "Sometimes a repair makes more sense than a replacement. Sometimes your work has outgrown your PC. We start with the way you use your computer, then talk through the options and what each one means for your budget.",
  ],
  pullQuote: "The right answer is the one that fits you. Everything starts with a clear conversation.",
  values: [
    {
      title: "Clarity",
      body: "Plain explanations, so you understand what is happening and why.",
    },
    {
      title: "Fit",
      body: "Recommendations start with your needs, intended use and budget.",
    },
    {
      title: "Trust",
      body: "An open, helpful approach from the first conversation onward.",
    },
  ],
  fileRows: [
    { label: "Established", value: null },
    { label: "Team size", value: null },
  ] as FileRow[],
};

/* ------------------------------------------------------------------ */
/* Process                                                             */
/* ------------------------------------------------------------------ */
export const PROCESS_COPY = {
  eyebrow: "How we work",
  title: [
    [{ text: "FOUR STEPS." }],
    [{ text: "NO GUESSWORK.", serif: true }],
  ] as Headline,
  body: "From the first message to the finished service, the aim is simple: keep you informed and make the next step clear.",
  steps: [
    {
      number: "01",
      title: "Get in touch",
      body: "Send a message, call us or visit the shop in Janakpuri. Tell us what's going wrong or what you want your computer to do.",
    },
    {
      number: "02",
      title: "Discuss",
      body: "We talk through your requirements together, from the apps you use most to any problems you've noticed and what you'd like to spend.",
    },
    {
      number: "03",
      title: "Find the right solution",
      body: "We identify the repair, build or computer that fits your needs. You can ask about the trade-offs before you decide.",
    },
    {
      number: "04",
      title: "Complete the service",
      body: "Once you choose how to proceed, we'll explain the next steps and guide you through the service.",
    },
  ],
  stackNote: "Talk to the shop about timing for your service.",
};

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */
export const CONTACT_COPY = {
  eyebrow: "Get in touch",
  title: [[{ text: "CONTACT NICE" }], [{ text: "COMPUTERS.", serif: true }]] as Headline,
  lede: "Tell us what's happening with your PC or what you want from your next one. Talk to the shop directly or write an enquiry.",
};

export const FOOTER_COPY = {
  tagline:
    "Computer repairs, custom builds and new and pre-owned computers. Technology, built right.",
  note: "Computer repairs · Custom builds · New computers · Pre-owned computers",
};
