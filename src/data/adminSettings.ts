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

export interface ReceivingStripeConfig {
  enabled: boolean;
  publishableKeyPreview: string;
}

export interface ReceivingAccountsConfig {
  bankTransfer: ReceivingBankTransferConfig;
  jazzCash: ReceivingWalletConfig;
  easyPaisa: ReceivingWalletConfig;
  stripe: ReceivingStripeConfig;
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
}

export interface PublicReceivingAccountsData {
  receivingAccounts: ReceivingAccountsConfig;
  usdToPkrRate: number;
  paymentInstructionsNote: string;
  lmsTutorialVideo?: LmsTutorialVideoConfig | null;
}

export const FALLBACK_RECEIVING_ACCOUNTS: PublicReceivingAccountsData = {
  receivingAccounts: {
    bankTransfer: {
      enabled: true,
      bankName: "Meezan Bank",
      accountTitle: "Mimsy Crafts",
      accountNumber: "0104-0105928374",
      iban: "PK36MEZN0001040105928374",
    },
    jazzCash: {
      enabled: true,
      accountTitle: "Mimsy Crafts",
      mobileNumber: "0300-8492014",
    },
    easyPaisa: {
      enabled: true,
      accountTitle: "Mimsy Crafts",
      mobileNumber: "0345-8492014",
    },
    stripe: {
      enabled: true,
      publishableKeyPreview: "pk_live_mimsy_••••••••94a2",
    },
  },
  usdToPkrRate: 278,
  paymentInstructionsNote:
    "Please transfer the exact PKR amount and upload a clear screenshot showing the Transaction ID (TID) and timestamp.",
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
    stripe: {
      enabled: false,
      publishableKeyPreview: "",
    },
  },
  paymentInstructionsNote: "",
  adminAccessKey: "",
};

export const FALLBACK_ADMIN_STUDIO_SETTINGS: AdminStudioSettings = {
  instructorName: "Mimsy",
  contactEmail: "admin@mimsy.crafts.com",
  studioLocation: "China (Asia/Shanghai GMT+8)",
  usdToPkrRate: FALLBACK_RECEIVING_ACCOUNTS.usdToPkrRate,
  receivingAccounts: FALLBACK_RECEIVING_ACCOUNTS.receivingAccounts,
  paymentInstructionsNote: FALLBACK_RECEIVING_ACCOUNTS.paymentInstructionsNote,
  adminAccessKey: "",
};
