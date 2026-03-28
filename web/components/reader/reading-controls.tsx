"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/components/ui/theme-provider";

interface ReadingControlsProps {
  onFontSizeChange: (size: number) => void;
  onLineHeightChange: (height: number) => void;
}

export function ReadingControls({
  onFontSizeChange,
  onLineHeightChange,
}: ReadingControlsProps) {
  const { theme, toggleTheme } = useTheme();
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.7);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("squib-font-size");
    if (stored) {
      const size = parseInt(stored, 10);
      setFontSize(size);
      onFontSizeChange(size);
    }
    const storedLh = localStorage.getItem("squib-line-height");
    if (storedLh) {
      const lh = parseFloat(storedLh);
      setLineHeight(lh);
      onLineHeightChange(lh);
    }
  }, [onFontSizeChange, onLineHeightChange]);

  function changeFontSize(delta: number) {
    const newSize = Math.max(14, Math.min(28, fontSize + delta));
    setFontSize(newSize);
    localStorage.setItem("squib-font-size", String(newSize));
    onFontSizeChange(newSize);
  }

  function changeLineHeight(delta: number) {
    const newLh = Math.max(1.2, Math.min(2.2, lineHeight + delta));
    setLineHeight(newLh);
    localStorage.setItem("squib-line-height", String(newLh));
    onLineHeightChange(newLh);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-neutral-800 border border-neutral-700 w-10 h-10 flex items-center justify-center text-neutral-400 hover:text-neutral-200 transition-colors"
        aria-label="Reading settings"
      >
        Aa
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-neutral-800 border border-neutral-700 p-4 shadow-xl w-56">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-neutral-400">Font size</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => changeFontSize(-1)}
            className="w-7 h-7 rounded bg-neutral-700 text-neutral-300 text-sm"
          >
            -
          </button>
          <span className="text-sm text-neutral-300 w-6 text-center">
            {fontSize}
          </span>
          <button
            onClick={() => changeFontSize(1)}
            className="w-7 h-7 rounded bg-neutral-700 text-neutral-300 text-sm"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-neutral-400">Line height</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => changeLineHeight(-0.1)}
            className="w-7 h-7 rounded bg-neutral-700 text-neutral-300 text-sm"
          >
            -
          </button>
          <span className="text-sm text-neutral-300 w-8 text-center">
            {lineHeight.toFixed(1)}
          </span>
          <button
            onClick={() => changeLineHeight(0.1)}
            className="w-7 h-7 rounded bg-neutral-700 text-neutral-300 text-sm"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-neutral-400">Theme</span>
        <button
          onClick={toggleTheme}
          className="rounded bg-neutral-700 px-3 py-1 text-xs text-neutral-300"
        >
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>
      <button
        onClick={() => setOpen(false)}
        className="w-full rounded bg-neutral-700 py-1.5 text-xs text-neutral-400 hover:text-neutral-200 transition-colors"
      >
        Close
      </button>
    </div>
  );
}
