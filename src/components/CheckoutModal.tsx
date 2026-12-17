"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Landmark,
  Lock,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { PublicReceivingAccountsData } from "@/data/adminSettings";
import {
  fetchPublicReceivingAccountsApi,
  getCachedReceivingAccounts,
} from "@/lib/api";
import {
  getEnabledPaymentChannels,
  PAYMENTS_UNAVAILABLE_MESSAGE,
  RECEIPT_ACCEPT,
  resolveActiveChannel,
  validateReceiptFile,
  type ManualPaymentChannel as ManualChannel,
} from "@/lib/paymentChannels";
import { useDialogA11y } from "@/lib/useDialogA11y";

const PAYMENT_CHANNELS: { id: ManualChannel; label: string }[] = [
  { id: "Local Bank", label: "Bank transfer" },
  { id: "JazzCash", label: "JazzCash" },
  { id: "EasyPaisa", label: "EasyPaisa" },
];

/**
 * Manual receipt checkout modal supporting Local Bank Transfer, JazzCash, and EasyPaisa.
 */
export function CheckoutModal() {
  const { activeCheckout, closeCheckout, completePurchase, user } = useAuth();
  const [channel, setChannel] = useState<ManualChannel>("Local Bank");
  const [transactionId, setTransactionId] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(activeCheckout), closeCheckout);

  useEffect(() => {
    if (!activeCheckout) return;
    let active = true;
    setChannelsLoaded(false);
    fetchPublicReceivingAccountsApi().then((res) => {
      if (!active) return;
      setReceivingData(res.data);
      setChannelsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [activeCheckout]);

  if (!activeCheckout || activeCheckout.isFree || activeCheckout.priceUsd <= 0) {
    return null;
  }

  const bank = receivingData.receivingAccounts.bankTransfer;
  const jazz = receivingData.receivingAccounts.jazzCash;
  const easy = receivingData.receivingAccounts.easyPaisa;
  const enabledChannels = getEnabledPaymentChannels(receivingData);
  const activeChannel = resolveActiveChannel(channel, enabledChannels);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setLocalError(fileError);
      return;
    }
    setLocalError("");
    setReceiptFile(file);
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setReceiptPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLocalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel) {
      setLocalError(PAYMENTS_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!transactionId.trim()) {
      setLocalError("Please enter your Transaction ID or reference number.");
      return;
    }
    if (!receiptPreviewUrl) {
      setLocalError("Please upload your payment receipt screenshot.");
      return;
    }
    setLocalError("");
    setIsSubmitting(true);
    try {
      await completePurchase(
        activeCheckout,
        activeChannel,
        transactionId.trim(),
        receiptFile,
        receiptPreviewUrl
      );
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : "Could not submit payment receipt. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const rows: { key: string; label: string; value: string; copy?: string }[] =
    activeChannel === "Local Bank"
      ? [
          { key: "title", label: "Account name", value: bank.accountTitle },
          { key: "bank", label: "Bank", value: bank.bankName },
          { key: "acc", label: "Account number", value: bank.accountNumber, copy: bank.accountNumber },
          { key: "iban", label: "IBAN", value: bank.iban, copy: bank.iban },
        ]
      : activeChannel === "JazzCash"
        ? [
            { key: "title", label: "Account name", value: jazz.accountTitle },
            { key: "jazzcash", label: "JazzCash number", value: jazz.mobileNumber, copy: jazz.mobileNumber.replace(/-/g, "") },
          ]
        : activeChannel === "EasyPaisa"
          ? [
              { key: "title", label: "Account name", value: easy.accountTitle },
              { key: "easypaisa", label: "EasyPaisa number", value: easy.mobileNumber, copy: easy.mobileNumber.replace(/-/g, "") },
            ]
          : [];
  const amount = `Rs ${activeCheckout.pricePkr.toLocaleString()}`;
  const step = "m-serif m-0 text-[24px] leading-[1.25]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#261A17]/60 p-4" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title" onClick={closeCheckout}>
      <div ref={dialogRef} tabIndex={-1} className="m-reveal relative w-full max-w-[640px] max-h-[92vh] overflow-y-auto bg-white rounded-[10px] outline-none shadow-[0_30px_80px_rgba(38,26,23,.35)]" onClick={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden bg-[#F8CDB5] px-[clamp(20px,4vw,36px)] pt-7 pb-6">
          <img src="/design/doily-dark.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[420px] right-[-160px] top-[-180px] opacity-10" />
          <button type="button" onClick={closeCheckout} aria-label="Close checkout" className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/70 hover:bg-white flex items-center justify-center"><X className="w-5 h-5" /></button>
          <span className="relative inline-flex items-center gap-2 text-[14px] font-semibold"><Lock className="w-4 h-4" aria-hidden="true" />{user ? `Checking out as ${user.name}` : "Checkout"}</span>
          <h2 id="checkout-modal-title" className="relative m-h2 mt-2 pr-10">Checkout</h2>
          <div className="relative mt-4 bg-white rounded-lg p-4 flex items-start justify-between gap-4">
            <div>
              <p className="m-0 m-serif text-[20px] leading-[1.25]">{activeCheckout.title}</p>
              {activeCheckout.tierLabel && <p className="m-0 mt-1 text-[14px] text-[#6E5B53]">{activeCheckout.tierLabel}</p>}
              {activeCheckout.slot && <p className="m-0 mt-1 text-[14px] text-[#6E5B53]">{activeCheckout.slot}{activeCheckout.platform ? `, ${activeCheckout.platform}` : ""}</p>}
            </div>
            <div className="text-right shrink-0">
              <p className="m-0 text-[18px] font-semibold">{amount}</p>
              <p className="m-0 text-[14px] text-[#6E5B53]">${activeCheckout.priceUsd.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="px-[clamp(20px,4vw,36px)] py-7 flex flex-col gap-7">
          {!channelsLoaded ? (
            <p className="m-0 rounded-lg bg-[#FBF4EE] p-4 text-[15px] text-[#6E5B53]" role="status">Loading payment details…</p>
          ) : enabledChannels.length === 0 ? (
            <p className="m-0 rounded-lg bg-[#FBF4EE] p-4 text-[15px]" role="alert">{PAYMENTS_UNAVAILABLE_MESSAGE} <a href="/contact" className="font-semibold text-[#B54E30]">Contact the studio</a></p>
          ) : (
            <form onSubmit={handleLocalSubmit} className="flex flex-col gap-7">
              <section className="flex flex-col gap-4">
                <h3 className={step}>1. Send the payment</h3>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Payment method">
                  {PAYMENT_CHANNELS.filter((c) => enabledChannels.includes(c.id)).map((c) => {
                    const on = activeChannel === c.id;
                    return (
                      <button key={c.id} type="button" onClick={() => setChannel(c.id)} aria-pressed={on}
                        className={`flex-[1_1_140px] min-h-[52px] px-4 rounded-lg border-2 text-[16px] font-semibold transition-colors ${on ? "border-[#B54E30] bg-[#FBF4EE]" : "border-[#EADCD2] bg-white hover:border-[#CDB8AC]"}`}>{c.label}</button>
                    );
                  })}
                </div>
                <div className="bg-[#FBF4EE] rounded-lg px-5 py-2">
                  {[...rows, { key: "amount", label: "Amount", value: amount, copy: String(activeCheckout.pricePkr) }].map((r) => (
                    <div key={r.key} className="flex items-center justify-between gap-4 py-3 border-b-2 border-dashed border-[#EADCD2] last:border-b-0">
                      <div className="min-w-0">
                        <p className="m-0 text-[14px] text-[#6E5B53]">{r.label}</p>
                        <p className="m-0 text-[17px] font-semibold break-all">{r.value || "Not set"}</p>
                      </div>
                      {r.copy && (
                        <button type="button" onClick={() => void handleCopy(r.key, r.copy!)} aria-label={`Copy ${r.label}`} className="flex-none w-11 h-11 rounded-full bg-white border border-[#EADCD2] flex items-center justify-center text-[#B54E30]">
                          {copiedKey === r.key ? <Check className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {receivingData.paymentInstructionsNote && <p className="m-0 text-[15px] leading-[1.55] text-[#6E5B53]">{receivingData.paymentInstructionsNote}</p>}
              </section>

              <section className="flex flex-col gap-4">
                <h3 className={step}>2. Upload your receipt</h3>
                <label htmlFor="receipt-upload" className="flex flex-col items-center justify-center gap-2 text-center rounded-lg border-2 border-dashed border-[#CDB8AC] hover:border-[#B54E30] bg-[#FBF4EE] px-5 py-7 cursor-pointer transition-colors">
                  {receiptPreviewUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={receiptPreviewUrl} alt="Your receipt" className="max-h-36 rounded object-contain" />
                      <span className="text-[15px] font-semibold text-[#4E6248]">{receiptFileName}. Click to replace</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-7 h-7 text-[#B54E30]" aria-hidden="true" />
                      <span className="text-[17px] font-semibold">Choose a screenshot of your receipt</span>
                      <span className="text-[14px] text-[#6E5B53]">JPG, PNG or PDF, up to 5 MB</span>
                    </>
                  )}
                  <input id="receipt-upload" type="file" accept={RECEIPT_ACCEPT} className="sr-only" onChange={handleFileChange} />
                </label>
                <div>
                  <label htmlFor="local-tx-id" className="block text-[15px] font-semibold mb-2">Transaction ID</label>
                  <input id="local-tx-id" type="text" required value={transactionId} onChange={(e) => { setTransactionId(e.target.value); setLocalError(""); }} placeholder="As shown on your receipt"
                    className="w-full min-h-[52px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none" />
                  <p className="m-0 mt-2 text-[14px] text-[#6E5B53]">This helps us match your payment faster.</p>
                </div>
              </section>

              {localError && <p className="m-0 rounded-md bg-[#FBE9E4] px-4 py-3 text-[15px] font-semibold text-[#8A2E17]" role="alert">{localError}</p>}
              <button type="submit" disabled={isSubmitting} className="m-btn m-btn-clay m-btn-lg w-full disabled:opacity-60">{isSubmitting ? "Submitting..." : "Submit for verification"}</button>
            </form>
          )}
          <div className="flex flex-col gap-2 text-[15px] text-[#6E5B53]">
            <p className="m-0 flex items-start gap-2"><ShieldCheck className="w-5 h-5 text-[#4E6248] shrink-0" aria-hidden="true" />Your item unlocks as soon as Mimsy approves the receipt.</p>
            <p className="m-0 flex items-start gap-2"><Landmark className="w-5 h-5 text-[#4E6248] shrink-0" aria-hidden="true" />It saves itself to your student portal.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
