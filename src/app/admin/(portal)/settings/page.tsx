"use client";
/* eslint-disable @next/next/no-img-element */

import { PortalTitle } from "@/components/PortalTitle";
import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Landmark,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import { AdminTotpCard } from "@/components/AdminTotpCard";
import { extractYoutubeIdClient } from "@/data/adminCatalog";
import {
  type AdminStudioSettings,
  EMPTY_ADMIN_STUDIO_SETTINGS,
  type LmsTutorialVideoConfig,
  type ReceivingAccountsConfig,
} from "@/data/adminSettings";
import {
  fetchAdminStudioSettingsApi,
  updateAdminGeneralSettingsApi,
  updateAdminSecuritySettingsApi,
  uploadAdminVideoApi,
} from "@/lib/api";

const TIMEZONE_LOCATIONS = [
  "China (Asia/Shanghai GMT+8)",
  "Pakistan (Asia/Karachi PKT GMT+5)",
  "United Kingdom (Europe/London GMT+0)",
  "US East Coast (America/New_York EST GMT-5)",
];

export default function AdminStudioSettingsPage() {
  const [settings, setSettings] = useState<AdminStudioSettings>(
    EMPTY_ADMIN_STUDIO_SETTINGS
  );
  const [showAccessKey, setShowAccessKey] = useState(false);

  // Security password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  const [isSavingPayments, setIsSavingPayments] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingSecurity, setIsSavingSecurity] = useState(false);
  const [isUploadingTutorialVideo, setIsUploadingTutorialVideo] = useState(false);
  const [isSavingTutorialVideo, setIsSavingTutorialVideo] = useState(false);
  const [tutorialVideo, setTutorialVideo] = useState<LmsTutorialVideoConfig>({
    title: "How to Use MIMSY Crochet Portal",
    youtubeId: "",
    youtubeUrl: "",
    description:
      "Watch this studio walkthrough to learn how to browse patterns, track stitch rows, unlock courses, and book live 1-on-1 coaching calls.",
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminStudioSettingsApi().then((res) => {
      if (!active) return;
      if (res.source === "api") {
        setSettings(res.settings);
        if (res.settings.lmsTutorialVideo) {
          setTutorialVideo(res.settings.lmsTutorialVideo);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPayments(true);
    const res = await updateAdminGeneralSettingsApi({
      usdToPkrRate: settings.usdToPkrRate,
      receivingAccounts: settings.receivingAccounts,
      paymentInstructionsNote: settings.paymentInstructionsNote,
    });
    setIsSavingPayments(false);

    if (!res.ok) {
      showToast(res.message || "Could not save payment settings.");
      return;
    }
    showToast(
      "Saved payment receiving accounts & synced student checkout modals!"
    );
  };

  const handleSaveStudioProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    const res = await updateAdminGeneralSettingsApi({
      instructorName: settings.instructorName,
      contactEmail: settings.contactEmail,
      studioLocation: settings.studioLocation,
    });
    setIsSavingProfile(false);

    if (!res.ok) {
      showToast(res.message || "Could not update studio profile.");
      return;
    }
    showToast("Updated instructor studio profile & timezone!");
  };

  const handleGenerateNewKey = () => {
    // Cryptographically random key (Math.random is predictable).
    const randomSix = String(
      100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)
    );
    setSettings((prev) => ({ ...prev, adminAccessKey: randomSix }));
    setShowAccessKey(true);
    showToast(
      `Generated new 6-digit key (${randomSix}) — click Update Security Credentials to save.`
    );
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    const keyVal = (settings.adminAccessKey || "").trim();
    if (keyVal && !/^\d{6}$/.test(keyVal)) {
      showToast("Admin 6-digit key must contain exactly 6 digits.");
      return;
    }

    if (newPassword && newPassword.length < 10) {
      showToast("New admin password must be at least 10 characters.");
      return;
    }
    if (newPassword && !currentPassword) {
      showToast("Enter your current password to set a new one.");
      return;
    }

    setIsSavingSecurity(true);
    const res = await updateAdminSecuritySettingsApi({
      newAccessKey: keyVal || undefined,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    });
    setIsSavingSecurity(false);

    if (!res.ok) {
      showToast(res.message || "Could not update security credentials.");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    showToast(res.message || "Updated admin security credentials!");
  };

  const handleTutorialVideoUrlChange = (url: string) => {
    const extracted = extractYoutubeIdClient(url);
    setTutorialVideo((prev) => ({
      ...prev,
      youtubeUrl: url,
      youtubeId: extracted,
    }));
  };

  const handleUploadTutorialMp4 = async (file: File) => {
    const isVideo =
      file.type.startsWith("video/") ||
      /\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name);
    if (!isVideo) {
      showToast("Please select a valid video file (.mp4, .mov, .webm).");
      return;
    }

    setIsUploadingTutorialVideo(true);
    const res = await uploadAdminVideoApi({
      file,
      title: tutorialVideo.title.trim() || "How to Use MIMSY Crochet Portal",
    });
    setIsUploadingTutorialVideo(false);

    if (!res.ok || !res.youtubeId) {
      showToast(res.error || "Could not upload LMS tutorial video.");
      return;
    }

    setTutorialVideo((prev) => ({
      ...prev,
      youtubeId: res.youtubeId || "",
      youtubeUrl: res.youtubeUrl || `https://www.youtube.com/watch?v=${res.youtubeId}`,
    }));
    showToast("Uploaded LMS tutorial video to YouTube as Unlisted — click Save LMS Tutorial Video!");
  };

  const handleSaveTutorialVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingTutorialVideo(true);
    const parsedId = extractYoutubeIdClient(
      tutorialVideo.youtubeUrl || tutorialVideo.youtubeId
    );
    const payload: LmsTutorialVideoConfig = {
      ...tutorialVideo,
      youtubeId: parsedId,
    };
    const res = await updateAdminGeneralSettingsApi({
      lmsTutorialVideo: payload,
    });
    setIsSavingTutorialVideo(false);

    if (!res.ok) {
      showToast(res.message || "Could not save LMS tutorial video.");
      return;
    }
    if (res.settings?.lmsTutorialVideo) {
      setTutorialVideo(res.settings.lmsTutorialVideo);
    }
    showToast("Saved LMS Platform Tutorial Video for Student Dashboard & Tutorials!");
  };

  const previewPKR = Math.round(10 * (Number(settings.usdToPkrRate) || 278));

  const field = "w-full min-h-[48px] rounded-[20px] border border-[#D9B5A5] bg-white px-4 text-base focus:border-[#B5132F] focus-visible:outline-none";
  const label = "block text-[14px] font-semibold mb-[7px]";
  const card = "bg-white border border-[#F2DACD] rounded-[30px] p-[clamp(20px,2.4vw,28px)] flex flex-col gap-5";
  const acc = settings.receivingAccounts;
  const setAcc = <K extends keyof ReceivingAccountsConfig>(key: K, patch: Partial<ReceivingAccountsConfig[K]>) =>
    setSettings((prev) => ({ ...prev, receivingAccounts: { ...prev.receivingAccounts, [key]: { ...prev.receivingAccounts[key], ...patch } } }));
  const Shown = ({ on, onToggle, name }: { on: boolean; onToggle: () => void; name: string }) => (
    <button type="button" role="switch" aria-checked={on} aria-label={`Show ${name} at checkout`} onClick={onToggle} className="flex items-center gap-2 text-[14px] font-semibold">
      <span className={`relative w-[44px] h-[26px] rounded-full transition-colors ${on ? "bg-[#1D5B3F]" : "bg-[#D9B5A5]"}`}><span className={`absolute top-[3px] w-5 h-5 rounded-full bg-white transition-[left] ${on ? "left-[21px]" : "left-[3px]"}`} /></span>
      <span className={on ? "text-[#1D5B3F]" : "text-[#6B474F]"}>{on ? "Shown at checkout" : "Hidden"}</span>
    </button>
  );
  const pw = (id: string, lbl: string, val: string, set: (v: string) => void, show: boolean, toggle: (v: boolean) => void, ph: string) => (
    <div>
      <label htmlFor={id} className={label}>{lbl}</label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} value={val} onChange={(e) => set(e.target.value)} placeholder={ph} className={`${field} pr-12`} autoComplete={id === "adm-cur" ? "current-password" : "new-password"} />
        <button type="button" onClick={() => toggle(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#6B474F]">{show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
      </div>
    </div>
  );

  return (
    <div>
      <PortalTitle title={"Settings"} />
      <div className="m-panel flex flex-col gap-8">

      <div className="flex flex-wrap gap-6 items-start">
        <form onSubmit={handleSavePayments} className={`${card} flex-[1.4_1_520px] min-w-0`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="m-h3">Payment accounts</h2>
              <p className="m-0 mt-1 text-[15px] text-[#6B474F]">Change them here and the checkout page updates by itself.</p>
            </div>
            <button type="submit" disabled={isSavingPayments} className="m-btn m-btn-clay disabled:opacity-60">{isSavingPayments ? "Saving..." : "Save changes"}</button>
          </div>

          <div className="rounded-[26px] bg-[#FDEDE2] p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="m-0 flex items-center gap-2 text-[17px] font-semibold"><Landmark className="w-5 h-5 text-[#B5132F]" aria-hidden="true" />Bank</h3><Shown name="bank" on={acc.bankTransfer.enabled} onToggle={() => setAcc("bankTransfer", { enabled: !acc.bankTransfer.enabled })} /></div>
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
              <div><label htmlFor="b-name" className={label}>Bank name</label><input id="b-name" value={acc.bankTransfer.bankName} onChange={(e) => setAcc("bankTransfer", { bankName: e.target.value })} className={field} /></div>
              <div><label htmlFor="b-title" className={label}>Account name</label><input id="b-title" value={acc.bankTransfer.accountTitle} onChange={(e) => setAcc("bankTransfer", { accountTitle: e.target.value })} className={field} /></div>
              <div><label htmlFor="b-num" className={label}>Account number</label><input id="b-num" value={acc.bankTransfer.accountNumber} onChange={(e) => setAcc("bankTransfer", { accountNumber: e.target.value })} className={field} /></div>
              <div><label htmlFor="b-iban" className={label}>IBAN</label><input id="b-iban" value={acc.bankTransfer.iban} onChange={(e) => setAcc("bankTransfer", { iban: e.target.value })} className={field} /></div>
            </div>
          </div>

          {([["jazzCash", "JazzCash"], ["easyPaisa", "EasyPaisa"]] as const).map(([key, name]) => (
            <div key={key} className="rounded-[26px] bg-[#FDEDE2] p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="m-0 flex items-center gap-2 text-[17px] font-semibold"><Smartphone className="w-5 h-5 text-[#B5132F]" aria-hidden="true" />{name}</h3><Shown name={name} on={acc[key].enabled} onToggle={() => setAcc(key, { enabled: !acc[key].enabled })} /></div>
              <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
                <div><label htmlFor={`${key}-t`} className={label}>Account name</label><input id={`${key}-t`} value={acc[key].accountTitle} onChange={(e) => setAcc(key, { accountTitle: e.target.value })} className={field} /></div>
                <div><label htmlFor={`${key}-m`} className={label}>Mobile number</label><input id={`${key}-m`} value={acc[key].mobileNumber} onChange={(e) => setAcc(key, { mobileNumber: e.target.value })} className={field} /></div>
              </div>
            </div>
          ))}

          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
            <div>
              <label htmlFor="rate" className={label}>Rupees per US dollar</label>
              <input id="rate" type="number" min={1} value={settings.usdToPkrRate} onChange={(e) => setSettings((p) => ({ ...p, usdToPkrRate: Number(e.target.value) }))} className={field} />
              <p className="m-0 mt-2 text-[14px] text-[#6B474F]">So $10 shows as Rs {previewPKR.toLocaleString()}.</p>
            </div>
          </div>
          <div>
            <label htmlFor="pay-note" className={label}>Transfer instructions for students</label>
            <textarea id="pay-note" rows={3} value={settings.paymentInstructionsNote} onChange={(e) => setSettings((p) => ({ ...p, paymentInstructionsNote: e.target.value }))} placeholder="For example, send the exact amount and keep the Transaction ID" className={`${field} py-3`} />
          </div>
        </form>

        <div className="flex-[1_1_380px] min-w-0 flex flex-col gap-6">
          <form onSubmit={handleSaveStudioProfile} className={card}>
            <div><h2 className="m-h3">Instructor</h2><p className="m-0 mt-1 text-[15px] text-[#6B474F]">Shown to students on live sessions.</p></div>
            <div><label htmlFor="i-name" className={label}>Name</label><input id="i-name" value={settings.instructorName} onChange={(e) => setSettings((p) => ({ ...p, instructorName: e.target.value }))} className={field} /></div>
            <div><label htmlFor="i-email" className={label}>Email</label><input id="i-email" type="email" value={settings.contactEmail} onChange={(e) => setSettings((p) => ({ ...p, contactEmail: e.target.value }))} className={field} /></div>
            <div>
              <label htmlFor="i-tz" className={label}>Timezone</label>
              <select id="i-tz" value={settings.studioLocation} onChange={(e) => setSettings((p) => ({ ...p, studioLocation: e.target.value }))} className={field}>
                {(TIMEZONE_LOCATIONS.includes(settings.studioLocation) || !settings.studioLocation ? TIMEZONE_LOCATIONS : [settings.studioLocation, ...TIMEZONE_LOCATIONS]).map((tz) => (<option key={tz} value={tz}>{tz}</option>))}
              </select>
            </div>
            <div><button type="submit" disabled={isSavingProfile} className="m-btn m-btn-outline disabled:opacity-60">{isSavingProfile ? "Saving..." : "Save instructor"}</button></div>
          </form>

          <form onSubmit={handleSaveSecurity} className={card}>
            <div><h2 className="m-h3">Login security</h2><p className="m-0 mt-1 text-[15px] text-[#6B474F]">A new key signs you out everywhere.</p></div>
            {!settings.adminTotpEnabled && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="m-serif text-[24px] tracking-[0.2em] min-w-[140px]">{settings.adminAccessKey ? (showAccessKey ? settings.adminAccessKey : "••••••") : "Not set"}</span>
                {settings.adminAccessKey && <button type="button" onClick={() => setShowAccessKey(!showAccessKey)} aria-label={showAccessKey ? "Hide key" : "Show key"} className="w-11 h-11 rounded-[20px] border border-[#F2DACD] flex items-center justify-center">{showAccessKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>}
                <button type="button" onClick={handleGenerateNewKey} className="m-btn m-btn-outline"><RefreshCw className="w-4 h-4" aria-hidden="true" />Create a new 2FA key</button>
              </div>
            )}
            {pw("adm-cur", "Current password", currentPassword, setCurrentPassword, showCurrentPwd, setShowCurrentPwd, "Enter current password")}
            {pw("adm-new", "New password", newPassword, setNewPassword, showNewPwd, setShowNewPwd, "At least 10 characters")}
            <div><button type="submit" disabled={isSavingSecurity} className="m-btn m-btn-outline disabled:opacity-60"><ShieldCheck className="w-4 h-4" aria-hidden="true" />{isSavingSecurity ? "Saving..." : "Save login security"}</button></div>
          </form>

          <AdminTotpCard
            enabled={Boolean(settings.adminTotpEnabled)}
            showToast={showToast}
            onChange={(enabled, adminAccessKey) =>
              setSettings((prev) => ({
                ...prev,
                adminTotpEnabled: enabled,
                adminAccessKey: enabled ? "" : adminAccessKey ?? prev.adminAccessKey,
              }))
            }
          />
        </div>
      </div>

      <form onSubmit={handleSaveTutorialVideo} className={card}>
        <div><h2 className="m-h3">Walkthrough video</h2><p className="m-0 mt-1 text-[15px] text-[#6B474F]">Plays on the student dashboard and the Tutorials page.</p></div>
        <div className="flex flex-wrap gap-6 items-start">
          <div className="flex-[1_1_320px] min-w-0 aspect-video rounded-[26px] overflow-hidden bg-[#240A12] relative">
            {tutorialVideo.youtubeId ? (
              <iframe src={`https://www.youtube-nocookie.com/embed/${tutorialVideo.youtubeId}`} title={tutorialVideo.title || "Walkthrough video"} className="absolute inset-0 w-full h-full" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
            ) : (
              <>
                <img src="/design/studio.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                <span className="absolute inset-0 flex items-center justify-center text-white text-[15px] font-semibold"><Video className="w-5 h-5 mr-2" aria-hidden="true" />No video yet</span>
              </>
            )}
          </div>
          <div className="flex-[1.2_1_360px] min-w-0 flex flex-col gap-4">
            <div><label htmlFor="v-title" className={label}>Title</label><input id="v-title" value={tutorialVideo.title} onChange={(e) => setTutorialVideo((p) => ({ ...p, title: e.target.value }))} className={field} /></div>
            <div><label htmlFor="v-url" className={label}>Video link</label><input id="v-url" value={tutorialVideo.youtubeUrl} onChange={(e) => handleTutorialVideoUrlChange(e.target.value)} placeholder="Paste a YouTube link" className={field} /></div>
            <div><label htmlFor="v-desc" className={label}>Description</label><textarea id="v-desc" rows={3} value={tutorialVideo.description} onChange={(e) => setTutorialVideo((p) => ({ ...p, description: e.target.value }))} className={`${field} py-3`} /></div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={isSavingTutorialVideo} className="m-btn m-btn-clay disabled:opacity-60">{isSavingTutorialVideo ? "Saving..." : "Save video"}</button>
              <label className={`m-btn m-btn-outline cursor-pointer ${isUploadingTutorialVideo ? "opacity-60 pointer-events-none" : ""}`}>
                <UploadCloud className="w-4 h-4" aria-hidden="true" />{isUploadingTutorialVideo ? "Uploading..." : "Upload a video instead"}
                <input type="file" accept="video/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUploadTutorialMp4(f); e.target.value = ""; }} />
              </label>
            </div>
          </div>
        </div>
      </form>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#D5EEDC] rounded-[30px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#1D5B3F] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#240A12]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#6B474F] hover:text-[#240A12]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
