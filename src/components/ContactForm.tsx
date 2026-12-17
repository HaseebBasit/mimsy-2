"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitContactInquiryApi } from "@/lib/api";

const TOPICS = ["A pattern", "A course", "A payment", "A live session", "My account", "Something else"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [receiptRef, setReceiptRef] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address so we can reply.");
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg("Please write a short message (at least 10 characters).");
      return;
    }

    setIsSubmitting(true);
    const res = await submitContactInquiryApi({
      name: trimmedName,
      email: trimmedEmail,
      topic,
      receiptRef: receiptRef.trim(),
      message: trimmedMessage,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setErrorMsg(
        res.error || "Could not send your message. Please try again or email us directly."
      );
      return;
    }

    setSuccessMsg(
      res.message ||
        "Thank you! Your message has been sent to Mimsy Studio. We will reply within 24 hours."
    );
    setName("");
    setEmail("");
    setReceiptRef("");
    setMessage("");
  };

  const field = "w-full min-h-[52px] rounded-[20px] border border-[#D9B5A5] bg-white px-4 text-base text-[#240A12] focus:border-[#B5132F] focus-visible:outline-none";
  const label = "block text-[15px] font-semibold text-[#240A12] mb-2";

  return (
    <section aria-labelledby="contact-form-heading" className="flex flex-col gap-6">
      <h2 id="contact-form-heading" className="m-h2">Write to the studio</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        {errorMsg && (
          <div role="alert" className="rounded-[20px] bg-[#FBDADD] border border-[#FBDADD] px-4 py-3 text-[15px] font-semibold text-[#7C0C1F]">{errorMsg}</div>
        )}
        {successMsg && (
          <div role="status" aria-live="polite" className="rounded-[20px] bg-[#D5EEDC] border border-[#D5EEDC] px-4 py-3 flex items-center gap-2.5 text-[15px] font-semibold text-[#1D5B3F]">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="contact-name" className={label}>Your name</label>
            <input id="contact-name" name="name" type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ayesha Noor" className={field} />
          </div>
          <div>
            <label htmlFor="contact-email" className={label}>Email address</label>
            <input id="contact-email" name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="contact-topic" className={label}>What is it about?</label>
            <select id="contact-topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
              {TOPICS.map((t) => (<option key={t} value={t}>{t}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="contact-receipt" className={label}>Transaction ID <span className="font-normal text-[#6B474F]">(optional)</span></label>
            <input id="contact-receipt" name="receiptRef" type="text" value={receiptRef} onChange={(e) => setReceiptRef(e.target.value)} placeholder="As shown on your receipt" className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="contact-message" className={label}>Message</label>
          <textarea id="contact-message" name="message" rows={6} required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Pattern name, row number and what you see" className={field + " py-3"} />
        </div>
        <div>
          <button type="submit" disabled={isSubmitting} className="m-btn m-btn-clay m-btn-lg disabled:opacity-60">
            <Send className="w-4 h-4" aria-hidden="true" />
            {isSubmitting ? "Sending..." : "Send message"}
          </button>
        </div>
      </form>
    </section>
  );
}
