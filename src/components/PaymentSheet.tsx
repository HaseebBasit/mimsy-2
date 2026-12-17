"use client";
/* eslint-disable @next/next/no-img-element */

import React from "react";
import { Check, Copy, Lock, Upload, X } from "lucide-react";
import { ModalPortal } from "@/components/ModalPortal";
import { PAYMENTS_UNAVAILABLE_MESSAGE, RECEIPT_ACCEPT } from "@/lib/paymentChannels";

export interface PaymentSheetChannel {
  id: "Local Bank" | "JazzCash" | "EasyPaisa";
  label: string;
  accountTitle: string;
  /** Main number to copy: IBAN or mobile number. */
  accountDetail: string;
  helper?: string;
}

interface PaymentSheetProps {
  dialogRef: React.Ref<HTMLDivElement>;
  titleId: string;
  eyebrow: string;
  title: string;
  amountPKR: number;
  amountUSD: number;
  coverSrc?: string;
  /** Extra controls above the payment steps, such as a tier picker. */
  before?: React.ReactNode;
  channels: PaymentSheetChannel[];
  channelsLoaded: boolean;
  activeMethod: PaymentSheetChannel["id"] | null;
  onPickMethod: (id: PaymentSheetChannel["id"]) => void;
  instructions?: string;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => void;
  transactionId: string;
  onTransactionId: (v: string) => void;
  receiptPreview: string;
  fileName: string;
  onFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error: string;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

/** The checkout look from the design, shared by every manual-payment popup. */
export function PaymentSheet(p: PaymentSheetProps) {
  const field = "w-full min-h-[48px] rounded-[20px] border border-[#D9B5A5] bg-white px-4 text-base focus:border-[#B5132F] focus-visible:outline-none";
  const label = "block text-[14px] font-semibold mb-[7px]";
  const active = p.channels.find((c) => c.id === p.activeMethod) ?? null;

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#240A12]/60 p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby={p.titleId} onClick={p.onClose}>
        <div ref={p.dialogRef} tabIndex={-1} onClick={(e) => e.stopPropagation()} className="m-reveal relative w-full max-w-[640px] max-h-[92vh] overflow-y-auto bg-white rounded-[30px] outline-none shadow-[0_30px_80px_rgba(36,10,18,.35)]">
          <div className="relative overflow-hidden bg-[#F8CDB5] px-[clamp(20px,4vw,36px)] pt-7 pb-6">
            <button type="button" onClick={p.onClose} aria-label="Close" className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/70 hover:bg-white flex items-center justify-center"><X className="w-5 h-5" /></button>
            <span className="relative inline-flex items-center gap-2 text-[14px] font-semibold"><Lock className="w-4 h-4" aria-hidden="true" />{p.eyebrow}</span>
            <div className="relative mt-3 flex items-center gap-4 pr-10">
              {p.coverSrc && <img src={p.coverSrc} alt="" className="w-16 h-16 rounded-[20px] object-cover flex-none" />}
              <div className="min-w-0">
                <h2 id={p.titleId} className="m-h3 leading-[1.2]">{p.title}</h2>
                <p className="m-0 mt-1 text-[17px] font-semibold">Rs {p.amountPKR.toLocaleString()} <span className="font-normal text-[15px]">/ ${p.amountUSD}</span></p>
              </div>
            </div>
          </div>

          <form onSubmit={p.onSubmit} className="px-[clamp(20px,4vw,36px)] py-6 flex flex-col gap-5">
            {p.before}
            <div>
              <p className="m-0 text-[15px] font-semibold">1. Choose how you pay</p>
              {!p.channelsLoaded && <p role="status" className="m-0 mt-2 text-[15px] text-[#6B474F]">Loading payment details...</p>}
              {p.channelsLoaded && p.channels.length === 0 && (
                <p role="alert" className="m-0 mt-2 rounded-[20px] bg-[#FDEDE2] px-4 py-3 text-[15px]">{PAYMENTS_UNAVAILABLE_MESSAGE} <a href="/contact" className="font-semibold text-[#B5132F] underline">Contact the studio</a></p>
              )}
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {p.channels.map((c) => (
                  <button key={c.id} type="button" aria-pressed={p.activeMethod === c.id} onClick={() => p.onPickMethod(c.id)} className={`min-h-[52px] rounded-[20px] px-3 text-[15px] font-semibold border ${p.activeMethod === c.id ? "border-[#B5132F] bg-[#FDEDE2]" : "border-[#F2DACD] bg-white"}`}>{c.label}</button>
                ))}
              </div>
            </div>

            {active && (
              <div className="rounded-[26px] bg-[#FDEDE2] p-5 flex flex-col gap-2 ">
                <p className="m-0 text-[15px] font-semibold">2. Send Rs {p.amountPKR.toLocaleString()} to</p>
                <p className="m-0 text-[16px]">{active.accountTitle}</p>
                <div className="flex items-center justify-between gap-3">
                  <span className="m-serif text-[21px] break-all">{active.accountDetail}</span>
                  <button type="button" onClick={() => p.onCopy(active.id, active.accountDetail)} aria-label="Copy account number" className="w-11 h-11 flex-none rounded-full bg-white border border-[#F2DACD] flex items-center justify-center text-[#B5132F]">{p.copiedKey === active.id ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}</button>
                </div>
                {active.helper && <p className="m-0 text-[14px] text-[#6B474F]">{active.helper}</p>}
                {p.instructions && <p className="m-0 text-[14px] text-[#6B474F]">{p.instructions}</p>}
              </div>
            )}

            <div>
              <label htmlFor={`${p.titleId}-txn`} className={label}>3. Transaction ID</label>
              <input id={`${p.titleId}-txn`} value={p.transactionId} onChange={(e) => p.onTransactionId(e.target.value)} placeholder="From your bank or wallet app" className={field} />
            </div>
            <div>
              <span className={label}>4. Receipt screenshot</span>
              <label className="flex items-center gap-3 min-h-[64px] rounded-[20px] bg-[#FDEDE2] px-4 py-3 cursor-pointer border-2 border-dashed border-[#D9B5A5] hover:border-[#B5132F]">
                {p.receiptPreview ? <img src={p.receiptPreview} alt="" className="w-12 h-12 rounded-[20px] object-cover" /> : <Upload className="w-6 h-6 text-[#B5132F]" aria-hidden="true" />}
                <span className="text-[15px]">{p.fileName || "Choose a screenshot"}</span>
                <input type="file" accept={RECEIPT_ACCEPT} className="sr-only" onChange={p.onFile} />
              </label>
            </div>

            {p.error && <p role="alert" className="m-0 rounded-[20px] bg-[#FBDADD] px-4 py-3 text-[15px] font-semibold text-[#7C0C1F]">{p.error}</p>}
            <button type="submit" disabled={p.isSubmitting || !p.activeMethod} className="m-btn m-btn-clay m-btn-lg w-full disabled:opacity-60">{p.isSubmitting ? "Sending..." : "Send for approval"}</button>
            <p className="m-0 text-center text-[14px] text-[#6B474F]">Mimsy checks your receipt, usually within a few hours. It unlocks as soon as it is approved.</p>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
