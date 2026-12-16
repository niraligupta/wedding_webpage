"use client";
import { useEffect, useRef, useState } from "react";


export function useSlider(count, seconds) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const touch = useRef(null);
  const go = (i) => setIndex((i + count) % count);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing || held || count < 2) return;
    const timer = setTimeout(() => setIndex((index + 1) % count), seconds * 1000);
    return () => clearTimeout(timer);
  }, [index, playing, held, count, seconds]);

  const area = {
    onPointerEnter: (e) => e.pointerType === "mouse" && setHeld(true),
    onPointerLeave: () => setHeld(false),
    onTouchStart: (e) => (touch.current = e.touches[0]),
    onTouchEnd: (e) => {
      if (!touch.current) return;
      const dx = e.changedTouches[0].clientX - touch.current.clientX;
      const dy = e.changedTouches[0].clientY - touch.current.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      touch.current = null;
    },
  };
  return { index, go, playing, toggle: () => setPlaying(!playing), area };
}
