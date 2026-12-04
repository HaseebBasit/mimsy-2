"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitContactInquiryApi } from "@/lib/api";

const TOPICS = [
  "Pattern Row Help",
  "Order / Receipt Verification",
  "Live 1-on-1 Coaching",
  "Account or Portal Access",
  "General Studio Question",
];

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

  return (
    <section
      aria-labelledby="contact-form-heading"
      className="mt-8 bg-white border border-[#EFE4DD] rounded-2xl p-6 sm:p-8 shadow-card"
    >
      <div className="max-w-2xl">
        <h2
          id="contact-form-heading"
          className="font-serif font-bold text-2xl text-[#231915]"
        >
          Send Us a Direct Studio Message
        </h2>
        <p className="mt-1.5 text-sm text-[#5E504A]">
          Submit your question right here and we&apos;ll reply to your inbox within
          24 hours.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-[#FDF2F2] border border-[#F5C6C6] px-4 py-3 text-sm font-medium text-[#9B1C1C]"
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-[#DCE3D6]/70 border border-[#BFD0B4] px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-[#4D5E46]"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
            >
              Your Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ayesha Khan"
              className="w-full min-h-[44px] rounded-xl border border-[#E5D8D0] bg-[#FAF6F2] focus:bg-white focus:border-[#9E4427] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-2 px-4 py-2.5 text-sm text-[#231915]"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] rounded-xl border border-[#E5D8D0] bg-[#FAF6F2] focus:bg-white focus:border-[#9E4427] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-2 px-4 py-2.5 text-sm text-[#231915]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-topic"
              className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
            >
              Topic
            </label>
            <select
              id="contact-topic"
              name="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E5D8D0] bg-[#FAF6F2] focus:bg-white focus:border-[#9E4427] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-2 px-4 py-2.5 text-sm text-[#231915]"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-receipt"
              className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
            >
              Receipt / Transaction ID (Optional)
            </label>
            <input
              id="contact-receipt"
              name="receiptRef"
              type="text"
              value={receiptRef}
              onChange={(e) => setReceiptRef(e.target.value)}
              placeholder="e.g., TRX-849201"
              className="w-full min-h-[44px] rounded-xl border border-[#E5D8D0] bg-[#FAF6F2] focus:bg-white focus:border-[#9E4427] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-2 px-4 py-2.5 text-sm text-[#231915]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-bold uppercase tracking-wider text-[#5E504A] mb-1.5"
          >
            How Can We Help?
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your pattern question, row number, or booking request..."
            className="w-full rounded-xl border border-[#E5D8D0] bg-[#FAF6F2] focus:bg-white focus:border-[#9E4427] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-2 px-4 py-3 text-sm text-[#231915]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 text-white font-bold text-sm sm:text-base px-6 py-3 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4427] focus-visible:ring-offset-2"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          {isSubmitting ? "Sending Message..." : "Send Message"}
        </button>
      </form>
    </section>
  );
}
