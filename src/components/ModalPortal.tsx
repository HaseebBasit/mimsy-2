"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Renders a modal straight into <body>, outside the page layout.
 *
 * A fixed full-screen overlay placed inside page content picks up that
 * content's spacing (Tailwind's space-y-* adds margin-top to it, shifting the
 * backdrop down and leaving an undimmed strip) and its stacking context.
 * Portalling avoids both.
 */
export function ModalPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return createPortal(children, document.body);
}
