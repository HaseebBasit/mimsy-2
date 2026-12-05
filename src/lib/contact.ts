/**
 * Public support address. Set NEXT_PUBLIC_SUPPORT_EMAIL on Vercel to a mailbox
 * the studio actually reads. When unset, links fall back to the /contact form
 * (which is stored by the API) instead of a mail address that cannot receive.
 */
export const SUPPORT_EMAIL = (process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "").trim();

export const SUPPORT_HREF = SUPPORT_EMAIL ? `mailto:${SUPPORT_EMAIL}` : "/contact";

export const SUPPORT_LABEL = SUPPORT_EMAIL || "our contact form";
