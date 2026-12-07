/* =========================================================
   Abdullah Samir Zahran — portfolio interactions
   ========================================================= */
(function () {
  "use strict";

  const doc = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Theme ---------- */
  const themeBtn = $("#themeBtn");
  const stored = localStorage.getItem("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const initial = stored || (prefersLight ? "light" : "dark");

  function applyTheme(theme) {
    doc.setAttribute("data-theme", theme);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(theme === "light"));
      themeBtn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
  }
  applyTheme(initial);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = doc.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      localStorage.setItem("theme", next);
    });
  }

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const progress = $("#progress");
  const burger = $("#burger");
  const navLinks = $("#navLinks");

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        navLinks.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", (e) => {
      if (!navLinks.classList.contains("open")) return;
      if (e.target.closest("#navLinks") || e.target.closest("#burger")) return;
      navLinks.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- Active section ---------- */
  const sections = $$("main section[id]");
  const linkMap = new Map();
  $$("#navLinks a").forEach((a) => linkMap.set(a.getAttribute("href").slice(1), a));

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          linkMap.forEach((a) => a.classList.remove("is-active"));
          const link = linkMap.get(entry.target.id);
          if (link) link.classList.add("is-active");
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Reveal ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Typing ---------- */
  const typedEl = $("#typed");
  const roles = [
    "AI Engineer",
    "Data Engineer",
    "LLM & RAG Builder",
    "MLOps Practitioner",
  ];
  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const tick = () => {
        const word = roles[roleIndex];
        typedEl.textContent = word.slice(0, charIndex);

        let delay = deleting ? 45 : 85;
        if (!deleting && charIndex === word.length) {
          deleting = true;
          delay = 1600;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          delay = 320;
        } else {
          charIndex += deleting ? -1 : 1;
        }
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  /* ---------- Project filters ---------- */
  const filters = $$(".filter");
  const projects = $$(".project");
  const empty = $("#gridEmpty");

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      const cat = btn.dataset.filter;
      let visible = 0;
      projects.forEach((card) => {
        const show = cat === "all" || card.dataset.cat === cat;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          visible++;
          card.classList.add("is-visible");
        }
      });
      if (empty) empty.hidden = visible !== 0;
    });
  });

  /* ---------- Copy email ---------- */
  const copyBtn = $("#copyEmail");
  const toast = $("#toast");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
      } catch (err) {
        const temp = document.createElement("textarea");
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      if (toast) {
        toast.textContent = "Email copied — " + email;
        toast.classList.add("show");
        clearTimeout(copyBtn._toastTimer);
        copyBtn._toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
      }
    });
  }

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Portrait tilt + chips parallax ---------- */
  const portrait = $("#portraitCard");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (portrait && canHover && !reduceMotion) {
    const chips = $$("[data-parallax]");
    let raf = 0;
    let targetX = 0;
    let targetY = 0;

    const render = () => {
      raf = 0;
      portrait.style.transform = `perspective(900px) rotateX(${(-targetY * 6).toFixed(2)}deg) rotateY(${(targetX * 8).toFixed(2)}deg)`;
      chips.forEach((chip) => {
        const depth = parseFloat(chip.dataset.parallax) || 0.05;
        chip.style.transform = `translate3d(${(targetX * depth * 220).toFixed(1)}px, ${(targetY * depth * 220).toFixed(1)}px, 0)`;
      });
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        const rect = portrait.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        targetX = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width * 1.2)));
        targetY = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height * 1.2)));
        if (!raf) raf = requestAnimationFrame(render);
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = requestAnimationFrame(render);
    });
  }

  /* ---------- Particle network ---------- */
  const canvas = $("#net");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let points = [];
    let mouse = { x: -9999, y: -9999 };
    let frame = 0;

    const isLight = () => doc.getAttribute("data-theme") === "light";

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(90, Math.max(26, Math.floor((width * height) / 22000)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
      }));
    };

    const draw = () => {
      frame = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, width, height);

      const light = isLight();
      const dotColor = light ? "0, 137, 173" : "0, 229, 255";
      const lineColor = light ? "0, 120, 140" : "0, 229, 255";

      for (const p of points) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
      }

      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 140) continue;
          ctx.strokeStyle = `rgba(${lineColor}, ${(1 - dist / 140) * 0.16})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 170) {
          ctx.strokeStyle = `rgba(${lineColor}, ${(1 - mdist / 170) * 0.22})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(${dotColor}, 0.55)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener("pointerleave", () => { mouse.x = -9999; mouse.y = -9999; });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        draw();
      }
    });

    resize();
    draw();
  }
})();
