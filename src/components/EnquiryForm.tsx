import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, Mail, MessageSquare, PencilLine } from "lucide-react";
import { motion } from "motion/react";
import { contact, composeLink, DELIVERY_CHANNELS, FORM_ENDPOINT, MESSAGE_CHANNELS, SERVICE_OPTIONS } from "../config/site";
import type { MessageChannel, ServiceOption } from "../config/site";
import { canSubmit, MESSAGE_LIMIT, sendEnquiry, summaryFor, validate, type Enquiry, type Errors } from "../lib/enquiry";
import { Button, WhatsApp } from "./ui";

export type EnquiryPreselection = { service: ServiceOption; message?: string };
type Status = "edit" | "sending" | "ready" | "submitted" | "error";
const empty: Enquiry = { name: "", contact: "", service: "", message: "" };
const icons = { email: Mail, whatsapp: WhatsApp, sms: MessageSquare };

function Review({ values }: { values: Enquiry }) {
  const [app, setApp] = useState<MessageChannel>();
  const [copy, setCopy] = useState<"copy" | "copied" | "manual">("copy");
  const preview = useRef<HTMLParagraphElement>(null);
  const summary = summaryFor(values);

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopy("copied");
    } catch {
      const selection = window.getSelection();
      if (selection && preview.current) selection.selectAllChildren(preview.current);
      const copied = selection && document.execCommand?.("copy");
      setCopy(copied ? "copied" : "manual");
    }
  }

  return (
    <>
      <p className="form-result__summary" ref={preview} data-lenis-prevent="">{summary}</p>
      <button type="button" className="text-action" onClick={copyToClipboard}>
        {copy === "copied" ? <Check size={15} /> : <Copy size={15} />}
        {copy === "copied" ? "Copied to clipboard" : copy === "manual" ? "Select and copy the text above" : "Copy enquiry"}
      </button>
      <div className="send-links">
        {MESSAGE_CHANNELS.map(channel => {
          const Icon = icons[channel];
          return (
            <a key={channel} href={composeLink(channel, summary, values.service || "General Enquiry")}
              onClick={() => setApp(channel)} target={channel === "whatsapp" ? "_blank" : undefined} rel="noreferrer">
              <Icon size={18} /> Open {contact[channel].label} <ArrowUpRight size={17} />
            </a>
          );
        })}
      </div>
      <p className="form-note" role="status">
        {app ? `Finish sending in your ${contact[app].label} app. If it didn't open, copy your enquiry or choose another app.` :
          "Choose an app above and press Send there. These links only prepare a draft."}
      </p>
    </>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p role="alert" id={`${id}-error`} className="field__error">{message}</p> : null;
}

export default function EnquiryForm({ preselection, compact = false }: {
  preselection: EnquiryPreselection | null;
  compact?: boolean;
}) {
  const [values, setValues] = useState<Enquiry>(() => ({
    ...empty, service: preselection?.service ?? "", message: preselection?.message ?? "",
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("edit");
  const busy = status === "sending";
  const showForm = status === "edit" || busy;
  const prefix = compact ? "assistant" : "enquiry";
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const suggestion = useRef(preselection);

  useEffect(() => {
    if (suggestion.current === preselection || !preselection || busy) return;
    const previous = suggestion.current?.message;
    suggestion.current = preselection;
    setValues(prev => {
      const stale = prev.service !== preselection.service && prev.message === previous;
      return { ...prev, service: preselection.service, message: preselection.message ?? (stale ? "" : prev.message) };
    });
    setErrors({});
    setStatus("edit");
  }, [preselection, busy]);

  useEffect(() => {
    if (showForm) return;
    heading.current?.focus({ preventScroll: true });
    if (compact) root.current?.parentElement?.scrollTo({ top: 0 });
    else if ((root.current?.getBoundingClientRect().top ?? 0) < 94) root.current?.scrollIntoView();
  }, [showForm, compact]);

  function field(key: keyof Enquiry) {
    const id = `${prefix}-${key}`;
    return {
      id, name: key, required: true, className: "field__control", value: values[key],
      "aria-invalid": errors[key] ? true : undefined,
      "aria-describedby": errors[key] ? `${id}-error` : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const next = { ...values, [key]: event.target.value };
        setValues(next);
        if (errors[key]) setErrors(prev => ({ ...prev, [key]: validate(next)[key] }));
      },
    };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const problems = validate(values);
    setErrors(problems);
    const invalid = Object.keys(problems)[0];
    if (invalid) {
      document.getElementById(`${prefix}-${invalid}`)?.focus();
      return;
    }
    if (!canSubmit) {
      setStatus("ready");
      return;
    }
    setStatus("sending");
    try {
      await sendEnquiry(values);
      setStatus("submitted");
      setValues(empty);
    } catch {
      setStatus("error");
    }
  }

  function edit() {
    setStatus("edit");
    requestAnimationFrame(() => document.getElementById(`${prefix}-name`)?.focus());
  }

  const headingText = showForm ? "Tell us what you need" : status === "error" ? "Submission not confirmed" :
    status === "submitted" ? "Enquiry submitted" : "Ready to send";

  return (
    <div className={compact ? "form-card form-card--compact" : "form-card"} ref={root} id={`${prefix}-form-card`}>
      <h3 className="form-card__title" ref={heading} tabIndex={-1}>{headingText}</h3>
      {showForm ? (
        <form className="enquiry-form" aria-label="Enquiry form" onSubmit={submit} noValidate aria-busy={busy}>
          <fieldset className="form-grid" disabled={busy}>
            <div className="form-field">
              <label htmlFor={`${prefix}-name`}>Name</label>
              <input {...field("name")} placeholder="Your name" autoComplete="name" maxLength={80} />
              <FieldError id={`${prefix}-name`} message={errors.name} />
            </div>
            <div className="form-field">
              <label htmlFor={`${prefix}-contact`}>Contact details</label>
              <input {...field("contact")} placeholder="Email or phone" autoComplete="email" maxLength={120} autoCapitalize="none" spellCheck={false} />
              <FieldError id={`${prefix}-contact`} message={errors.contact} />
            </div>
            <div className="form-field form-field--wide">
              <label htmlFor={`${prefix}-service`}>Service required</label>
              <div className="relative">
                <select {...field("service")}>
                  <option value="" disabled>Select a service</option>
                  {SERVICE_OPTIONS.map(service => <option key={service} value={service}>{service}</option>)}
                </select>
                <ChevronDown size={17} className="field-arrow" />
              </div>
              <FieldError id={`${prefix}-service`} message={errors.service} />
            </div>
            <div className="form-field form-field--wide">
              <label htmlFor={`${prefix}-message`}>Message</label>
              <textarea {...field("message")} rows={compact ? 3 : 5} maxLength={MESSAGE_LIMIT}
                placeholder="Describe your issue or the PC you have in mind..." data-lenis-prevent="" />
              <FieldError id={`${prefix}-message`} message={errors.message} />
              {values.message.length > MESSAGE_LIMIT - 80 && <small>{values.message.length}/{MESSAGE_LIMIT}</small>}
            </div>
          </fieldset>
          <div className="form-submit">
            <Button type="submit" variant="primary" loading={busy} disabled={busy} icon="right">
              {busy ? "Submitting..." : canSubmit ? "Send enquiry" : "Review enquiry"}
            </Button>
            <p className="form-note">
              {canSubmit ? `Submit directly to NICE COMPUTERS${FORM_ENDPOINT ? "" : ` via ${DELIVERY_CHANNELS.map(key => contact[key].label).join(", ")}`}.` :
                "Next, choose WhatsApp, email or SMS. You send the message from your app."}
            </p>
          </div>
        </form>
      ) : (
        <motion.div key={status} className="form-result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="body-copy" role="status">
            {status === "submitted" ? "Thank you. Your enquiry was accepted for delivery to the shop." :
              status === "error" ? "We couldn't confirm your enquiry. Your details are still here. Contact the shop directly below, or edit and retry." :
              "Nothing has been sent yet. Check your details and choose how to reach the shop."}
          </p>
          {status !== "submitted" && <Review values={values} />}
          <button type="button" className="text-action" onClick={edit}>
            <PencilLine size={15} /> {status === "submitted" ? "New enquiry" : "Edit details"}
          </button>
        </motion.div>
      )}
    </div>
  );
}
