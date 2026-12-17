"use client";

import { PaymentSheet } from "@/components/PaymentSheet";
import React, { useEffect, useMemo, useState } from "react";
import type { StudentPatternItem } from "@/data/studentPatterns";
import type { PublicReceivingAccountsData } from "@/data/adminSettings";
import {
  fetchPublicReceivingAccountsApi,
  getCachedReceivingAccounts,
} from "@/lib/api";
import {
  getEnabledPaymentChannels,
  PAYMENTS_UNAVAILABLE_MESSAGE,
  resolveActiveChannel,
  validateReceiptFile,
} from "@/lib/paymentChannels";
import { useDialogA11y } from "@/lib/useDialogA11y";

interface PatternReceiptModalProps {
  pattern: StudentPatternItem;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    tier: "beginner" | "advanced";
    paymentMethod: "Local Bank" | "JazzCash" | "EasyPaisa";
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => Promise<void> | void;
}

export default function PatternReceiptModal({
  pattern,
  isSubmitting = false,
  onClose,
  onSubmit,
}: PatternReceiptModalProps) {
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);

  useEffect(() => {
    let active = true;
    fetchPublicReceivingAccountsApi().then((res) => {
      if (!active) return;
      setReceivingData(res.data);
      setChannelsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const paymentChannels = useMemo(
    () =>
      [
      {
        id: "Local Bank" as const,
        shortLabel: "Local Bank Transfer",
        label: `${receivingData.receivingAccounts.bankTransfer.bankName} Transfer`,
        accountTitle:
          receivingData.receivingAccounts.bankTransfer.accountTitle,
        accountDetail: receivingData.receivingAccounts.bankTransfer.iban,
        helper: `Account #: ${receivingData.receivingAccounts.bankTransfer.accountNumber}`,
      },
      {
        id: "JazzCash" as const,
        shortLabel: "JazzCash",
        label: "JazzCash Mobile Wallet",
        accountTitle: receivingData.receivingAccounts.jazzCash.accountTitle,
        accountDetail: receivingData.receivingAccounts.jazzCash.mobileNumber,
        helper: "Send via JazzCash App to Mobile Account",
      },
      {
        id: "EasyPaisa" as const,
        shortLabel: "EasyPaisa",
        label: "EasyPaisa Mobile Wallet",
        accountTitle: receivingData.receivingAccounts.easyPaisa.accountTitle,
        accountDetail: receivingData.receivingAccounts.easyPaisa.mobileNumber,
        helper: "Send via EasyPaisa App to Mobile Account",
      },
    ],
    [receivingData]
  );
  const enabledChannelIds = getEnabledPaymentChannels(receivingData);
  const visiblePaymentChannels = paymentChannels.filter((c) =>
    enabledChannelIds.includes(c.id)
  );
  const [selectedTier, setSelectedTier] = useState<"beginner" | "advanced">(
    "beginner"
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "Local Bank" | "JazzCash" | "EasyPaisa"
  >("Local Bank");
  const activeMethod = resolveActiveChannel(paymentMethod, enabledChannelIds);
  const [transactionId, setTransactionId] = useState("");
  const [receiptPreview, setReceiptPreview] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const activeTier =
    selectedTier === "advanced" ? pattern.advancedTier : pattern.beginnerTier;

  const handleCopy = (label: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setErrorMsg(fileError);
      return;
    }
    setErrorMsg("");
    setReceiptFile(file);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setReceiptPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMethod) {
      setErrorMsg(PAYMENTS_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!transactionId.trim()) {
      setErrorMsg("Please enter your transaction or reference ID.");
      return;
    }
    if (!receiptPreview) {
      setErrorMsg("Please upload your payment receipt screenshot.");
      return;
    }
    setErrorMsg("");
    await onSubmit({
      tier: selectedTier,
      paymentMethod: activeMethod,
      transactionId: transactionId.trim(),
      receiptImageUrl: receiptPreview,
      receiptFile,
    });
  };

  const tierPicker = (
    <div className="grid grid-cols-2 gap-2">
      {(["beginner", "advanced"] as const).map((t) => {
        const info = t === "advanced" ? pattern.advancedTier : pattern.beginnerTier;
        const on = selectedTier === t;
        return (
          <button key={t} type="button" aria-pressed={on} onClick={() => setSelectedTier(t)} className={`rounded-[20px] px-4 py-3 text-left border ${on ? "border-[#B5132F] bg-[#FDEDE2]" : "border-[#F2DACD] bg-white"}`}>
            <span className="block text-[15px] font-semibold">{t === "advanced" ? "Advanced" : "Beginner"}</span>
            <span className="block text-[14px] text-[#6B474F]">Rs {info.pricePKR.toLocaleString()}, {info.totalRows} rows</span>
          </button>
        );
      })}
    </div>
  );
  return (
    <PaymentSheet
      dialogRef={dialogRef}
      titleId="pattern-receipt-title"
      eyebrow="Unlock a pattern"
      title={pattern.title}
      amountPKR={activeTier.pricePKR}
      amountUSD={activeTier.priceUSD}
      before={tierPicker}
      channels={visiblePaymentChannels.map((c) => ({ id: c.id, label: c.shortLabel, accountTitle: c.accountTitle, accountDetail: c.accountDetail, helper: c.helper }))}
      channelsLoaded={channelsLoaded}
      activeMethod={activeMethod}
      onPickMethod={setPaymentMethod}
      instructions={receivingData.paymentInstructionsNote}
      copiedKey={copiedField}
      onCopy={handleCopy}
      transactionId={transactionId}
      onTransactionId={setTransactionId}
      receiptPreview={receiptPreview}
      fileName={fileName}
      onFile={handleFileChange}
      error={errorMsg}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  );
}
