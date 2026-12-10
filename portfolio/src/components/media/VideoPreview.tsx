"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

let activeVideo: HTMLVideoElement | null = null;
const subscribers = new Set<(video: HTMLVideoElement | null) => void>();

function setActiveVideo(video: HTMLVideoElement | null) {
  activeVideo = video;
  subscribers.forEach((notify) => notify(video));
}

export function VideoPreview({ src, poster }: { src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const card = video.closest<HTMLElement>(".work-card");
    if (!card) return;

    const canPreview =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let timer: number | undefined;

    const stop = () => {
      if (timer) {
        window.clearTimeout(timer);
        timer = undefined;
      }
      if (activeVideo === video) setActiveVideo(null);
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // metadata may not be loaded yet
      }
      setVisible(false);
    };

    const notify = (active: HTMLVideoElement | null) => {
      if (active !== video) {
        video.pause();
        setVisible(false);
      }
    };
    subscribers.add(notify);

    const start = () => {
      if (!canPreview || activeVideo === video) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = undefined;
        if (!video.isConnected) return;
        setActiveVideo(video);
        video.muted = true;
        const played = video.play();
        if (played) {
          played
            .then(() => {
              if (activeVideo === video) setVisible(true);
            })
            .catch(() => {
              if (activeVideo === video) setActiveVideo(null);
            });
        }
      }, 300);
    };

    const handleFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (!next || !card.contains(next as Node)) stop();
    };

    card.addEventListener("pointerenter", start);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("focusin", start);
    card.addEventListener("focusout", handleFocusOut);

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) stop();
      },
      { threshold: 0.12 }
    );
    observer.observe(card);

    const handleVisibility = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (timer) window.clearTimeout(timer);
      card.removeEventListener("pointerenter", start);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focusin", start);
      card.removeEventListener("focusout", handleFocusOut);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
      subscribers.delete(notify);
      if (activeVideo === video) setActiveVideo(null);
      video.pause();
    };
  }, []);

  return (
    <video
      ref={videoRef}
      className={cn("work-card__video", visible && "is-visible")}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
