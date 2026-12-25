import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Cpu, Mail, MapPin,
  MessageCircle, MessageSquare, Monitor, PencilLine, Phone, RotateCcw, Wrench, X,
} from "lucide-react";
import { motion } from "motion/react";
import { composeLink, contact, REMOTE_AI, type ServiceOption } from "../config/site";
import { consultModel, guide, initialContext, pages, type Action, type Advice, type Turn } from "../lib/assistant";
import { useScrollPast } from "../lib/hooks";
import { scrollToSection } from "../lib/scroll";
import EnquiryForm, { type EnquiryPreselection } from "./EnquiryForm";
import { WhatsApp } from "./ui";

const starters = [
  { icon: Wrench, text: "I need a PC repair" },
  { icon: Cpu, text: "Plan a custom build" },
  { icon: Monitor, text: "Compare new and used PCs" },
  { icon: MessageCircle, text: "Contact the shop" },
];
const links = {
  whatsapp: { label: "WhatsApp", icon: WhatsApp },
  phone: { label: "Call shop", icon: Phone },
  email: { label: "Email", icon: Mail },
  sms: { label: "SMS", icon: MessageSquare },
  maps: { label: "Google Maps", icon: MapPin },
};

function Orb() {
  return <span className="ai-orb" aria-hidden="true"><span /></span>;
}

function ActionLink({ action, advice, onAction }: { action: Action; advice: Advice; onAction: (action: Action) => void }) {
  if (action in links) {
    const channel = action as keyof typeof links;
    const { label, icon: Icon } = links[channel];
    const preview = advice.preview === channel ? advice.preview : undefined;
    const href = preview
      ? composeLink(preview, advice.context.details.join("\n"), advice.context.service)
      : contact[channel].href;
    return (
      <a href={href} target={href.startsWith("https:") ? "_blank" : undefined} rel="noreferrer">
        <Icon size={15} />{preview ? `Open ${label}` : label}
      </a>
    );
  }
  if (action === "write") {
    return <button type="button" className="ai-write" onClick={() => onAction(action)}><PencilLine size={15} />Write enquiry</button>;
  }
  return (
    <button type="button" onClick={() => onAction(action)}>
      {action === "form" ? "Enquiry form" : pages[action as keyof typeof pages]}<ArrowUpRight size={16} />
    </button>
  );
}

type Props = { nearContact: boolean; onEnquire: (service: ServiceOption, message?: string) => void };

export default function Assistant({ onEnquire, nearContact }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [history, setHistory] = useState<Turn[]>([]);
  const [last, setLast] = useState<Advice>();
  const [draft, setDraft] = useState<EnquiryPreselection | null>(null);
  const [question, setQuestion] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [offline, setOffline] = useState(false);
  const scrolled = useScrollPast(200);

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  useLayoutEffect(() => {
    const log = chat.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [history, draft]);

  function focusInput() {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }

  function show() {
    dialog.current?.showModal();
    if (chat.current && history.length) chat.current.scrollTop = chat.current.scrollHeight;
    focusInput();
  }

  function restart() {
    pending.current?.abort();
    pending.current = null;
    setHistory([]);
    setQuestion("");
    setLast(undefined);
    setWaiting(false);
    setOffline(false);
    focusInput();
  }

  function act(action: Action, context = last?.context ?? initialContext) {
    // Draft with the visitor's own words, never an AI-generated claim or a chat transcript.
    const message = context.details.join("\n");
    if (action === "write") {
      setDraft({ service: context.service, message });
      return;
    }
    dialog.current?.close();
    if (action === "form") onEnquire(context.service, message || undefined);
    else if (action in pages) requestAnimationFrame(() => scrollToSection(action));
  }

  async function ask(text: string) {
    const prompt = text.trim();
    if (!prompt || waiting) return;
    const turns: Turn[] = [...history, { role: "user", text: prompt }];
    setHistory(turns);
    setQuestion("");
    let result = guide(prompt, last?.context ?? initialContext);

    if (REMOTE_AI && result.allowModel) {
      const current = new AbortController();
      pending.current = current;
      const timer = window.setTimeout(() => current.abort(), 15000);
      setWaiting(true);
      try {
        result = await consultModel(turns, result, current.signal);
        setOffline(false);
      } catch {
        if (pending.current === current) setOffline(true);
      } finally {
        window.clearTimeout(timer);
      }
      if (pending.current !== current) return;
      pending.current = null;
      setWaiting(false);
    }

    setHistory([...turns, { role: "assistant", text: result.text }]);
    setLast(result);
    if (result.navigate) act(result.navigate, result.context);
    else focusInput();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  return (
    <>
      <button type="button" className="assistant-launch" data-scrolled={scrolled} data-compact={nearContact} title="Ask NICE AI"
        aria-label="Ask NICE AI" aria-haspopup="dialog" aria-controls="nice-assistant" onClick={show}>
        <Orb /> <span>Ask NICE AI</span>
      </button>
      <dialog id="nice-assistant" className="assistant-dialog" ref={dialog} aria-labelledby="assistant-heading"
        data-lenis-prevent="" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="assistant">
          <header className="ai-header">
            {draft ? (
              <button type="button" aria-label="Back to chat" onClick={() => {
                setDraft(null);
                requestAnimationFrame(focusInput);
              }}><ArrowLeft /></button>
            ) : <Orb />}
            <div className="grow">
              <h2 id="assistant-heading">{draft ? "Shop enquiry" : "NICE AI"}</h2>
              <p>{draft ? "NICE COMPUTERS" : "Shop assistant"}</p>
            </div>
            {history.length > 0 && !draft && (
              <button type="button" aria-label="New conversation" title="New conversation" onClick={restart}>
                <RotateCcw />
              </button>
            )}
            <button type="button" aria-label="Close assistant" onClick={() => dialog.current?.close()}><X /></button>
          </header>
          {draft ? (
            <div className="ai-scroll ai-form">
              <EnquiryForm preselection={draft} compact />
            </div>
          ) : (
            <>
              <div className="ai-scroll" ref={chat}>
                {!history.length && (
                  <div className="ai-welcome">
                    <h3>How can I help?</h3>
                    <p>Tell me what you need. I can help you choose a service or write to our team in Janakpuri.</p>
                    <div className="ai-prompts">
                      {starters.map(({ text, icon: Icon }) => (
                        <button type="button" key={text} onClick={() => void ask(text)}>
                          <Icon size={18} />{text}<ArrowRight size={17} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div role="log" aria-label="Conversation" aria-live="polite" className="ai-conversation">
                  {history.map((turn, index) => (
                    <motion.p key={index} className={`ai-turn ai-turn--${turn.role}`}
                      initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }}>
                      <span className="sr-only">{turn.role === "user" ? "You" : "NICE AI"}: </span>{turn.text}
                    </motion.p>
                  ))}
                  {waiting && <p className="ai-thinking" role="status">Thinking<span>.</span><span>.</span><span>.</span></p>}
                </div>
                {last && !waiting && (
                  <>
                    {last.preview && <p className="ai-draft-text">{last.context.details.join("\n")}</p>}
                    <div className="ai-actions">
                      {last.actions.map(action => <ActionLink action={action} key={action} advice={last} onAction={act} />)}
                    </div>
                  </>
                )}
              </div>
              <form className="ai-entry" onSubmit={submit}>
                <div>
                  <input ref={input} type="text" aria-label="Ask NICE AI a question" value={question} maxLength={600}
                    autoComplete="off" placeholder="Ask NICE AI..." onChange={event => setQuestion(event.target.value)} />
                  <button type="submit" disabled={!question.trim() || waiting} aria-label="Send message"><ArrowUp size={21} /></button>
                </div>
                <p>{offline ? "Using on-device guidance for now." : REMOTE_AI ? "AI chat uses OpenAI. Keep private details out of chat." : "On-device guidance. Keep passwords private."}</p>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
