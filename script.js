/* =========================================================
   Marian Böhmer — Webdesign Landing
   Vanilla JS only. No framework. Animations = single-purpose,
   intersection-observer-based, fire once.
   ========================================================= */

(() => {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Sticky header shadow on scroll ---------- */
  const header = document.querySelector("[data-header]");
  let lastScrolled = false;
  const onScroll = () => {
    const scrolled = window.scrollY > 8;
    if (scrolled !== lastScrolled && header) {
      header.classList.toggle("is-scrolled", scrolled);
      lastScrolled = scrolled;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Reveal-on-view ---------- */
  // single observer, fires once per element, varied targets.
  // No "fade-up cascade" across whole sections — only specific
  // editorial elements get this.
  const revealTargets = [
    ".hero-title",
    ".problem-item",
    ".prinzipien-item",
    ".ueber-sign",
    ".reveal",
  ];

  const els = revealTargets.flatMap(sel =>
    Array.from(document.querySelectorAll(sel))
  );

  if (prefersReducedMotion) {
    els.forEach(el => el.classList.add("is-revealed"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
    );
    els.forEach(el => io.observe(el));
  } else {
    els.forEach(el => el.classList.add("is-revealed"));
  }

  /* ---------- 3. Hero photo subtle parallax ---------- */
  const heroPhoto = document.querySelector(".hero-photo img");
  if (heroPhoto && !prefersReducedMotion) {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = Math.min(window.scrollY * 0.08, 32);
      heroPhoto.style.transform = `translate3d(0, ${y}px, 0) scale(1.04)`;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!raf) raf = requestAnimationFrame(update);
      },
      { passive: true }
    );
  }

  /* ---------- 4. Today date in hero card ---------- */
  const todayEl = document.querySelector("[data-today]");
  if (todayEl) {
    const months = [
      "Januar","Februar","März","April","Mai","Juni",
      "Juli","August","September","Oktober","November","Dezember"
    ];
    const d = new Date();
    todayEl.textContent = `${d.getDate()}. ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  /* ---------- 5. Marquee duplicate (seamless loop) ---------- */
  const marqueeTrack = document.querySelector(".hero-marquee-track");
  if (marqueeTrack) {
    const clone = marqueeTrack.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    // we want both tracks inside a single moving container — easier:
    // duplicate children into the same track so 50% translateX loops cleanly.
    Array.from(clone.children).forEach(child => {
      const c = child.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      marqueeTrack.appendChild(c);
    });
  }

  /* ---------- 6. Form: simple client-side validation feedback ---------- */
  const form = document.querySelector(".kontakt-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const required = form.querySelectorAll("[required]");
      let firstInvalid = null;
      required.forEach(field => {
        const valid =
          field.type === "checkbox" ? field.checked : field.value.trim() !== "";
        field.style.borderColor = valid ? "" : "var(--accent)";
        if (!valid && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      // placeholder submit behavior — user replaces with real endpoint later.
      const btn = form.querySelector("button[type=submit]");
      if (btn) {
        const originalLabel = btn.querySelector("span")?.textContent;
        btn.querySelector("span").textContent = "Anfrage gesendet ✓";
        btn.disabled = true;
        setTimeout(() => {
          if (originalLabel) btn.querySelector("span").textContent = originalLabel;
          btn.disabled = false;
          form.reset();
        }, 2400);
      }
    });

    // clear error border on input
    form.querySelectorAll("input, textarea").forEach(field => {
      field.addEventListener("input", () => {
        field.style.borderColor = "";
      });
    });
  }

  /* ---------- 7. Smooth-scroll offset for sticky header ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", e => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  /* ---------- 8. Cookie consent banner ----------
     Stores consent in localStorage. Marketing scripts (Google Ads) only
     load if user consented. The banner injects itself so all pages share
     the same source of truth — single component, no HTML duplication. */
  const CONSENT_KEY = "mb_consent_v1";

  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
  }
  function setConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch {}
  }

  function loadMarketingScripts() {
    // Placeholder — wire up Google Ads / Meta Pixel here once accounts exist.
    // Example pattern:
    //   const s = document.createElement("script");
    //   s.async = true;
    //   s.src = "https://www.googletagmanager.com/gtag/js?id=AW-XXXXXXXXX";
    //   document.head.appendChild(s);
    if (window.__mb_marketingLoaded) return;
    window.__mb_marketingLoaded = true;
  }

  function injectCookieBanner() {
    if (document.querySelector(".cookie-banner")) return;
    const wrap = document.createElement("aside");
    wrap.className = "cookie-banner";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-live", "polite");
    wrap.setAttribute("aria-label", "Cookie-Einstellungen");
    wrap.innerHTML = `
      <p class="cookie-banner-title">Cookies &amp; Datenschutz</p>
      <p>
        Diese Website nutzt technisch notwendige Cookies, damit die Seite funktioniert.
        Mit Ihrer Einwilligung verwende ich zusätzlich Marketing-Cookies (Google Ads),
        um den Erfolg meiner Anzeigen zu messen. Details in der
        <a href="datenschutz.html">Datenschutzerklärung</a>.
      </p>
      <div class="cookie-banner-actions">
        <button type="button" class="btn btn--primary btn--sm" data-cc="all">
          Alle akzeptieren
        </button>
        <button type="button" class="btn btn--ghost btn--sm" data-cc="essential">
          Nur notwendige
        </button>
      </div>
    `;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.setAttribute("data-visible", "true"));

    wrap.addEventListener("click", e => {
      const btn = e.target.closest("[data-cc]");
      if (!btn) return;
      const choice = btn.getAttribute("data-cc");
      setConsent(choice);
      wrap.removeAttribute("data-visible");
      setTimeout(() => wrap.remove(), 500);
      if (choice === "all") loadMarketingScripts();
    });
  }

  const stored = getConsent();
  if (stored === "all") {
    loadMarketingScripts();
  } else if (stored !== "essential") {
    // first visit — show banner after a short delay so initial paint is clean
    setTimeout(injectCookieBanner, 800);
  }

  // Expose a manual trigger (used in datenschutz.html "Einstellungen ändern" link if added later)
  window.MBCookies = {
    open: injectCookieBanner,
    reset: () => {
      try { localStorage.removeItem(CONSENT_KEY); } catch {}
      injectCookieBanner();
    },
  };

})();
