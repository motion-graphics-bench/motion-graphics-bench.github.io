(() => {
  "use strict";

  const players = new Map();
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Scale the iframe, not its SVG, to preserve masks and fixed-width strokes.
  function fitFrame(frame) {
    if (!frame) return;
    const stage = frame.parentElement;
    const scale = Math.min(stage.clientWidth / Number(frame.width), stage.clientHeight / Number(frame.height));
    frame.style.setProperty("--canvas-scale", scale);
  }

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) fitFrame(entry.target.querySelector("iframe"));
  });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const stage = entry.target;
      if (!entry.isIntersecting || preference.matches) {
        players.get(stage)?.remove();
        players.delete(stage);
        stage.classList.remove("model-preview-loaded");
        continue;
      }
      if (players.has(stage)) continue;

      const frame = document.createElement("iframe");
      frame.className = "model-preview-frame";
      frame.width = stage.dataset.modelWidth;
      frame.height = stage.dataset.modelHeight;
      frame.src = stage.dataset.modelSrc;
      frame.title = stage.dataset.modelTitle;
      frame.setAttribute("sandbox", "allow-scripts");
      frame.setAttribute("aria-hidden", "true");
      frame.referrerPolicy = "no-referrer";
      frame.tabIndex = -1;
      frame.addEventListener("load", () => {
        if (players.get(stage) === frame) stage.classList.add("model-preview-loaded");
      }, { once: true });
      players.set(stage, frame);
      stage.append(frame);
      fitFrame(frame);
    }
  }, { rootMargin: "100px 0px", threshold: 0.01 });

  const stages = document.querySelectorAll("[data-model-src]");
  stages.forEach((stage) => {
    resizeObserver.observe(stage);
    observer.observe(stage);
  });
  document.querySelectorAll(".model-example-frame").forEach((stage) => resizeObserver.observe(stage));
  preference.addEventListener("change", () => {
    stages.forEach((stage) => {
      observer.unobserve(stage);
      observer.observe(stage);
    });
  });
})();
