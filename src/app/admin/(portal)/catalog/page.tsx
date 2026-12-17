"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  FileText,
  Gift,
  ImageIcon,
  PencilLine,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import {
  type AdminCatalogItem,
  type AdminCatalogRow,
  type AdminCatalogTierConfig,
  extractYoutubeIdClient,
} from "@/data/adminCatalog";
import {
  deleteAdminCatalogItemApi,
  fetchAdminCatalogApi,
  resolveApiAssetUrl,
  saveAdminCatalogItemApi,
  toggleAdminCatalogPublishApi,
  uploadAdminImageApi,
  uploadAdminPdfApi,
  uploadAdminVideoApi,
} from "@/lib/api";
import {
  generateStarterPatternRows,
  isDirectVideoFileUrl,
  resolvePatternCoverUrl,
} from "@/lib/patternMedia";

type CatalogTab = "all" | "patterns" | "courses" | "free";

const CATEGORY_OPTIONS = [
  "Wallets & Bags",
  "Amigurumi & Toys",
  "Garments",
  "Home Decor",
  "Masterclass Course",
];

const DEFAULT_BEGINNER_TIER: AdminCatalogTierConfig = {
  priceUSD: 8,
  pricePKR: 2200,
  pdfUrl: "",
  pdfFileName: "",
  youtubeId: "",
  totalRows: 16,
};

const DEFAULT_ADVANCED_TIER: AdminCatalogTierConfig = {
  priceUSD: 15,
  pricePKR: 4200,
  pdfUrl: "",
  pdfFileName: "",
  youtubeId: "",
  totalRows: 22,
};

export default function AdminCatalogManagerPage() {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<AdminCatalogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<CatalogTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Dual-Tier Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Wallets & Bags");
  const [coverImage, setCoverImage] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryUrlDraft, setGalleryUrlDraft] = useState("");
  const [activeTierTab, setActiveTierTab] = useState<"beginner" | "advanced">(
    "beginner"
  );
  const [beginnerTier, setBeginnerTier] = useState<AdminCatalogTierConfig>(
    DEFAULT_BEGINNER_TIER
  );
  const [advancedTier, setAdvancedTier] = useState<AdminCatalogTierConfig>(
    DEFAULT_ADVANCED_TIER
  );
  const [beginnerVideoInput, setBeginnerVideoInput] = useState("");
  const [advancedVideoInput, setAdvancedVideoInput] = useState("");
  const [beginnerRows, setBeginnerRows] = useState<AdminCatalogRow[]>([]);
  const [advancedRows, setAdvancedRows] = useState<AdminCatalogRow[]>([]);
  const [enableFreeDownload, setEnableFreeDownload] = useState(false);

  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminCatalogApi()
      .then((res) => {
        if (!active) return;
        if (res.source === "api") {
          setItems(res.items);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const dualTierPatterns = items.filter(
      (i) => i.kind === "pattern" && !i.isFree
    ).length;
    const recordedCourses = items.filter((i) => i.kind === "course").length;
    const freeResources = items.filter((i) => i.isFree).length;
    const published = items.filter((i) => i.isPublished).length;
    const drafts = items.length - published;
    return {
      all: items.length,
      dualTierPatterns,
      recordedCourses,
      freeResources,
      published,
      drafts,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTab =
        activeTab === "all"
          ? true
          : activeTab === "patterns"
            ? item.kind === "pattern" && !item.isFree
            : activeTab === "courses"
              ? item.kind === "course"
              : item.isFree;

      if (!matchesTab) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q)
      );
    });
  }, [items, activeTab, searchQuery]);

  const activeTierData =
    activeTierTab === "advanced" ? advancedTier : beginnerTier;
  const activeVideoUrlValue =
    activeTierTab === "advanced" ? advancedVideoInput : beginnerVideoInput;
  const activeTierRows =
    activeTierTab === "advanced" ? advancedRows : beginnerRows;
  const extractedActiveYoutubeId = useMemo(
    () => extractYoutubeIdClient(activeVideoUrlValue),
    [activeVideoUrlValue]
  );
  const isActiveDirectMp4 = useMemo(
    () => isDirectVideoFileUrl(activeVideoUrlValue),
    [activeVideoUrlValue]
  );

  const setActiveTierRows = (
    updater: (prev: AdminCatalogRow[]) => AdminCatalogRow[]
  ) => {
    const renumber = (rows: AdminCatalogRow[]) =>
      rows.map((r, idx) => ({ ...r, rowNumber: idx + 1 }));
    if (activeTierTab === "advanced") {
      setAdvancedRows((prev) => renumber(updater(prev)));
    } else {
      setBeginnerRows((prev) => renumber(updater(prev)));
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const resetEditorForNew = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Wallets & Bags");
    setCoverImage("");
    setGalleryImages([]);
    setGalleryUrlDraft("");
    setActiveTierTab("beginner");
    setBeginnerTier(DEFAULT_BEGINNER_TIER);
    setAdvancedTier(DEFAULT_ADVANCED_TIER);
    setBeginnerVideoInput("");
    setAdvancedVideoInput("");
    setBeginnerRows([]);
    setAdvancedRows([]);
    setEnableFreeDownload(false);
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => titleInputRef.current?.focus(), 250);
  };

  const loadItemIntoEditor = (item: AdminCatalogItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(
      CATEGORY_OPTIONS.includes(item.category)
        ? item.category
        : item.kind === "course"
          ? "Masterclass Course"
          : "Wallets & Bags"
    );
    setCoverImage(item.coverImage || item.thumbnailUrl || "");
    setGalleryImages(Array.isArray(item.galleryImages) ? item.galleryImages : []);
    setGalleryUrlDraft("");
    setBeginnerTier(item.beginnerTier);
    setAdvancedTier(item.advancedTier);
    setBeginnerVideoInput(
      item.beginnerVideoUrl ||
        item.beginnerTier.youtubeUrl ||
        (item.beginnerTier.youtubeId
          ? `https://youtube.com/watch?v=${item.beginnerTier.youtubeId}`
          : "")
    );
    setAdvancedVideoInput(
      item.advancedVideoUrl ||
        item.advancedTier.youtubeUrl ||
        (item.advancedTier.youtubeId
          ? `https://youtube.com/watch?v=${item.advancedTier.youtubeId}`
          : "")
    );
    setBeginnerRows(
      item.beginnerRows && item.beginnerRows.length > 0
        ? item.beginnerRows
        : item.beginnerTier.steps || []
    );
    setAdvancedRows(
      item.advancedRows && item.advancedRows.length > 0
        ? item.advancedRows
        : item.advancedTier.steps || []
    );
    setEnableFreeDownload(item.isFree);
    setActiveTierTab("beginner");
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTierFieldChange = (
    patch: Partial<AdminCatalogTierConfig>,
    videoUrlRaw?: string
  ) => {
    if (activeTierTab === "advanced") {
      if (typeof videoUrlRaw === "string") {
        setAdvancedVideoInput(videoUrlRaw);
        const extracted = extractYoutubeIdClient(videoUrlRaw);
        setAdvancedTier((prev) => ({ ...prev, ...patch, youtubeId: extracted }));
      } else {
        setAdvancedTier((prev) => ({ ...prev, ...patch }));
      }
    } else {
      if (typeof videoUrlRaw === "string") {
        setBeginnerVideoInput(videoUrlRaw);
        const extracted = extractYoutubeIdClient(videoUrlRaw);
        setBeginnerTier((prev) => ({ ...prev, ...patch, youtubeId: extracted }));
      } else {
        setBeginnerTier((prev) => ({ ...prev, ...patch }));
      }
    }
  };

  const processPdfFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      showToast("Please select a valid .pdf pattern file.");
      return;
    }
    setIsUploadingPdf(true);

    const sizeLabel = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    const uploadRes = await uploadAdminPdfApi({
      file,
      fileName: file.name,
    });

    const displayLabel = `${uploadRes.pdfFileName} (${sizeLabel})`;
    handleTierFieldChange({
      pdfUrl: uploadRes.pdfUrl,
      pdfPublicId: uploadRes.pdfPublicId || "",
      pdfFileName: displayLabel,
    });

    setIsUploadingPdf(false);
    showToast(
      `Uploaded "${file.name}" for ${activeTierTab === "advanced" ? "Advanced" : "Beginner-Friendly"} tier.`
    );
  };

  const processVideoFile = async (file: File) => {
    const isVideo =
      file.type.startsWith("video/") ||
      /\.(mp4|mov|m4v|webm|mkv)$/i.test(file.name);
    if (!isVideo) {
      showToast("Please select a valid video file (.mp4, .mov, .webm).");
      return;
    }

    setIsUploadingVideo(true);
    const tierSuffix =
      activeTierTab === "advanced" ? "Advanced Walkthrough" : "Beginner Walkthrough";
    const videoTitle = title.trim()
      ? `${title.trim()} (${tierSuffix})`
      : file.name.replace(/\.[^.]+$/, "");

    const uploadRes = await uploadAdminVideoApi({
      file,
      title: videoTitle,
    });
    setIsUploadingVideo(false);

    if (!uploadRes.ok || !uploadRes.youtubeUrl) {
      showToast(uploadRes.error || "Could not upload video to YouTube.");
      return;
    }

    handleTierFieldChange({}, uploadRes.youtubeUrl);
    showToast(
      `Uploaded unlisted YouTube video (${uploadRes.youtubeId}) for ${activeTierTab === "advanced" ? "Advanced" : "Beginner"} tier!`
    );
  };

  const processCoverImageFile = async (
    file: File,
    target: "cover" | "gallery" = "cover"
  ) => {
    const isImage =
      file.type.startsWith("image/") ||
      /\.(png|jpe?g|webp)$/i.test(file.name);
    if (!isImage) {
      showToast("Please select a PNG, JPG, or WebP image file.");
      return;
    }

    if (target === "cover") {
      setIsUploadingCover(true);
    } else {
      setIsUploadingGallery(true);
    }

    const res = await uploadAdminImageApi(file);

    if (target === "cover") {
      setIsUploadingCover(false);
    } else {
      setIsUploadingGallery(false);
    }

    if (!res.ok || !res.url) {
      showToast(res.error || "Could not upload image.");
      return;
    }

    if (target === "cover") {
      setCoverImage(res.url);
      showToast(`Uploaded cover photo "${file.name}".`);
    } else {
      setGalleryImages((prev) => Array.from(new Set([...prev, res.url])));
      showToast(`Added "${file.name}" to gallery.`);
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlDraft.trim();
    if (!trimmed) return;
    setGalleryImages((prev) => Array.from(new Set([...prev, trimmed])));
    setGalleryUrlDraft("");
  };

  const handleAutoGenerateRows = () => {
    const targetCount = Math.max(
      4,
      Math.min(Number(activeTierData.totalRows) || 16, 60)
    );
    const generated = generateStarterPatternRows(
      targetCount,
      title.trim() || "Crochet Pattern",
      activeTierTab
    );
    setActiveTierRows(() => generated);
    handleTierFieldChange({ totalRows: generated.length });
    showToast(
      `Generated ${generated.length} starter rows for ${activeTierTab === "advanced" ? "Advanced" : "Beginner-Friendly"} tier.`
    );
  };

  const handleAddBlankRow = () => {
    setActiveTierRows((prev) => {
      const nextNum = prev.length + 1;
      return [
        ...prev,
        {
          rowNumber: nextNum,
          title: `Row ${nextNum}: Next Stitch Step`,
          instruction: "",
          stitchCount: "",
        },
      ];
    });
  };

  const handleMoveRow = (index: number, direction: -1 | 1) => {
    setActiveTierRows((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const handleUpdateRow = (
    index: number,
    patch: Partial<AdminCatalogRow>
  ) => {
    setActiveTierRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  };

  const handleDeleteRow = (index: number) => {
    setActiveTierRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveCatalogItem = async (publish: boolean) => {
    if (!title.trim()) {
      showToast("Please enter a Project or Course Title before saving.");
      return;
    }

    setIsSaving(true);
    const kind: "pattern" | "course" =
      category === "Masterclass Course" ? "course" : "pattern";
    const cleanedBegVideo = beginnerVideoInput.trim();
    const cleanedAdvVideo = advancedVideoInput.trim();

    const normalizedBegRows =
      beginnerRows.length > 0
        ? beginnerRows.map((r, idx) => ({
            rowNumber: idx + 1,
            title: String(r.title || "").trim() || `Row ${idx + 1}`,
            instruction:
              String(r.instruction || "").trim() ||
              String(r.title || "").trim() ||
              `Work Row ${idx + 1}`,
            stitchCount: String(r.stitchCount || "").trim(),
          }))
        : undefined;

    const normalizedAdvRows =
      advancedRows.length > 0
        ? advancedRows.map((r, idx) => ({
            rowNumber: idx + 1,
            title: String(r.title || "").trim() || `Row ${idx + 1}`,
            instruction:
              String(r.instruction || "").trim() ||
              String(r.title || "").trim() ||
              `Work Row ${idx + 1}`,
            stitchCount: String(r.stitchCount || "").trim(),
          }))
        : undefined;

    const resolvedBeginner: AdminCatalogTierConfig = {
      ...beginnerTier,
      priceUSD: enableFreeDownload ? 0 : beginnerTier.priceUSD,
      pricePKR: enableFreeDownload ? 0 : beginnerTier.pricePKR,
      youtubeUrl: cleanedBegVideo,
      youtubeId:
        extractYoutubeIdClient(cleanedBegVideo) || beginnerTier.youtubeId,
      totalRows: normalizedBegRows?.length || beginnerTier.totalRows,
      steps: normalizedBegRows,
    };
    const resolvedAdvanced: AdminCatalogTierConfig = {
      ...advancedTier,
      priceUSD: enableFreeDownload ? 0 : advancedTier.priceUSD,
      pricePKR: enableFreeDownload ? 0 : advancedTier.pricePKR,
      youtubeUrl: cleanedAdvVideo,
      youtubeId:
        extractYoutubeIdClient(cleanedAdvVideo) || advancedTier.youtubeId,
      totalRows: normalizedAdvRows?.length || advancedTier.totalRows,
      steps: normalizedAdvRows,
    };

    const trimmedCover = coverImage.trim();

    const res = await saveAdminCatalogItemApi(editingId, {
      kind,
      title: title.trim(),
      category,
      hookSize: kind === "course" ? "12 lectures" : "3.5mm hook",
      level: enableFreeDownload
        ? "Free Resource"
        : kind === "course"
          ? "Beginner to Intermediate"
          : "Dual-Tier Pattern",
      thumbnailUrl: trimmedCover,
      coverImage: trimmedCover,
      galleryImages,
      beginnerVideoUrl: cleanedBegVideo,
      advancedVideoUrl: cleanedAdvVideo,
      videoUrl: cleanedBegVideo || cleanedAdvVideo,
      beginnerPdfUrl: resolvedBeginner.pdfUrl,
      advancedPdfUrl: resolvedAdvanced.pdfUrl,
      beginnerRows: normalizedBegRows,
      advancedRows: normalizedAdvRows,
      isFree: enableFreeDownload,
      isPublished: publish,
      beginnerTier: resolvedBeginner,
      advancedTier: resolvedAdvanced,
      priceUSD: resolvedBeginner.priceUSD,
      pricePKR: resolvedBeginner.pricePKR,
      pdfUrl: resolvedBeginner.pdfUrl,
      pdfFileName: resolvedBeginner.pdfFileName,
      youtubeId: resolvedBeginner.youtubeId,
    });

    setIsSaving(false);

    if (!res.ok) {
      showToast(res.error || "Could not save catalog item.");
      return;
    }

    if (res.source === "api") {
      setItems((prev) => {
        const exists = prev.some((p) => p.id === res.item.id);
        return exists
          ? prev.map((p) => (p.id === res.item.id ? res.item : p))
          : [res.item, ...prev];
      });
    } else {
      const slug = title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      const savedLocal: AdminCatalogItem = {
        id: editingId || `cat-local-${Date.now()}`,
        kind,
        title: title.trim(),
        slug,
        category,
        hookSize: kind === "course" ? "12 lectures" : "3.5mm hook",
        level: enableFreeDownload
          ? "Free Resource"
          : kind === "course"
            ? "Beginner to Intermediate"
            : "Dual-Tier Pattern",
        thumbnailUrl: "",
        isFree: enableFreeDownload,
        isPublished: publish,
        metricsCount:
          editingId
            ? items.find((i) => i.id === editingId)?.metricsCount ?? 0
            : 0,
        beginnerTier: resolvedBeginner,
        advancedTier: resolvedAdvanced,
        priceUSD: resolvedBeginner.priceUSD,
        pricePKR: resolvedBeginner.pricePKR,
      };
      setItems((prev) => {
        const exists = prev.some((p) => p.id === savedLocal.id);
        return exists
          ? prev.map((p) => (p.id === savedLocal.id ? savedLocal : p))
          : [savedLocal, ...prev];
      });
    }

    showToast(
      publish
        ? `Published "${title.trim()}" to storefront & student portal!`
        : `Saved "${title.trim()}" as a draft.`
    );
    resetEditorForNew();
  };

  const handleTogglePublish = async (item: AdminCatalogItem) => {
    const nextState = !item.isPublished;
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, isPublished: nextState } : i
      )
    );
    await toggleAdminCatalogPublishApi(item.id);
    showToast(
      nextState
        ? `"${item.title}" is now Live on storefront.`
        : `"${item.title}" switched to Draft / Hidden.`
    );
  };

  const handleDeleteItem = async (item: AdminCatalogItem) => {
    await deleteAdminCatalogItemApi(item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setConfirmDeleteId(null);
    if (editingId === item.id) {
      resetEditorForNew();
    }
    showToast(`Deleted "${item.title}" from catalog.`);
  };

  const isCourseCategory = category === "Masterclass Course";
  const edCard = "bg-white border border-[#EADCD2] rounded-[10px] p-[clamp(20px,2.4vw,28px)] flex flex-col gap-5";
  const edLabel = "block text-[13px] font-semibold mb-[7px]";
  const edField = "w-full min-h-[48px] rounded border border-[#CDB8AC] bg-white px-4 text-base focus:border-[#B54E30] focus-visible:outline-none";
  const freePatterns = items.filter((i) => i.kind === "pattern" && i.isFree).length;
  const draftItems = items.filter((i) => !i.isPublished);
  const tierLabel = (it: AdminCatalogItem) => (it.kind === "course" ? (it.level || "Course") : it.isFree ? "Free" : "Both");
  const priceLabel = (it: AdminCatalogItem) =>
    it.isFree ? "Free download" : it.kind === "pattern" ? `Rs ${it.beginnerTier.pricePKR.toLocaleString()} and ${it.advancedTier.pricePKR.toLocaleString()}` : `Rs ${it.pricePKR.toLocaleString()}`;
  const tiles = [
    { label: "Patterns", n: counts.dualTierPatterns + freePatterns, sub: `${freePatterns} of them free`, Icon: FileText, dark: true, tab: "patterns" as CatalogTab },
    { label: "Courses", n: counts.recordedCourses, sub: `${counts.published} items live`, Icon: Video, dark: false, tab: "courses" as CatalogTab },
    { label: "Free resources", n: counts.freeResources, sub: "Open to everyone", Icon: Gift, dark: false, tab: "free" as CatalogTab },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-h2">Catalog</h1>
          <p className="m-0 mt-1 text-base text-[#6E5B53]">Patterns, courses and free resources.</p>
        </div>
        <button type="button" onClick={resetEditorForNew} className="m-btn m-btn-clay"><Plus className="w-4 h-4" aria-hidden="true" />Add item</button>
      </div>

      <div className="flex flex-wrap gap-4" aria-busy={isLoading}>
        {tiles.map((t) => (
          <button key={t.label} type="button" aria-pressed={activeTab === t.tab} onClick={() => setActiveTab(t.tab)}
            className={`m-lift relative overflow-hidden flex-[1_1_180px] min-w-0 rounded-lg p-[22px] flex flex-col gap-1.5 text-left ${t.dark ? "bg-[#3A241D] text-white" : "bg-white border border-[#EADCD2]"} ${activeTab === t.tab ? "ring-2 ring-[#B54E30] ring-offset-2" : ""}`}>
            {t.dark && <img src="/design/doily-peach.svg" alt="" aria-hidden="true" className="m-spin absolute max-w-none pointer-events-none w-[260px] right-[-110px] bottom-[-130px] opacity-30" />}
            <span className="relative flex items-center justify-between gap-3 text-[15px] font-semibold">{t.label}<t.Icon className={`w-5 h-5 ${t.dark ? "text-[#F8CDB5]" : "text-[#B54E30]"}`} aria-hidden="true" /></span>
            <span className="relative m-serif text-[38px] leading-[1.25]">{isLoading ? "…" : t.n}</span>
            <span className={`relative text-[14px] ${t.dark ? "text-[#EADCD2]" : "text-[#6E5B53]"}`}>{t.sub}</span>
          </button>
        ))}
        <div className="relative overflow-hidden flex-[1_1_180px] min-w-0 rounded-lg p-[22px] flex flex-col gap-1.5 bg-[#F8CDB5] outline-2 outline-dashed outline-[#B54E30] -outline-offset-[8px]">
          <span className="flex items-center justify-between gap-3 text-[15px] font-semibold">Draft<PencilLine className="w-5 h-5 text-[#B54E30]" aria-hidden="true" /></span>
          <span className="m-serif text-[38px] leading-[1.25]">{isLoading ? "…" : counts.drafts}</span>
          <span className="text-[14px] truncate">{draftItems[0]?.title || "Nothing waiting"}</span>
        </div>
      </div>

      {/* 2. Item editor, laid out like the CatalogEdit design */}
      <div ref={editorRef} className="scroll-mt-24 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-h2 !text-[clamp(28px,2.6vw,36px)]">{editingId ? title || "Edit item" : "Add an item"}</h2>
            <p className="m-0 mt-1 text-base text-[#6E5B53]">{isCourseCategory ? "Course" : enableFreeDownload ? "Free resource" : "Pattern"}{editingId ? ", editing" : ", new"}.{editingId && <button type="button" onClick={resetEditorForNew} className="ml-2 font-semibold text-[#B54E30] underline underline-offset-4">Start a new item instead</button>}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={isSaving} onClick={() => void handleSaveCatalogItem(false)} className="m-btn m-btn-outline bg-white disabled:opacity-60">Save draft</button>
            <button type="button" disabled={isSaving} onClick={() => void handleSaveCatalogItem(true)} className="m-btn m-btn-clay disabled:opacity-60">{isSaving ? "Saving..." : editingId ? "Publish changes" : "Publish"}</button>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 items-start">
          <div className="flex-[1.6_1_560px] min-w-0 flex flex-col gap-6">
            <section className={edCard}>
              <div>
                <label htmlFor="cat-title" className={edLabel}>Title</label>
                <input id="cat-title" ref={titleInputRef} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Heirloom rabbit" className={edField} />
              </div>
              <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
                <div>
                  <label htmlFor="cat-type" className={edLabel}>Type</label>
                  <select id="cat-type" value={isCourseCategory ? "course" : enableFreeDownload ? "free" : "pattern"} className={edField}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === "course") { setCategory("Masterclass Course"); setEnableFreeDownload(false); }
                      else { if (isCourseCategory) setCategory(CATEGORY_OPTIONS[0]); setEnableFreeDownload(v === "free"); }
                    }}>
                    <option value="pattern">Pattern</option>
                    <option value="course">Course</option>
                    <option value="free">Free resource</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cat-category" className={edLabel}>Category</label>
                  <select id="cat-category" value={category} onChange={(e) => setCategory(e.target.value)} className={edField}>
                    {CATEGORY_OPTIONS.map((c) => (<option key={c} value={c}>{c === "Masterclass Course" ? "Course" : c}</option>))}
                  </select>
                </div>
              </div>
            </section>

            <section className={edCard}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-h3">Tiers</h2>
                <div className="flex gap-1 rounded-full bg-[#FBF4EE] p-1">
                  {(["beginner", "advanced"] as const).map((t) => (
                    <button key={t} type="button" aria-pressed={activeTierTab === t} onClick={() => setActiveTierTab(t)} className={`min-h-[40px] px-5 rounded-full text-[14px] font-semibold ${activeTierTab === t ? "bg-[#B54E30] text-white" : ""}`}>{t === "beginner" ? "Beginner tier" : "Advanced tier"}</button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))" }}>
                <label
                  onDragOver={(e) => { e.preventDefault(); setIsDraggingPdf(true); }}
                  onDragLeave={() => setIsDraggingPdf(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDraggingPdf(false); const f = e.dataTransfer.files?.[0]; if (f) void processPdfFile(f); }}
                  className={`flex items-center gap-3 min-h-[64px] rounded-md px-4 py-3 cursor-pointer border-2 border-dashed ${isDraggingPdf ? "border-[#B54E30] bg-[#F8CDB5]" : "border-transparent bg-[#FBF4EE]"}`}>
                  <FileText className="w-6 h-6 text-[#B54E30] flex-none" aria-hidden="true" />
                  <span className="min-w-0"><span className="block text-[15px] font-semibold">Pattern PDF</span><span className="block text-[14px] text-[#6E5B53] truncate">{isUploadingPdf ? "Uploading..." : activeTierData.pdfFileName || "Choose or drop a file"}</span></span>
                  <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void processPdfFile(f); e.target.value = ""; }} />
                </label>
                <label className={`flex items-center gap-3 min-h-[64px] rounded-md px-4 py-3 cursor-pointer bg-[#FBF4EE] ${isUploadingVideo ? "opacity-60 pointer-events-none" : ""}`}>
                  <Video className="w-6 h-6 text-[#B54E30] flex-none" aria-hidden="true" />
                  <span className="min-w-0"><span className="block text-[15px] font-semibold">Companion video</span><span className="block text-[14px] text-[#6E5B53] truncate">{isUploadingVideo ? "Uploading..." : extractedActiveYoutubeId || isActiveDirectMp4 ? "Video added" : "Choose a file"}</span></span>
                  <input type="file" accept="video/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void processVideoFile(f); e.target.value = ""; }} />
                </label>
              </div>
              <div>
                <label htmlFor="cat-video" className={edLabel}>Or paste a video link</label>
                <input id="cat-video" value={activeVideoUrlValue} onChange={(e) => handleTierFieldChange({}, e.target.value)} placeholder="YouTube link (unlisted is fine)" className={edField} />
              </div>
              {!enableFreeDownload && (
                <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,180px),1fr))" }}>
                  <div><label htmlFor="cat-pkr" className={edLabel}>Price in PKR</label><input id="cat-pkr" type="number" min={0} value={activeTierData.pricePKR} onChange={(e) => handleTierFieldChange({ pricePKR: Number(e.target.value) })} className={edField} /></div>
                  <div><label htmlFor="cat-usd" className={edLabel}>Price in USD</label><input id="cat-usd" type="number" min={0} step="0.5" value={activeTierData.priceUSD} onChange={(e) => handleTierFieldChange({ priceUSD: Number(e.target.value) })} className={edField} /></div>
                </div>
              )}
            </section>

            {!isCourseCategory && (
              <section className={edCard}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="m-h3">Pattern rows</h2>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={handleAutoGenerateRows} className="m-btn m-btn-clay m-btn-sm">Auto-generate starter rows</button>
                    <button type="button" onClick={handleAddBlankRow} className="m-btn m-btn-outline m-btn-sm"><Plus className="w-4 h-4" aria-hidden="true" />Add row</button>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-md border border-[#EADCD2]">
                  <table className="w-full min-w-[620px] border-collapse text-left text-[15px]">
                    <thead><tr className="bg-[#FBF4EE]">{["Row", "Instruction", "Stitches", ""].map((h, i) => (<th key={i} scope="col" className="px-3 py-3 font-semibold">{h}</th>))}</tr></thead>
                    <tbody>
                      {activeTierRows.length === 0 ? (
                        <tr><td colSpan={4} className="px-3 py-6 text-center text-[#6E5B53]">No rows yet. Generate starter rows or add one.</td></tr>
                      ) : activeTierRows.map((row, idx) => (
                        <tr key={idx} className="border-t border-dashed border-[#EADCD2] align-top">
                          <td className="px-3 py-2 w-12 font-semibold pt-4">{idx + 1}</td>
                          <td className="px-3 py-2">
                            <input aria-label={`Row ${idx + 1} title`} value={row.title || ""} onChange={(e) => handleUpdateRow(idx, { title: e.target.value })} placeholder="Short name" className={`${edField} min-h-[40px] text-[15px] mb-2`} />
                            <input aria-label={`Row ${idx + 1} instruction`} value={row.instruction} onChange={(e) => handleUpdateRow(idx, { instruction: e.target.value })} placeholder="Magic ring, 6 sc" className={`${edField} min-h-[40px] text-[15px]`} />
                          </td>
                          <td className="px-3 py-2 w-28"><input aria-label={`Row ${idx + 1} stitches`} value={row.stitchCount || ""} onChange={(e) => handleUpdateRow(idx, { stitchCount: e.target.value })} placeholder="6" className={`${edField} min-h-[40px] text-[15px]`} /></td>
                          <td className="px-3 py-2 w-[140px]">
                            <div className="flex justify-end gap-1 pt-1">
                              <button type="button" disabled={idx === 0} onClick={() => handleMoveRow(idx, -1)} aria-label={`Move row ${idx + 1} up`} className="w-9 h-9 rounded border border-[#EADCD2] flex items-center justify-center disabled:opacity-40"><ArrowUp className="w-4 h-4" /></button>
                              <button type="button" disabled={idx === activeTierRows.length - 1} onClick={() => handleMoveRow(idx, 1)} aria-label={`Move row ${idx + 1} down`} className="w-9 h-9 rounded border border-[#EADCD2] flex items-center justify-center disabled:opacity-40"><ArrowDown className="w-4 h-4" /></button>
                              <button type="button" onClick={() => handleDeleteRow(idx)} aria-label={`Delete row ${idx + 1}`} className="w-9 h-9 rounded border border-[#EADCD2] flex items-center justify-center text-[#8A2E17]"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="m-0 text-[14px] text-[#6E5B53]">These rows drive the stitch tracker in the student portal.</p>
              </section>
            )}
          </div>

          <aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-6">
            <section className={edCard}>
              <h2 className="m-h3">Cover image</h2>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDraggingCover(true); }}
                onDragLeave={() => setIsDraggingCover(false)}
                onDrop={(e) => { e.preventDefault(); setIsDraggingCover(false); const f = e.dataTransfer.files?.[0]; if (f) void processCoverImageFile(f, "cover"); }}
                className={`aspect-[4/3] rounded-md overflow-hidden flex items-center justify-center border-2 border-dashed ${isDraggingCover ? "border-[#B54E30] bg-[#F8CDB5]" : "border-transparent bg-[#FBF4EE]"}`}>
                {coverImage ? <img src={resolveApiAssetUrl(coverImage)} alt="Cover" className="w-full h-full object-cover" /> : <span className="flex flex-col items-center gap-2 text-[14px] text-[#6E5B53]"><ImageIcon className="w-8 h-8 text-[#B54E30]" aria-hidden="true" />Drop a photo here</span>}
              </div>
              <label className={`m-btn m-btn-outline cursor-pointer self-start ${isUploadingCover ? "opacity-60 pointer-events-none" : ""}`}>
                <UploadCloud className="w-4 h-4" aria-hidden="true" />{isUploadingCover ? "Uploading..." : coverImage ? "Replace cover" : "Add cover"}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void processCoverImageFile(f, "cover"); e.target.value = ""; }} />
              </label>
            </section>

            <section className={edCard}>
              <h2 className="m-h3">Gallery</h2>
              <div className="grid grid-cols-3 gap-2">
                {galleryImages.map((g, i) => (
                  <div key={g} className="relative aspect-square rounded-md overflow-hidden bg-[#FBF4EE]">
                    <img src={resolveApiAssetUrl(g)} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setGalleryImages((prev) => prev.filter((x) => x !== g))} aria-label={`Remove gallery image ${i + 1}`} className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center"><X className="w-4 h-4" /></button>
                  </div>
                ))}
                <label aria-label="Add gallery image" className={`aspect-square rounded-md bg-[#FBF4EE] flex items-center justify-center cursor-pointer ${isUploadingGallery ? "opacity-60 pointer-events-none" : ""}`}>
                  {isUploadingGallery ? <span className="text-[13px]">Uploading...</span> : <Plus className="w-6 h-6 text-[#B54E30]" aria-hidden="true" />}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void processCoverImageFile(f, "gallery"); e.target.value = ""; }} />
                </label>
              </div>
              <div className="flex gap-2">
                <input value={galleryUrlDraft} onChange={(e) => setGalleryUrlDraft(e.target.value)} placeholder="Or paste an image link" aria-label="Gallery image link" className={`${edField} min-h-[44px]`} />
                <button type="button" onClick={handleAddGalleryUrl} className="m-btn m-btn-outline m-btn-sm">Add</button>
              </div>
            </section>

            <section className={edCard}>
              <div className="flex items-center justify-between gap-4">
                <div><label htmlFor="sw-free" className="text-[16px] font-semibold cursor-pointer">Free download</label><p className="m-0 text-[14px] text-[#6E5B53]">Skips payment and receipt</p></div>
                <button id="sw-free" type="button" role="switch" aria-checked={enableFreeDownload} disabled={isCourseCategory} onClick={() => setEnableFreeDownload(!enableFreeDownload)} className={`relative w-[52px] h-[30px] rounded-full flex-none transition-colors disabled:opacity-40 ${enableFreeDownload ? "bg-[#B54E30]" : "bg-[#CDB8AC]"}`}>
                  <span className={`absolute top-[3px] w-6 h-6 rounded-full bg-white transition-[left] ${enableFreeDownload ? "left-[25px]" : "left-[3px]"}`} />
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(["all", "patterns", "courses", "free"] as CatalogTab[]).map((t) => (
              <button key={t} type="button" aria-pressed={activeTab === t} onClick={() => setActiveTab(t)} className={`min-h-[44px] px-5 rounded-full text-[15px] font-semibold border ${activeTab === t ? "bg-[#261A17] text-white border-[#261A17]" : "bg-white border-[#EADCD2]"}`}>
                {{ all: "All", patterns: "Patterns", courses: "Courses", free: "Free resources" }[t]}
              </button>
            ))}
          </div>
          <label className="relative">
            <span className="sr-only">Search items</span>
            <Search className="w-5 h-5 text-[#6E5B53] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Name or category" className="min-h-[48px] w-[260px] rounded border border-[#CDB8AC] bg-white pl-10 pr-4 text-base focus:border-[#B54E30] focus-visible:outline-none" />
          </label>
        </div>
        <div className="overflow-x-auto rounded-lg border border-[#EADCD2] bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left text-[15px]">
            <thead><tr className="bg-[#FBF4EE]">{["Item", "Type", "Tiers", "Price", "Status", ""].map((h, i) => (<th key={i} scope="col" className="px-4 py-3 font-semibold">{h}</th>))}</tr></thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-[#6E5B53]">{isLoading ? "Loading catalog..." : items.length === 0 ? "Nothing in the catalog yet. Use Add item to start." : "No items match."}</td></tr>
              ) : filteredItems.map((item) => {
                const cover = resolvePatternCoverUrl(item.coverImage || item.thumbnailUrl, "");
                return (
                  <tr key={item.id} className="border-t border-dashed border-[#EADCD2]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-12 h-12 rounded-md overflow-hidden bg-[#FBF4EE] flex-none">{cover ? <img src={cover} alt="" className="w-full h-full object-cover" /> : null}</span>
                        <span className="min-w-0"><span className="block font-semibold">{item.title}</span><span className="block text-[14px] text-[#6E5B53]">{item.category}</span></span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{item.isFree ? "Free resource" : item.kind === "course" ? "Course" : "Pattern"}</td>
                    <td className="px-4 py-3">{tierLabel(item)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{priceLabel(item)}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => void handleTogglePublish(item)} title={item.isPublished ? "Move back to draft" : "Publish"} className={`m-tag ${item.isPublished ? "bg-[#E5EDE1] text-[#4E6248]" : "bg-[#FBF4EE] text-[#7E3118]"}`}>{item.isPublished ? "Published" : "Draft"}</button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => loadItemIntoEditor(item)} aria-label={`Edit ${item.title}`} className="w-10 h-10 rounded border border-[#EADCD2] flex items-center justify-center text-[#B54E30]"><Edit3 className="w-4 h-4" aria-hidden="true" /></button>
                        {confirmDeleteId === item.id ? (
                          <>
                            <button type="button" onClick={() => void handleDeleteItem(item)} className="m-btn m-btn-clay m-btn-sm">Delete</button>
                            <button type="button" onClick={() => setConfirmDeleteId(null)} className="m-btn m-btn-outline m-btn-sm">Keep</button>
                          </>
                        ) : (
                          <button type="button" onClick={() => setConfirmDeleteId(item.id)} aria-label={`Delete ${item.title}`} className="w-10 h-10 rounded border border-[#EADCD2] flex items-center justify-center text-[#8A2E17]"><Trash2 className="w-4 h-4" aria-hidden="true" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="m-0 text-[14px] text-[#6E5B53]">{counts.published} published, {counts.drafts} drafts. Showing {filteredItems.length} of {items.length}.</p>
      </section>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#E5EDE1] rounded-[10px] px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4E6248] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#261A17]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#6E5B53] hover:text-[#261A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
