"use client";

import { useState } from "react";
import { Copy, Smartphone } from "lucide-react";
import {
  confirmAdminTotpSetupApi,
  disableAdminTotpApi,
  startAdminTotpSetupApi,
} from "@/lib/api";

interface AdminTotpCardProps {
  enabled: boolean;
  onChange: (enabled: boolean, adminAccessKey?: string) => void;
  showToast: (message: string) => void;
}

const inputClass =
  "w-full rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2 text-sm text-[#231915]";
const codeInputClass =
  "w-36 rounded-lg border border-[#DFC7BA] bg-white px-3 py-2 font-mono text-base font-bold tracking-widest text-[#231915] text-center";
const primaryButton =
  "min-h-[44px] rounded-xl bg-[#C86442] hover:bg-[#B25333] disabled:opacity-60 text-white px-4 py-2 text-sm font-semibold transition-colors";
const secondaryButton =
  "min-h-[44px] rounded-xl border border-[#DFC7BA] bg-white hover:border-[#C86442] px-4 py-2 text-sm font-semibold text-[#231915] transition-colors";

const digitsOnly = (value: string) => value.replace(/\D/g, "").slice(0, 6);

/**
 * Lets the admin replace the static 6-digit access key with codes from an
 * authenticator app (Google Authenticator, 1Password, Authy, ...).
 */
export function AdminTotpCard({ enabled, onChange, showToast }: AdminTotpCardProps) {
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const begin = async () => {
    setBusy(true);
    const res = await startAdminTotpSetupApi();
    setBusy(false);
    if (!res.ok) return showToast(res.message);
    setCode("");
    setSetup({ secret: res.secret, otpauthUrl: res.otpauthUrl });
  };

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return showToast("Enter the 6-digit code shown in your app.");
    setBusy(true);
    const res = await confirmAdminTotpSetupApi(code);
    setBusy(false);
    if (!res.ok) return showToast(res.message);
    setSetup(null);
    setCode("");
    onChange(true);
    showToast(res.message || "Authenticator app enabled.");
  };

  const disable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || code.length !== 6) {
      return showToast("Enter your current password and a code from your app.");
    }
    setBusy(true);
    const res = await disableAdminTotpApi(password, code);
    setBusy(false);
    if (!res.ok) return showToast(res.message);
    setPassword("");
    setCode("");
    onChange(false, res.adminAccessKey);
    showToast(res.message || "Authenticator app turned off.");
  };

  const copySecret = async () => {
    if (!setup) return;
    try {
      await navigator.clipboard.writeText(setup.secret);
      showToast("Setup key copied.");
    } catch {
      showToast("Copy failed. Please select the key and copy it manually.");
    }
  };

  return (
    <section
      aria-labelledby="admin-totp-heading"
      className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="admin-totp-heading" className="font-serif text-xl font-bold text-[#231915]">
          Authenticator App Sign-In
        </h2>
        <Smartphone className="w-5 h-5 text-[#4D5E46]" aria-hidden="true" />
      </div>

      <p className="text-sm text-[#5E504A]">
        {enabled
          ? "On. Admin sign-in asks for the 6-digit code from your authenticator app; the static access key no longer works."
          : "Off. Sign-in uses the static 6-digit access key. An authenticator app gives you a new code every 30 seconds, which is much harder to steal."}
      </p>

      {enabled ? (
        <form onSubmit={disable} className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5E504A]" htmlFor="totp-disable-password">
            Current password
          </label>
          <input
            id="totp-disable-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5E504A]" htmlFor="totp-disable-code">
            Code from your app
          </label>
          <input
            id="totp-disable-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(digitsOnly(e.target.value))}
            className={codeInputClass}
          />
          <div>
            <button type="submit" disabled={busy} className={secondaryButton}>
              {busy ? "Turning off..." : "Turn Off Authenticator App"}
            </button>
          </div>
        </form>
      ) : setup ? (
        <form onSubmit={confirm} className="space-y-3">
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#231915]">
            <li>
              Open your authenticator app and add an account using this setup key
              {" "}(on your phone you can also{" "}
              <a href={setup.otpauthUrl} className="font-semibold text-[#C86442] underline">
                open it directly
              </a>
              ):
            </li>
          </ol>
          <div className="flex flex-wrap items-center gap-2">
            <code className="break-all rounded-lg bg-[#F9EFEA] border border-[#EBD7CC] px-3 py-2 font-mono text-sm text-[#231915] select-all">
              {setup.secret.match(/.{1,4}/g)?.join(" ")}
            </code>
            <button type="button" onClick={copySecret} className={secondaryButton}>
              <Copy className="inline w-4 h-4 mr-1" aria-hidden="true" />
              Copy
            </button>
          </div>
          <p className="text-sm text-[#231915]">2. Enter the 6-digit code your app now shows:</p>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="Code from your authenticator app"
            value={code}
            onChange={(e) => setCode(digitsOnly(e.target.value))}
            className={codeInputClass}
          />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={primaryButton}>
              {busy ? "Checking..." : "Confirm & Turn On"}
            </button>
            <button type="button" onClick={() => setSetup(null)} className={secondaryButton}>
              Cancel
            </button>
          </div>
          <p className="text-xs text-[#5E504A]">
            Lost your phone later? Changing ADMIN_ACCESS_KEY on the server switches sign-in back to the access key.
          </p>
        </form>
      ) : (
        <button type="button" onClick={begin} disabled={busy} className={primaryButton}>
          {busy ? "Preparing..." : "Set Up Authenticator App"}
        </button>
      )}
    </section>
  );
}
