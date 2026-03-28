"use client";

import { useRef, useState } from "react";

interface SwipeActionProps {
  children: React.ReactNode;
  onSwipeRight?: () => void;  // Queue
  onSwipeLeft?: () => void;   // Mark read
  rightLabel?: string;
  leftLabel?: string;
  rightColor?: string;
  leftColor?: string;
}

export function SwipeAction({
  children,
  onSwipeRight,
  onSwipeLeft,
  rightLabel = "Queue",
  leftLabel = "Read",
  rightColor = "bg-indigo-600",
  leftColor = "bg-neutral-600",
}: SwipeActionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [startX, setStartX] = useState(0);
  const [swiping, setSwiping] = useState(false);

  const threshold = 80;

  function handleTouchStart(e: React.TouchEvent) {
    setStartX(e.touches[0].clientX);
    setSwiping(true);
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (!swiping) return;
    const diff = e.touches[0].clientX - startX;
    setOffset(diff);
  }

  function handleTouchEnd() {
    if (offset > threshold && onSwipeRight) {
      onSwipeRight();
    } else if (offset < -threshold && onSwipeLeft) {
      onSwipeLeft();
    }
    setOffset(0);
    setSwiping(false);
  }

  return (
    <div className="relative overflow-hidden rounded-lg">
      {/* Background indicators */}
      <div className="absolute inset-0 flex">
        <div
          className={`flex items-center px-4 ${rightColor} text-white text-sm font-medium`}
          style={{ width: "50%" }}
        >
          {offset > 20 && rightLabel}
        </div>
        <div
          className={`flex items-center justify-end px-4 ${leftColor} text-white text-sm font-medium`}
          style={{ width: "50%" }}
        >
          {offset < -20 && leftLabel}
        </div>
      </div>
      {/* Foreground content */}
      <div
        ref={ref}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translateX(${offset}px)`,
          transition: swiping ? "none" : "transform 0.2s ease-out",
        }}
        className="relative bg-neutral-900"
      >
        {children}
      </div>
    </div>
  );
}
