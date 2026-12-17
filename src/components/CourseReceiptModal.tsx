"use client";

import { PaymentSheet } from "@/components/PaymentSheet";
import { useEffect, useState } from "react";
import type { StudentCatalogCourse } from "@/data/studentCourses";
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
  type ManualPaymentChannel as PaymentChannel,
} from "@/lib/paymentChannels";
import { useDialogA11y } from "@/lib/useDialogA11y";

interface CourseReceiptModalProps {
  course: StudentCatalogCourse | null;
  onClose: () => void;
  onSubmitReceipt: (payload: {
    paymentMethod: PaymentChannel;
    transactionId: string;
    receiptImageUrl: string;
    receiptFile?: File | null;
  }) => Promise<void>;
}

export function CourseReceiptModal({
  course,
  onClose,
  onSubmitReceipt,
}: CourseReceiptModalProps) {
  const [channel, setChannel] = useState<PaymentChannel>("Local Bank");
  const [transactionId, setTransactionId] = useState("");
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptFileName, setReceiptFileName] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receivingData, setReceivingData] =
    useState<PublicReceivingAccountsData>(getCachedReceivingAccounts);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const dialogRef = useDialogA11y<HTMLDivElement>(Boolean(course), onClose);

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

  if (!course) return null;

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
      // Ignore clipboard errors in restricted browsers
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileError = validateReceiptFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }
    setError("");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel) {
      setError(PAYMENTS_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!transactionId.trim()) {
      setError("Please enter your Transaction ID or reference number.");
      return;
    }
    if (!receiptPreviewUrl) {
      setError("Please upload your payment receipt screenshot.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await onSubmitReceipt({
        paymentMethod: activeChannel,
        transactionId: transactionId.trim(),
        receiptImageUrl: receiptPreviewUrl,
        receiptFile,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const channels = [
    { id: "Local Bank" as const, label: "Bank transfer", accountTitle: `${bank.accountTitle}${bank.bankName ? `, ${bank.bankName}` : ""}`, accountDetail: bank.iban || bank.accountNumber, helper: bank.accountNumber ? `Account number ${bank.accountNumber}` : undefined },
    { id: "JazzCash" as const, label: "JazzCash", accountTitle: jazz.accountTitle, accountDetail: jazz.mobileNumber },
    { id: "EasyPaisa" as const, label: "EasyPaisa", accountTitle: easy.accountTitle, accountDetail: easy.mobileNumber },
  ].filter((c) => enabledChannels.includes(c.id));
  return (
    <PaymentSheet
      dialogRef={dialogRef}
      titleId="course-receipt-title"
      eyebrow="Enroll in a course"
      title={course.title}
      amountPKR={course.pricePKR}
      amountUSD={course.priceUSD}
      channels={channels}
      channelsLoaded={channelsLoaded}
      activeMethod={activeChannel}
      onPickMethod={setChannel}
      instructions={receivingData.paymentInstructionsNote}
      copiedKey={copiedKey}
      onCopy={(k, v) => void handleCopy(k, v)}
      transactionId={transactionId}
      onTransactionId={setTransactionId}
      receiptPreview={receiptPreviewUrl}
      fileName={receiptFileName}
      onFile={handleFileChange}
      error={error}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  );
}
