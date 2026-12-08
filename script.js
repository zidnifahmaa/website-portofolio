/* =========================================================
   Cashieryn Portfolio Interactive Mechanics
   - Theme toggle (Light / Dark)
   - Screen Gallery category filters
   - Lightbox preview with zoom & drag pan
   ========================================================= */

(function () {
  // 1. Theme Toggle
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");

  function syncThemeLabel() {
    const cur = root.getAttribute("data-theme") || "light";
    if (themeLabel) {
      themeLabel.textContent = cur === "light" ? "DARK" : "LIGHT";
    }
  }

  const savedTheme = localStorage.getItem("cashieryn-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  syncThemeLabel();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const cur = root.getAttribute("data-theme") || "light";
      const next = cur === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("cashieryn-theme", next);
      syncThemeLabel();
    });
  }

  // 2. Gallery Category Filter
  const filterButtons = Array.from(document.querySelectorAll(".filter-chip[data-filter]"));
  const screenCards = Array.from(document.querySelectorAll("#screen-gallery .grid-cell[data-category]"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });

      screenCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        const visible = filter === "all" || cat === filter;
        card.style.display = visible ? "" : "none";
      });
    });
  });

  // 3. Lightbox Modal with Zoom & Pan
  const lightbox = document.getElementById("lightbox");
  const lbStage = document.getElementById("lightbox-stage");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbPct = document.getElementById("lightbox-zoom-pct");
  const btnIn = document.getElementById("lightbox-zoom-in");
  const btnOut = document.getElementById("lightbox-zoom-out");
  const btnReset = document.getElementById("lightbox-reset");
  const btnClose = document.getElementById("lightbox-close");

  const triggers = Array.from(document.querySelectorAll("[data-lightbox]"));
  let currentIndex = -1;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let baseW = 600;
  let baseH = 400;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  function computeBaseSize() {
    if (!lbStage || !lbImg) return;
    const rect = lbStage.getBoundingClientRect();
    const maxW = Math.max(240, rect.width - 48);
    const maxH = Math.max(200, rect.height - 48);
    const natW = lbImg.naturalWidth || 1200;
    const natH = lbImg.naturalHeight || 720;
    const scale = Math.min(maxW / natW, maxH / natH, 1.5);
    baseW = Math.round(natW * scale);
    baseH = Math.round(natH * scale);
  }

  function applyTransform() {
    if (!lbImg || !lbPct) return;
    lbImg.style.width = `${Math.round(baseW * zoom)}px`;
    lbImg.style.height = `${Math.round(baseH * zoom)}px`;
    lbImg.style.transform = `translate3d(${panX}px, ${panY}px, 0)`;
    lbPct.textContent = `${Math.round(zoom * 100)}%`;
  }

  function resetZoom() {
    zoom = 1;
    panX = 0;
    panY = 0;
    computeBaseSize();
    applyTransform();
  }

  function openLightbox(index) {
    if (!lightbox || !lbImg || index < 0 || index >= triggers.length) return;
    currentIndex = index;
    const el = triggers[index];
    const src = el.getAttribute("data-lightbox");
    const caption = el.getAttribute("data-caption") || "";
    if (!src) return;

    lbImg.onload = () => {
      resetZoom();
    };
    lbImg.src = src;
    lbImg.alt = caption;
    if (lbCaption) lbCaption.textContent = caption;

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lbImg.complete) {
      resetZoom();
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    currentIndex = -1;
  }

  function stepZoom(factor) {
    zoom = Math.min(4, Math.max(0.5, zoom * factor));
    applyTransform();
  }

  triggers.forEach((el, idx) => {
    el.addEventListener("click", () => openLightbox(idx));
  });

  if (btnIn) btnIn.addEventListener("click", () => stepZoom(1.3));
  if (btnOut) btnOut.addEventListener("click", () => stepZoom(1 / 1.3));
  if (btnReset) btnReset.addEventListener("click", resetZoom);
  if (btnClose) btnClose.addEventListener("click", closeLightbox);

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  if (lbStage) {
    lbStage.addEventListener("wheel", (e) => {
      e.preventDefault();
      stepZoom(e.deltaY < 0 ? 1.14 : 1 / 1.14);
    }, { passive: false });

    lbStage.addEventListener("dblclick", () => {
      if (zoom > 1.2) {
        resetZoom();
      } else {
        zoom = 2.2;
        applyTransform();
      }
    });

    lbStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      lbStage.classList.add("is-dragging");
      lbStage.setPointerCapture(e.pointerId);
    });

    lbStage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      applyTransform();
    });

    lbStage.addEventListener("pointerup", () => {
      dragging = false;
      lbStage.classList.remove("is-dragging");
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") openLightbox((currentIndex + 1) % triggers.length);
    if (e.key === "ArrowLeft") openLightbox((currentIndex - 1 + triggers.length) % triggers.length);
  });

  window.addEventListener("resize", () => {
    if (lightbox && !lightbox.hidden) {
      computeBaseSize();
      applyTransform();
    }
  });
})();
