"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  ImageIcon,
  Layers,
  ListChecks,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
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

const CATALOG_TAB_LABELS: Record<CatalogTab, string> = {
  all: "All Products",
  patterns: "Dual-Tier Patterns",
  courses: "Recorded Courses",
  free: "Free Resources",
};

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

  return (
    <div className="space-y-6">
      {/* 1. Top Action Bar & Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#231915]">
            Patterns &amp; Courses Catalog Manager
          </h1>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#7D6C63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                className="w-full rounded-full border border-[#E6D6CC] bg-white pl-10 pr-4 py-2 text-sm text-[#231915] placeholder:text-[#9C8B82] focus:border-[#C86442] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={resetEditorForNew}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C86442] hover:bg-[#B25333] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />+ Add New Pattern/Course
            </button>
          </div>
        </div>

        {/* Filter Tabs with Terracotta Underline */}
        <div className="flex flex-wrap items-center gap-6 border-b border-[#EFE4DD]">
          {(
            [
              { id: "all", label: `All Products (${counts.all})` },
              {
                id: "patterns",
                label: `Dual-Tier Patterns (${counts.dualTierPatterns})`,
              },
              {
                id: "courses",
                label: `Recorded Courses (${counts.recordedCourses})`,
              },
              {
                id: "free",
                label: `Free Resources (${counts.freeResources})`,
              },
            ] as { id: CatalogTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-[#C86442] text-[#C86442]"
                  : "border-transparent text-[#5E504A] hover:text-[#231915]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Dual-Tier Item Editor Card */}
      <div
        ref={editorRef}
        className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-[#231915]">
            Dual-Tier Item Editor (Add / Edit Content)
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetEditorForNew}
              className="text-xs font-semibold text-[#C86442] hover:underline"
            >
              Editing existing item — Clear to Add New
            </button>
          )}
        </div>

        {/* Row 1: Title & Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="catalog-editor-title"
              className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
            >
              Project / Course Title
            </label>
            <input
              ref={titleInputRef}
              id="catalog-editor-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Crochet Pocket Wallet"
              className="w-full rounded-xl border border-[#E5D8D0] bg-white px-4 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="catalog-editor-category"
              className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
            >
              Category
            </label>
            <select
              id="catalog-editor-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#E5D8D0] bg-white px-4 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 1B: Cover Image & Gallery Photos */}
        <div className="rounded-xl border border-[#EFE4DD] bg-[#FAF6F2]/70 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                Cover Image &amp; Gallery Media
              </p>
              <p className="text-xs text-[#5E504A] mt-0.5">
                Shown on public storefront pattern cards and pattern detail galleries.
              </p>
            </div>
            {coverImage && (
              <button
                type="button"
                onClick={() => setCoverImage("")}
                className="text-xs font-semibold text-[#9E4427] hover:underline"
              >
                Clear Cover Image
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingCover(true);
                }}
                onDragLeave={() => setIsDraggingCover(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingCover(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void processCoverImageFile(file, "cover");
                }}
                className={`border-2 border-dashed rounded-xl p-3 text-center transition-colors ${
                  isDraggingCover
                    ? "border-[#9E4427] bg-[#F4E7E0]/70"
                    : "border-[#D5C2B7] bg-white"
                }`}
              >
                <label className="cursor-pointer flex flex-col items-center gap-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={isUploadingCover}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void processCoverImageFile(file, "cover");
                      e.target.value = "";
                    }}
                    className="sr-only"
                  />
                  {coverImage ? (
                    <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-[#EFE4DD]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolvePatternCoverUrl(coverImage)}
                        alt="Pattern cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-[#F4E7E0] text-[#9E4427] flex items-center justify-center">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <span className="text-xs font-semibold text-[#9E4427]">
                    {isUploadingCover
                      ? "Uploading cover photo..."
                      : coverImage
                        ? "Replace Cover Photo"
                        : "Upload Cover Photo (PNG/JPG/WebP)"}
                  </span>
                </label>
              </div>
            </div>

            <div className="md:col-span-8 space-y-3">
              <div>
                <label
                  htmlFor="catalog-cover-url"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
                >
                  Or Paste Direct Cover Image URL
                </label>
                <input
                  id="catalog-cover-url"
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://res.cloudinary.com/... or /images/hero-crochet.jpg"
                  className="w-full rounded-xl border border-[#E5D8D0] bg-white px-4 py-2.5 text-sm text-[#231915] focus:border-[#9E4427] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
                    Additional Gallery Photos ({galleryImages.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E4427] hover:underline cursor-pointer">
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>
                      {isUploadingGallery
                        ? "Uploading gallery photo..."
                        : "+ Upload Gallery Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={isUploadingGallery}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void processCoverImageFile(file, "gallery");
                        e.target.value = "";
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={galleryUrlDraft}
                    onChange={(e) => setGalleryUrlDraft(e.target.value)}
                    placeholder="Paste extra gallery image URL..."
                    aria-label="Additional gallery image URL"
                    className="flex-1 rounded-xl border border-[#E5D8D0] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#231915] focus:border-[#9E4427] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="rounded-xl border border-[#DFC7BA] bg-white hover:border-[#9E4427] px-3.5 py-2 text-xs font-semibold text-[#231915]"
                  >
                    Add Photo URL
                  </button>
                </div>

                {galleryImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {galleryImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="relative group w-16 h-16 rounded-lg overflow-hidden border border-[#E5D8D0] bg-white"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveApiAssetUrl(imgUrl)}
                          alt={`Gallery item ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryImages((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label={`Remove gallery image ${idx + 1}`}
                          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-[#231915]/80 text-white flex items-center justify-center text-xs hover:bg-[#9B1C1C]"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Skill Tier Configuration Switcher Pills */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]">
            Skill Tier Configuration
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTierTab("beginner")}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-all flex items-center gap-2 ${
                activeTierTab === "beginner"
                  ? "bg-[#C86442] border-[#C86442] text-white shadow-xs"
                  : "bg-[#FAF6F2] border-[#E5D8D0] text-[#5E504A] hover:border-[#C86442]"
              }`}
            >
              {activeTierTab === "beginner" && <Check className="w-4 h-4" />}
              Beginner-Friendly ($
              {enableFreeDownload ? 0 : beginnerTier.priceUSD} / PDF + Basic
              Video)
            </button>

            <button
              type="button"
              onClick={() => setActiveTierTab("advanced")}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-all flex items-center gap-2 ${
                activeTierTab === "advanced"
                  ? "bg-[#C86442] border-[#C86442] text-white shadow-xs"
                  : "bg-[#FAF6F2] border-[#E5D8D0] text-[#5E504A] hover:border-[#C86442]"
              }`}
            >
              {activeTierTab === "advanced" && <Check className="w-4 h-4" />}
              Advanced (${enableFreeDownload ? 0 : advancedTier.priceUSD} /
              Complex Stitch PDF + Full Tutorial)
            </button>
          </div>
        </div>

        {/* Row 3: Drag & Drop PDF Pattern Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingPdf(true);
          }}
          onDragLeave={() => setIsDraggingPdf(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingPdf(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void processPdfFile(file);
          }}
          className={`bg-[#FAF6F2] border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
            isDraggingPdf ? "border-[#C86442] bg-[#F4E7E0]/60" : "border-[#D5C2B7]"
          }`}
        >
          <label className="cursor-pointer flex flex-col items-center gap-2">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processPdfFile(file);
              }}
              className="sr-only"
            />
            <div className="h-10 w-10 rounded-full bg-[#F4E7E0] text-[#C86442] flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[#231915]">
              {isUploadingPdf
                ? "Uploading PDF file..."
                : `Drag & Drop PDF Pattern for ${
                    activeTierTab === "advanced"
                      ? "Advanced Tier"
                      : "Beginner-Friendly Tier"
                  }, or Click to Browse`}
            </p>
            <p className="text-xs text-[#7D6C63]">
              Printable crochet chart &amp; row guide (.PDF)
            </p>

            {activeTierData.pdfFileName && (
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#DCE3D6] px-3 py-1 text-xs font-semibold text-[#4D5E46]">
                <FileText className="w-3.5 h-3.5" />
                {activeTierData.pdfFileName}
              </span>
            )}
          </label>
        </div>

        {/* Row 4: Unlisted YouTube Video URL & Dual Pricing */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
              <label
                htmlFor="catalog-video-url"
                className="text-xs font-semibold uppercase tracking-wide text-[#5E504A]"
              >
                Unlisted YouTube or Video URL (
                {activeTierTab === "advanced" ? "Advanced" : "Beginner"})
              </label>
              {extractedActiveYoutubeId ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-xs font-semibold text-[#4D5E46]">
                  <Video className="w-3 h-3" />✓ Unlisted YouTube Video
                </span>
              ) : isActiveDirectMp4 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE3D6] px-2.5 py-0.5 text-xs font-semibold text-[#4D5E46]">
                  <Video className="w-3 h-3" />✓ Direct MP4 Video
                </span>
              ) : null}
            </div>
            <input
              id="catalog-video-url"
              type="text"
              value={activeVideoUrlValue}
              onChange={(e) => handleTierFieldChange({}, e.target.value)}
              placeholder="https://youtube.com/watch?v=... or https://.../walkthrough.mp4"
              className="w-full rounded-xl border border-[#E5D8D0] bg-white px-4 py-2.5 text-sm text-[#231915] focus:border-[#9E4427] focus:outline-none"
            />
            <label className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C86442] hover:underline cursor-pointer">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>
                {isUploadingVideo
                  ? "Uploading .mp4 to YouTube as Unlisted..."
                  : "Or upload .mp4 as Unlisted YouTube Video"}
              </span>
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm,video/*"
                disabled={isUploadingVideo}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void processVideoFile(file);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="catalog-price-usd"
              className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
            >
              Price (USD)
            </label>
            <input
              id="catalog-price-usd"
              type="number"
              min={0}
              disabled={enableFreeDownload}
              value={enableFreeDownload ? 0 : activeTierData.priceUSD}
              onChange={(e) =>
                handleTierFieldChange({ priceUSD: Number(e.target.value) || 0 })
              }
              className="w-full rounded-xl border border-[#E5D8D0] bg-white disabled:bg-[#FAF6F2] px-3.5 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="catalog-price-pkr"
              className="block text-xs font-semibold uppercase tracking-wide text-[#5E504A] mb-1.5"
            >
              Price (PKR)
            </label>
            <input
              id="catalog-price-pkr"
              type="number"
              min={0}
              disabled={enableFreeDownload}
              value={enableFreeDownload ? 0 : activeTierData.pricePKR}
              onChange={(e) =>
                handleTierFieldChange({ pricePKR: Number(e.target.value) || 0 })
              }
              className="w-full rounded-xl border border-[#E5D8D0] bg-white disabled:bg-[#FAF6F2] px-3.5 py-2.5 text-sm text-[#231915] focus:border-[#C86442] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex items-center pb-2.5">
            <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-[#231915]">
              <input
                type="checkbox"
                checked={enableFreeDownload}
                onChange={(e) => setEnableFreeDownload(e.target.checked)}
                className="h-4 w-4 rounded accent-[#9E4427]"
              />
              Enable Free Download
            </label>
          </div>
        </div>

        {/* Row 5: Interactive Pattern Row Checklist Builder (only for patterns) */}
        {category !== "Masterclass Course" && (
          <div className="rounded-xl border border-[#EFE4DD] bg-[#FAF6F2]/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#231915] flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-[#9E4427]" />
                  Pattern Row Checklist (Interactive Student Tracker —{" "}
                  {activeTierTab === "advanced"
                    ? "Advanced Tier"
                    : "Beginner-Friendly Tier"}
                  )
                </h3>
                <p className="text-xs text-[#5E504A] mt-0.5">
                  Students check off these stitch instructions row-by-row inside the Portal Reader. Leave blank to auto-generate {activeTierData.totalRows || 16} starter rows on save.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E504A]">
                  Rows:
                  <input
                    type="number"
                    min={4}
                    max={60}
                    value={activeTierData.totalRows || 16}
                    onChange={(e) =>
                      handleTierFieldChange({
                        totalRows: Math.max(4, Math.min(Number(e.target.value) || 16, 60)),
                      })
                    }
                    className="w-16 rounded-lg border border-[#E5D8D0] bg-white px-2 py-1 text-xs font-semibold text-[#231915]"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleAutoGenerateRows}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7BA] bg-white hover:border-[#9E4427] px-3 py-1.5 text-xs font-semibold text-[#231915] transition-colors"
                >
                  <Layers className="w-3.5 h-3.5 text-[#9E4427]" />
                  Auto-Generate Starter Rows
                </button>

                <button
                  type="button"
                  onClick={handleAddBlankRow}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#9E4427] hover:bg-[#85381F] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Row
                </button>
              </div>
            </div>

            {activeTierRows.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D5C2B7] bg-white px-4 py-5 text-center text-xs text-[#5E504A]">
                No custom rows configured yet for this tier. Click{" "}
                <strong className="text-[#231915]">Auto-Generate Starter Rows</strong>{" "}
                or <strong className="text-[#231915]">Add Row</strong> above, or save directly and default starter rows will be created automatically.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {activeTierRows.map((row, idx) => (
                  <div
                    key={`tier-${activeTierTab}-row-${idx}`}
                    className="rounded-xl border border-[#EFE4DD] bg-white p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start"
                  >
                    <div className="md:col-span-3 space-y-1.5">
                      <span className="inline-block text-xs font-bold text-[#9E4427]">
                        Row {row.rowNumber || idx + 1}
                      </span>
                      <input
                        type="text"
                        value={row.title || ""}
                        onChange={(e) =>
                          handleUpdateRow(idx, { title: e.target.value })
                        }
                        placeholder="Step title (e.g., Foundation Chain)"
                        aria-label={`Row ${idx + 1} title`}
                        className="w-full rounded-lg border border-[#E5D8D0] px-2.5 py-1.5 text-xs text-[#231915] focus:border-[#9E4427] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-6">
                      <label className="sr-only">
                        Row {idx + 1} instruction
                      </label>
                      <textarea
                        rows={2}
                        value={row.instruction}
                        onChange={(e) =>
                          handleUpdateRow(idx, { instruction: e.target.value })
                        }
                        placeholder="Plain-English stitch instructions..."
                        className="w-full rounded-lg border border-[#E5D8D0] px-2.5 py-1.5 text-xs text-[#231915] focus:border-[#9E4427] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <input
                        type="text"
                        value={row.stitchCount || ""}
                        onChange={(e) =>
                          handleUpdateRow(idx, { stitchCount: e.target.value })
                        }
                        placeholder="e.g. 18 sts"
                        aria-label={`Row ${idx + 1} stitch count`}
                        className="w-full rounded-lg border border-[#E5D8D0] px-2.5 py-1.5 text-xs text-[#231915] focus:border-[#9E4427] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-1 flex md:flex-col items-center justify-end gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveRow(idx, -1)}
                        aria-label={`Move row ${idx + 1} up`}
                        className="p-1 rounded border border-[#E5D8D0] text-[#5E504A] hover:text-[#231915] disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === activeTierRows.length - 1}
                        onClick={() => handleMoveRow(idx, 1)}
                        aria-label={`Move row ${idx + 1} down`}
                        className="p-1 rounded border border-[#E5D8D0] text-[#5E504A] hover:text-[#231915] disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(idx)}
                        aria-label={`Delete row ${idx + 1}`}
                        className="p-1 rounded border border-[#E5D8D0] text-[#9B1C1C] hover:bg-[#FEECEC]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#F4E7E0]">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveCatalogItem(false)}
            className="rounded-xl border border-[#DFC7BA] bg-[#FAF6F2] hover:border-[#9E4427] px-5 py-2.5 text-sm font-semibold text-[#231915] transition-colors"
          >
            Save Draft
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSaveCatalogItem(true)}
            className="rounded-xl bg-[#9E4427] hover:bg-[#85381F] disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors"
          >
            {isSaving ? "Saving..." : "Save Changes & Publish"}
          </button>
        </div>
      </div>

      {/* 3. Published Catalog Management Table */}
      <div className="bg-white border border-[#EFE4DD] rounded-2xl p-6 shadow-xs min-h-[calc(100vh-22rem)] flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-bold text-[#231915]">
              Published Catalog Management (Dual-Tier Catalog)
            </h2>
            <span className="text-xs font-medium text-[#7D6C63]">
              Showing {filteredItems.length} of {items.length} catalog items
            </span>
          </div>

          <div className="overflow-x-auto lg:overflow-x-visible rounded-xl border border-[#EFE4DD]">
          <table className="w-full text-left border-collapse min-w-[680px] lg:min-w-0">
            <thead>
              <tr className="bg-[#F4E7E0] text-[#231915] text-[11px] font-bold uppercase tracking-wider">
                <th className="px-3 py-3">Item</th>
                <th className="px-3 py-3">Tiers</th>
                <th className="px-3 py-3">Pricing</th>
                <th className="px-3 py-3">Downloads / Enrolled</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE4DD] text-xs sm:text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-8 text-center text-sm text-[#5E504A]"
                  >
                    {isLoading
                      ? "Loading live studio catalog from MongoDB..."
                      : items.length === 0
                        ? "No patterns or courses published in MongoDB yet. Use the form above to add your first item."
                        : "No patterns or courses match the active filter."}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isDualPattern =
                    item.kind === "pattern" && !item.isFree;

                  return (
                    <tr key={item.id} className="hover:bg-[#FAF6F2]/75">
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                            <MediaPlaceholder
                              type={item.kind === "course" ? "video" : "image"}
                              src={
                                resolvePatternCoverUrl(
                                  item.coverImage || item.thumbnailUrl,
                                  ""
                                ) || undefined
                              }
                              aspectClassName="h-full w-full"
                              compact
                              iconOnly
                              label={item.kind === "course" ? "Video preview" : "Photo preview"}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-serif font-bold text-sm sm:text-base text-[#231915] truncate max-w-[180px] xl:max-w-[240px]">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#5E504A] truncate max-w-[180px] xl:max-w-[240px]">
                              {item.category} • {item.hookSize}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {item.isFree ? (
                            <span className="rounded-full bg-[#DCE3D6] px-2 py-0.5 text-[11px] font-semibold text-[#4D5E46]">
                              Free Resource
                            </span>
                          ) : item.kind === "course" ? (
                            <span className="rounded-full bg-[#F4E7E0] px-2 py-0.5 text-[11px] font-semibold text-[#9E4427]">
                              Full Course
                            </span>
                          ) : (
                            <>
                              <span className="rounded-full bg-[#DCE3D6] px-2 py-0.5 text-[11px] font-semibold text-[#4D5E46]">
                                Beginner
                              </span>
                              <span className="rounded-full bg-[#F4E7E0] px-2 py-0.5 text-[11px] font-semibold text-[#9E4427]">
                                Advanced
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        {item.isFree ? (
                          <span className="font-semibold text-[#4D5E46]">
                            Free ($0)
                          </span>
                        ) : isDualPattern ? (
                          <div className="space-y-0.5">
                            <p className="font-semibold text-[#231915]">
                              ${item.beginnerTier.priceUSD} / $
                              {item.advancedTier.priceUSD} USD
                            </p>
                            <p className="text-[11px] text-[#5E504A]">
                              {item.beginnerTier.pricePKR.toLocaleString()} /{" "}
                              {item.advancedTier.pricePKR.toLocaleString()} PKR
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <p className="font-semibold text-[#231915]">
                              ${item.priceUSD.toFixed(2)} USD
                            </p>
                            <p className="text-[11px] text-[#5E504A]">
                              {item.pricePKR.toLocaleString()} PKR
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3 font-medium text-[#231915]">
                        {(() => {
                          const downloads = Number(
                            item.downloadCount ?? item.metricsCount ?? 0
                          );
                          const enrolled = Number(
                            item.enrolledCount ?? item.metricsCount ?? 0
                          );
                          if (item.isFree) {
                            return (
                              <span className="text-xs sm:text-sm whitespace-nowrap">
                                {downloads}{" "}
                                <span className="text-xs text-[#5E504A]">
                                  {downloads === 1 ? "download" : "downloads"}
                                </span>
                              </span>
                            );
                          }
                          if (item.kind === "course") {
                            return (
                              <span className="text-xs sm:text-sm whitespace-nowrap">
                                {enrolled}{" "}
                                <span className="text-xs text-[#5E504A]">
                                  enrolled
                                </span>
                              </span>
                            );
                          }
                          return (
                            <div className="leading-tight space-y-0.5 text-xs">
                              <p className="whitespace-nowrap">
                                {downloads}{" "}
                                <span className="text-[#5E504A]">
                                  {downloads === 1 ? "download" : "downloads"}
                                </span>
                              </p>
                              <p className="whitespace-nowrap">
                                {enrolled}{" "}
                                <span className="text-[#5E504A]">enrolled</span>
                              </p>
                            </div>
                          );
                        })()}
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(item)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                            item.isPublished
                              ? "bg-[#DCE3D6] text-[#4D5E46] hover:bg-[#CFD8C8]"
                              : "bg-[#EFE4DD] text-[#5E504A] hover:bg-[#E4D4CA]"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              item.isPublished ? "bg-[#4D5E46]" : "bg-[#8A7B74]"
                            }`}
                          />
                          {item.isPublished ? "Live" : "Draft"}
                        </button>
                      </td>

                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => loadItemIntoEditor(item)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#9E4427] hover:bg-[#85381F] text-white px-2.5 py-1.5 text-xs font-semibold transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          {confirmDeleteId === item.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleDeleteItem(item)}
                                className="rounded-lg bg-[#9B1C1C] text-white px-2.5 py-1.5 text-xs font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-[#E5D8D0] bg-white px-2 py-1.5 text-xs text-[#5E504A]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#DFC7BA] bg-white hover:border-[#9B1C1C] hover:text-[#9B1C1C] text-[#5E504A] px-2.5 py-1.5 text-xs font-semibold transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          </div>
        </div>

        {/* Table Summary Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFE4DD] text-xs text-[#5E504A]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#231915]">
              {counts.published} published
            </span>
            <span aria-hidden="true">•</span>
            <span>{counts.drafts} drafts</span>
            <span aria-hidden="true">•</span>
            <span>
              Filter:{" "}
              <span className="font-medium text-[#231915]">
                {CATALOG_TAB_LABELS[activeTab]}
              </span>
              {searchQuery.trim() ? (
                <>
                  {" "}
                  matching &ldquo;
                  <span className="font-medium text-[#231915]">
                    {searchQuery.trim()}
                  </span>
                  &rdquo;
                </>
              ) : null}
            </span>
            {(activeTab !== "all" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSearchQuery("");
                }}
                className="ml-1 font-semibold text-[#9E4427] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={resetEditorForNew}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC7BA] bg-[#FAF6F2] hover:border-[#9E4427] px-3.5 py-2 text-xs font-semibold text-[#231915] transition-colors"
          >
            + Add Another Item
          </button>
        </div>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-white border border-[#DCE3D6] rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 max-w-sm"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#4D5E46] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#231915]">
            {toastMessage}
          </p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="p-1 text-[#5E504A] hover:text-[#231915]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
