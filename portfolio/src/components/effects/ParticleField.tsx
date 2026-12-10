"use client";

import { useEffect, useRef } from "react";

type AmbientParticle = {
  x: number;
  y: number;
  baseVx: number;
  baseVy: number;
  size: number;
  alpha: number;
  phase: number;
  twinkleSpeed: number;
  color: string;
};

type Pulse = {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
};

type Spark = {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  alpha: number;
  color: string;
};

const COLORS = ["#D97757", "#F4F0E8", "#6A9BCC"];
const MAX_SPARKS = 360;

function pickColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export function ParticleField({
  className,
  densityScale = 1,
  interactive = true,
}: {
  className?: string;
  densityScale?: number;
  interactive?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;

    const canvasNode = canvasEl as HTMLCanvasElement;
    const context2d = ctx as CanvasRenderingContext2D;
    const hero = canvasNode.closest<HTMLElement>(".hero");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let width = 0;
    let height = 0;
    let particles: AmbientParticle[] = [];
    let sparks: Spark[] = [];
    let pulses: Pulse[] = [];
    let frame = 0;
    let visible = true;
    let disposed = false;

    const pointer = {
      x: 0,
      y: 0,
      active: false,
      lastX: 0,
      lastY: 0,
      lastSpawn: 0,
    };

    function createParticle(): AmbientParticle {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.035 + Math.random() * 0.14;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        baseVx: Math.cos(angle) * speed * 0.28,
        baseVy: -speed,
        size: 0.7 + Math.random() * 1.9,
        alpha: 0.16 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.005 + Math.random() * 0.012,
        color: pickColor(),
      };
    }

    function addSpark(spark: Spark) {
      if (sparks.length >= MAX_SPARKS) sparks.shift();
      sparks.push(spark);
    }

    function spawnTrail(x: number, y: number, dx: number, dy: number) {
      const back = Math.atan2(dy, dx) + Math.PI;

      for (let i = 0; i < 3; i += 1) {
        const angle = back + (Math.random() - 0.5) * 0.9;
        const speed = 0.35 + Math.random() * 1.1;
        const life = 24 + Math.random() * 24;

        addSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 0.3,
          vy: Math.sin(angle) * speed - 0.12,
          life,
          maxLife: life,
          size: 0.6 + Math.random() * 1.2,
          alpha: 0.25 + Math.random() * 0.35,
          color: pickColor(),
        });
      }
    }

    function spawnBurst(x: number, y: number, count: number) {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.9 + Math.random() * 4.2;
        const life = 40 + Math.random() * 50;

        addSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          life,
          maxLife: life,
          size: 0.7 + Math.random() * 1.8,
          alpha: 0.4 + Math.random() * 0.45,
          color: pickColor(),
        });
      }
    }

    function resize() {
      const rect = canvasNode.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasNode.width = Math.floor(width * dpr);
      canvasNode.height = Math.floor(height * dpr);
      context2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      const baseDensity = Math.floor(
        ((width * height) / 9000) * densityScale
      );
      const density = Math.min(
        interactive ? 180 : 90,
        Math.max(interactive ? 44 : 18, baseDensity)
      );
      particles = Array.from({ length: density }, createParticle);
      sparks = [];
      pulses = [];
      draw(0);
    }

    function drawAmbient(time: number, still: boolean) {
      for (const particle of particles) {
        if (!still) {
          particle.x += particle.baseVx;
          particle.y += particle.baseVy;

          if (particle.y < -12) {
            particle.y = height + 12;
            particle.x = Math.random() * width;
          }
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
        }

        let drawX = particle.x;
        let drawY = particle.y;
        const twinkle = still
          ? 1
          : 0.58 + Math.sin(time * particle.twinkleSpeed + particle.phase) * 0.42;

        if (pointer.active && !still) {
          const dx = drawX - pointer.x;
          const dy = drawY - pointer.y;
          const distance = Math.hypot(dx, dy);
          const radius = 150;

          if (distance < radius && distance > 0.1) {
            const force = (1 - distance / radius) ** 2 * 28;
            drawX += (dx / distance) * force;
            drawY += (dy / distance) * force;

            context2d.strokeStyle = particle.color;
            context2d.globalAlpha = (1 - distance / radius) * 0.22;
            context2d.lineWidth = 0.7;
            context2d.beginPath();
            context2d.moveTo(drawX, drawY);
            context2d.lineTo(pointer.x, pointer.y);
            context2d.stroke();
          }
        }

        context2d.fillStyle = particle.color;

        // A faint halo plus a brighter core reads as a spark rather than a dot.
        context2d.globalAlpha = particle.alpha * twinkle * 0.18;
        context2d.beginPath();
        context2d.arc(drawX, drawY, particle.size * 3.8, 0, Math.PI * 2);
        context2d.fill();

        context2d.globalAlpha = particle.alpha * twinkle;
        context2d.beginPath();
        context2d.arc(drawX, drawY, particle.size, 0, Math.PI * 2);
        context2d.fill();
      }
    }

    function drawSparks() {
      for (const spark of sparks) {
        spark.prevX = spark.x;
        spark.prevY = spark.y;
        spark.vx *= 0.985;
        spark.vy = spark.vy * 0.985 - 0.012;
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= 1;

        const t = Math.max(0, spark.life / spark.maxLife);
        context2d.globalAlpha = spark.alpha * t;
        context2d.strokeStyle = spark.color;
        context2d.lineWidth = Math.max(0.4, spark.size * t);
        context2d.beginPath();
        context2d.moveTo(spark.prevX, spark.prevY);
        context2d.lineTo(spark.x, spark.y);
        context2d.stroke();

        context2d.fillStyle = spark.color;
        context2d.beginPath();
        context2d.arc(spark.x, spark.y, spark.size * 0.8, 0, Math.PI * 2);
        context2d.fill();
      }

      sparks = sparks.filter(
        (spark) =>
          spark.life > 0 &&
          spark.y < height + 30 &&
          spark.x > -30 &&
          spark.x < width + 30
      );
    }

    function drawPulses() {
      for (const pulse of pulses) {
        pulse.radius += 4.6;
        pulse.life -= 1;
        const t = Math.max(0, pulse.life / pulse.maxLife);

        context2d.strokeStyle = "#D97757";
        context2d.globalAlpha = t * 0.34;
        context2d.lineWidth = 1.1;
        context2d.beginPath();
        context2d.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
        context2d.stroke();

        context2d.globalAlpha = t * 0.1;
        context2d.lineWidth = 5;
        context2d.beginPath();
        context2d.arc(pulse.x, pulse.y, pulse.radius * 0.92, 0, Math.PI * 2);
        context2d.stroke();
      }

      pulses = pulses.filter((pulse) => pulse.life > 0);
    }

    function drawPointerGlow() {
      if (!pointer.active) return;

      const gradient = context2d.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        170
      );
      gradient.addColorStop(0, "rgba(217, 119, 87, 0.22)");
      gradient.addColorStop(0.35, "rgba(217, 119, 87, 0.1)");
      gradient.addColorStop(1, "rgba(217, 119, 87, 0)");

      context2d.fillStyle = gradient;
      context2d.globalAlpha = 1;
      context2d.beginPath();
      context2d.arc(pointer.x, pointer.y, 170, 0, Math.PI * 2);
      context2d.fill();

      context2d.fillStyle = "#F4F0E8";
      context2d.globalAlpha = 0.75;
      context2d.beginPath();
      context2d.arc(pointer.x, pointer.y, 1.2, 0, Math.PI * 2);
      context2d.fill();
    }

    function draw(time: number) {
      context2d.clearRect(0, 0, width, height);
      context2d.globalCompositeOperation = "lighter";

      const still = reducedMotion.matches;
      drawPointerGlow();
      drawAmbient(time, still);
      if (!still) {
        drawSparks();
        drawPulses();
      }

      context2d.globalAlpha = 1;
      context2d.globalCompositeOperation = "source-over";
    }

    function tick(time: number) {
      if (disposed || !visible) return;
      draw(time);
      if (!reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    function start() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) {
        draw(0);
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      cancelAnimationFrame(frame);
    }

    function setPointer(event: PointerEvent) {
      const rect = canvasNode.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    }

    function onPointerEnter(event: PointerEvent) {
      setPointer(event);
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
    }

    function onPointerMove(event: PointerEvent) {
      if (reducedMotion.matches) return;
      setPointer(event);

      if (event.pointerType === "touch") return;

      const now = performance.now();
      const dx = pointer.x - pointer.lastX;
      const dy = pointer.y - pointer.lastY;
      const distance = Math.hypot(dx, dy);

      if (distance > 7 && now - pointer.lastSpawn > 32) {
        spawnTrail(pointer.x, pointer.y, dx, dy);
        pointer.lastSpawn = now;
        pointer.lastX = pointer.x;
        pointer.lastY = pointer.y;
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (reducedMotion.matches) return;
      setPointer(event);
      spawnBurst(pointer.x, pointer.y, event.pointerType === "touch" ? 26 : 44);
      if (pulses.length > 8) pulses.shift();
      pulses.push({ x: pointer.x, y: pointer.y, radius: 0, life: 32, maxLife: 32 });
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
      pointer.lastSpawn = performance.now();
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function onPointerUp(event: PointerEvent) {
      if (event.pointerType === "touch") pointer.active = false;
    }

    function onPointerCancel() {
      pointer.active = false;
    }

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvasNode);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(canvasNode);

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    const onReducedMotionChange = () => {
      pointer.active = false;
      draw(0);
      start();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onReducedMotionChange);

    if (hero && interactive) {
      hero.addEventListener("pointerenter", onPointerEnter, { passive: true });
      hero.addEventListener("pointermove", onPointerMove, { passive: true });
      hero.addEventListener("pointerdown", onPointerDown, { passive: true });
      hero.addEventListener("pointerleave", onPointerLeave, { passive: true });
      hero.addEventListener("pointerup", onPointerUp, { passive: true });
      hero.addEventListener("pointercancel", onPointerCancel, { passive: true });
    }

    resize();
    start();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", onReducedMotionChange);

      if (hero && interactive) {
        hero.removeEventListener("pointerenter", onPointerEnter);
        hero.removeEventListener("pointermove", onPointerMove);
        hero.removeEventListener("pointerdown", onPointerDown);
        hero.removeEventListener("pointerleave", onPointerLeave);
        hero.removeEventListener("pointerup", onPointerUp);
        hero.removeEventListener("pointercancel", onPointerCancel);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
