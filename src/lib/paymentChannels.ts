import type { PublicReceivingAccountsData } from "@/data/adminSettings";

export type ManualPaymentChannel = "Local Bank" | "JazzCash" | "EasyPaisa";

const CHANNEL_ORDER: ManualPaymentChannel[] = ["Local Bank", "JazzCash", "EasyPaisa"];

/**
 * Payment channels a buyer may use: switched on by the studio AND carrying
 * real account details. Never offer a channel with nothing to pay into.
 */
export function getEnabledPaymentChannels(
  data: PublicReceivingAccountsData | null | undefined
): ManualPaymentChannel[] {
  const accounts = data?.receivingAccounts;
  if (!accounts) return [];
  return CHANNEL_ORDER.filter((id) => {
    if (id === "Local Bank") {
      const bank = accounts.bankTransfer;
      return Boolean(
        bank?.enabled && (bank.accountNumber?.trim() || bank.iban?.trim())
      );
    }
    if (id === "JazzCash") {
      return Boolean(accounts.jazzCash?.enabled && accounts.jazzCash.mobileNumber?.trim());
    }
    return Boolean(accounts.easyPaisa?.enabled && accounts.easyPaisa.mobileNumber?.trim());
  });
}

/** The selected channel if still offered, otherwise the first one offered. */
export function resolveActiveChannel(
  selected: ManualPaymentChannel,
  enabled: ManualPaymentChannel[]
): ManualPaymentChannel | null {
  if (enabled.includes(selected)) return selected;
  return enabled[0] ?? null;
}

export const RECEIPT_ACCEPT = "image/png,image/jpeg,image/webp";
export const MAX_RECEIPT_BYTES = 6 * 1024 * 1024;

/** Mirrors the API's upload rules so buyers get a clear message up front. */
export function validateReceiptFile(file: File): string | null {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    return "Please upload a PNG, JPEG, or WebP screenshot. (iPhone HEIC photos: take a screenshot instead.)";
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return "Please choose a receipt screenshot smaller than 6 MB.";
  }
  return null;
}

export const PAYMENTS_UNAVAILABLE_MESSAGE =
  "Online payment details aren't available right now. Please use the Contact page and the studio will send you payment instructions.";
