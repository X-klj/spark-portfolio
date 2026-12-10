"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/types/work";
import { Icon } from "@/components/ui/Icon";

export function WorkMedia({
  media,
  workTitle,
}: {
  media: MediaItem[];
  workTitle: string;
}) {
  const images = media.filter((item) => item.kind === "image");
  const imageOrder = new Map<number, number>();
  let imageCount = 0;
  media.forEach((item, index) => {
    if (item.kind === "image") imageOrder.set(index, imageCount++);
  });

  const [current, setCurrent] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const active = current !== null ? images[current] : undefined;

  useEffect(() => {
    return () => document.body.classList.remove("is-locked");
  }, []);

  function openImage(index: number, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setCurrent(index);
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => {
      dialog.querySelector<HTMLElement>("[data-lb-close]")?.focus();
    });
  }

  function closeLightbox() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setCurrent(null);
    document.body.classList.remove("is-locked");
    const trigger = triggerRef.current;
    if (trigger?.isConnected) trigger.focus();
    triggerRef.current = null;
  }

  function step(delta: number) {
    setCurrent((previous) => {
      if (previous === null) return previous;
      const next = previous + delta;
      return next < 0 || next >= images.length ? previous : next;
    });
  }

  return (
    <>
      <div className="detail__media">
        {media.map((item, index) => {
          if (item.kind === "image") {
            const imageIndex = imageOrder.get(index) ?? 0;
            return (
              <figure className="media-item" key={`${item.src}-${index}`}>
                <div className="media-item__stage">
                  <button
                    className="media-open"
                    type="button"
                    aria-label={`放大查看：${item.alt}`}
                    onClick={(event) => openImage(imageIndex, event.currentTarget)}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={item.width ?? 1600}
                      height={item.height ?? 1000}
                      sizes="(max-width: 960px) 100vw, 70vw"
                      loading={imageIndex === 0 ? "eager" : "lazy"}
                      unoptimized={item.src.endsWith(".svg")}
                    />
                  </button>
                </div>
                <figcaption className="media-item__cap">
                  <span>{item.caption}</span>
                  <span className="media-item__hint">点击查看大图</span>
                </figcaption>
              </figure>
            );
          }

          return (
            <figure className="media-item" key={`${item.src}-${index}`}>
              <div className="media-item__stage">
                <video
                  src={item.src}
                  poster={item.poster}
                  width={item.width}
                  height={item.height}
                  controls
                  playsInline
                  loop
                  muted
                  preload="metadata"
                  aria-label={item.alt}
                />
              </div>
              <figcaption className="media-item__cap">
                <span>{item.caption}</span>
                <span className="media-item__hint">无声循环影像</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {images.length > 0 ? (
        <dialog
          ref={dialogRef}
          className="lightbox"
          aria-label={`${workTitle} 图像查看器`}
          onClose={handleClose}
          onClick={(event) => {
            if (event.target === dialogRef.current) closeLightbox();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              step(-1);
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              step(1);
            }
          }}
        >
          <div className="lightbox__bar">
            <span>图像查看 / Image Viewer</span>
            <span aria-live="polite">
              {current !== null ? String(current + 1).padStart(2, "0") : "00"} /{" "}
              {String(images.length).padStart(2, "0")}
            </span>
            <button
              className="lightbox__close"
              type="button"
              data-lb-close
              onClick={closeLightbox}
            >
              关闭 <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="lightbox__stage">
            <button
              className="lightbox__nav lightbox__prev"
              type="button"
              aria-label="上一张"
              hidden={images.length < 2}
              disabled={current === 0}
              onClick={() => step(-1)}
            >
              <Icon name="arrowLeft" size={18} />
            </button>
            <figure className="lightbox__figure">
              {active ? (
                <Image
                  className="lightbox__img"
                  src={active.src}
                  alt={active.alt}
                  width={active.width ?? 1600}
                  height={active.height ?? 1000}
                  sizes="90vw"
                  unoptimized={active.src.endsWith(".svg")}
                />
              ) : null}
              <figcaption className="lightbox__cap">{active?.caption}</figcaption>
            </figure>
            <button
              className="lightbox__nav lightbox__next"
              type="button"
              aria-label="下一张"
              hidden={images.length < 2}
              disabled={current === images.length - 1}
              onClick={() => step(1)}
            >
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
