(() => {
  const canvas = document.getElementById("authParticles");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const colors = ["#D97757", "#F4F0E8", "#6A9BCC"];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 1;
  let height = 1;
  let particles = [];
  let frame = 0;

  function createParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(0.03 + Math.random() * 0.14),
      size: 0.6 + Math.random() * 1.7,
      alpha: 0.14 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      speed: 0.006 + Math.random() * 0.012,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const density = Math.min(110, Math.max(32, Math.floor((width * height) / 16000)));
    particles = Array.from({ length: density }, createParticle);
    draw(0);
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    for (const particle of particles) {
      if (!reducedMotion.matches) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.y < -8) {
          particle.y = height + 8;
          particle.x = Math.random() * width;
        }
        if (particle.x < -8) particle.x = width + 8;
        if (particle.x > width + 8) particle.x = -8;
      }

      const twinkle = reducedMotion.matches
        ? 1
        : 0.62 + Math.sin(time * particle.speed + particle.phase) * 0.38;

      context.fillStyle = particle.color;
      context.globalAlpha = particle.alpha * twinkle * 0.18;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * 3.6, 0, Math.PI * 2);
      context.fill();

      context.globalAlpha = particle.alpha * twinkle;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    }

    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  }

  function tick(time) {
    draw(time);
    if (!reducedMotion.matches) frame = requestAnimationFrame(tick);
  }

  function start() {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches) draw(0);
    else frame = requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize, { passive: true });
  reducedMotion.addEventListener("change", start);
  resize();
  start();
})();
