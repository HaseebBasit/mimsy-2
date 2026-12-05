export interface ReceivingBankTransferConfig {
  enabled: boolean;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
}

export interface ReceivingWalletConfig {
  enabled: boolean;
  accountTitle: string;
  mobileNumber: string;
}

export interface ReceivingAccountsConfig {
  bankTransfer: ReceivingBankTransferConfig;
  jazzCash: ReceivingWalletConfig;
  easyPaisa: ReceivingWalletConfig;
}

export interface LmsTutorialVideoConfig {
  title: string;
  youtubeId: string;
  youtubeUrl: string;
  description: string;
}

export interface AdminStudioSettings {
  instructorName: string;
  contactEmail: string;
  studioLocation: string;
  usdToPkrRate: number;
  receivingAccounts: ReceivingAccountsConfig;
  paymentInstructionsNote: string;
  lmsTutorialVideo?: LmsTutorialVideoConfig;
  adminAccessKey?: string;
  /** Admin sign-in uses an authenticator app code instead of the access key. */
  adminTotpEnabled?: boolean;
}

export interface PublicReceivingAccountsData {
  receivingAccounts: ReceivingAccountsConfig;
  usdToPkrRate: number;
  paymentInstructionsNote: string;
  lmsTutorialVideo?: LmsTutorialVideoConfig | null;
}

/**
 * Used only when live payment details cannot be loaded: every channel is
 * disabled so buyers are never shown sample account numbers.
 */
export const FALLBACK_RECEIVING_ACCOUNTS: PublicReceivingAccountsData = {
  receivingAccounts: {
    bankTransfer: {
      enabled: false,
      bankName: "",
      accountTitle: "",
      accountNumber: "",
      iban: "",
    },
    jazzCash: {
      enabled: false,
      accountTitle: "",
      mobileNumber: "",
    },
    easyPaisa: {
      enabled: false,
      accountTitle: "",
      mobileNumber: "",
    },
  },
  usdToPkrRate: 278,
  paymentInstructionsNote: "",
};

export const EMPTY_ADMIN_STUDIO_SETTINGS: AdminStudioSettings = {
  instructorName: "Mimsy",
  contactEmail: "",
  studioLocation: "China (Asia/Shanghai GMT+8)",
  usdToPkrRate: 278,
  receivingAccounts: {
    bankTransfer: {
      enabled: false,
      bankName: "",
      accountTitle: "",
      accountNumber: "",
      iban: "",
    },
    jazzCash: {
      enabled: false,
      accountTitle: "",
      mobileNumber: "",
    },
    easyPaisa: {
      enabled: false,
      accountTitle: "",
      mobileNumber: "",
    },
  },
  paymentInstructionsNote: "",
  adminAccessKey: "",
};

