import Image from "next/image";
import { FileText, ImageIcon, Play, User, Video } from "lucide-react";
import { resolveApiAssetUrl } from "@/lib/api";
import {
  extractYoutubeIdFromUrl,
  isDirectVideoFileUrl,
} from "@/lib/patternMedia";

export interface MediaPlaceholderProps {
  /** Optional real image/thumbnail URL to swap in later without layout changes. */
  src?: string;
  /** Optional unlisted YouTube video ID to embed in place of the placeholder frame later. */
  youtubeId?: string;
  /** Optional full video URL (YouTube watch/share/embed or direct .mp4/.webm). */
  videoUrl?: string;
  /** Accessible alt text when `src` is provided. */
  alt?: string;
  /** Descriptive placeholder label shown inside the frame. */
  label: string;
  /** Controls the placeholder icon and overlay affordances. */
  type?: "image" | "video" | "pdf" | "portrait";
  /** Tailwind aspect ratio utility, e.g. "aspect-[16/10]", "aspect-square", "aspect-video". */
  aspectClassName?: string;
  /** Extra classes for the outer container. */
  className?: string;
  /** Renders a centered play icon badge when true (useful for video placeholders). */
  showPlayButton?: boolean;
  /** Visual variant for the play badge. */
  playButtonVariant?: "dark" | "terracotta";
  /** Optional top overlay header banner (e.g. founder tour video title). */
  topOverlayTitle?: string;
  /** Optional bottom-right duration pill (e.g. "8 mins", "12 mins"). */
  durationBadge?: string;
  /** Compact mode for small square card thumbnails. */
  compact?: boolean;
  /** Hides text label in very small thumbnails (e.g. 48x48 table previews) to prevent clipping. */
  iconOnly?: boolean;
  /** Load eagerly with high priority (use for the main above-the-fold image). */
  priority?: boolean;
  /** Rendered width hint for responsive image sizes. */
  sizes?: string;
}

const OPTIMIZABLE_HOSTS = new Set(["res.cloudinary.com", "i.ytimg.com", "img.youtube.com"]);

/** Local files and allow-listed hosts go through next/image (resized, WebP/AVIF). */
function canOptimize(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZABLE_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Reusable swappable media frame using Mimsy's craft-toned dashed aesthetic.
 * Renders zero broken external URLs or `<video>` tags while supporting future `src` or `youtubeId` drops.
 */
export function MediaPlaceholder({
  src,
  youtubeId,
  videoUrl,
  alt,
  label,
  type = "image",
  aspectClassName = "aspect-[16/10]",
  className = "",
  showPlayButton = false,
  playButtonVariant = "dark",
  topOverlayTitle,
  durationBadge,
  compact = false,
  iconOnly = false,
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: MediaPlaceholderProps) {
  const resolvedYoutubeId =
    youtubeId || (videoUrl ? extractYoutubeIdFromUrl(videoUrl) : "");
  const directMp4Url =
    !resolvedYoutubeId && videoUrl && isDirectVideoFileUrl(videoUrl)
      ? resolveApiAssetUrl(videoUrl)
      : "";
  const hasPlayableMedia = Boolean(resolvedYoutubeId || directMp4Url);

  const Icon =
    type === "video"
      ? Video
      : type === "pdf"
        ? FileText
        : type === "portrait"
          ? User
          : ImageIcon;

  const playButtonClasses =
    playButtonVariant === "terracotta"
      ? "bg-[#9E4427] hover:bg-[#85381F] text-white shadow-md"
      : "bg-[#231915]/90 hover:bg-[#231915] text-white shadow-sm";

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F4E7E0] border border-[#EBD7CC] flex items-center justify-center ${aspectClassName} ${className}`}
      role={hasPlayableMedia ? undefined : "img"}
      aria-label={hasPlayableMedia ? undefined : alt || label}
    >
      {resolvedYoutubeId ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${resolvedYoutubeId}?rel=0&modestbranding=1`}
          title={alt || label}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      ) : directMp4Url ? (
        <video
          src={directMp4Url}
          poster={src || undefined}
          controls
          playsInline
          preload="metadata"
          aria-label={alt || label}
          className="h-full w-full object-cover bg-black"
        />
      ) : src && canOptimize(src) ? (
        <Image
          src={src}
          alt={alt || label}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : src ? (
        /* Swappable image/poster render without modifying surrounding layout or requiring remotePatterns */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt || label}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`flex flex-col items-center justify-center text-center ${
            iconOnly
              ? "p-1"
              : compact
                ? "px-1.5 py-1.5 gap-1"
                : "px-6 py-8 gap-3"
          } ${topOverlayTitle ? "pt-10" : ""}`}
        >
          {!showPlayButton && (
            <div
              className={`rounded-full bg-[#FAF6F2]/90 border border-[#D5C2B7] flex items-center justify-center text-[#8B7569] ${
                iconOnly
                  ? "w-7 h-7"
                  : compact
                    ? "w-8 h-8"
                    : "w-12 h-12"
              }`}
            >
              <Icon className={compact || iconOnly ? "w-4 h-4" : "w-6 h-6"} aria-hidden="true" />
            </div>
          )}

          {showPlayButton && (
            <div
              className={`rounded-full flex items-center justify-center transition-transform duration-200 ${playButtonClasses} ${
                iconOnly ? "w-7 h-7" : compact ? "w-9 h-9" : "w-14 h-14"
              }`}
              aria-hidden="true"
            >
              <Play
                className={`${compact || iconOnly ? "w-3.5 h-3.5 ml-0.5" : "w-6 h-6 ml-0.5"} fill-current`}
              />
            </div>
          )}

          {!iconOnly && (
            <span
              className={`font-medium text-[#5E504A] leading-snug ${
                compact ? "text-xs line-clamp-2" : "text-xs sm:text-sm max-w-xs"
              }`}
            >
              {label}
            </span>
          )}
        </div>
      )}

      {topOverlayTitle && !hasPlayableMedia && (
        <div className="absolute top-0 inset-x-0 bg-[#FAF6F2]/95 backdrop-blur-sm border-b border-[#E5D8D0] px-4 py-2.5 flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-semibold text-[#231915] truncate">
            {topOverlayTitle}
          </span>
          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-[#EFE4DD] text-[#5E504A]">
            HD Tour
          </span>
        </div>
      )}

      {src && showPlayButton && !hasPlayableMedia && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#231915]/20">
          <div
            className={`rounded-full flex items-center justify-center transition-transform duration-200 ${playButtonClasses} ${
              compact ? "w-9 h-9" : "w-14 h-14"
            }`}
            aria-hidden="true"
          >
            <Play
              className={`${compact ? "w-4 h-4 ml-0.5" : "w-6 h-6 ml-0.5"} fill-current`}
            />
          </div>
        </div>
      )}

      {durationBadge && !youtubeId && (
        <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#231915]/90 text-white text-xs font-bold tracking-wide shadow-sm">
          {durationBadge}
        </span>
      )}
    </div>
  );
}
