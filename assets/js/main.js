(() => {
  "use strict";

  const root = document.documentElement;
  const switchers = Array.from(document.querySelectorAll("[data-theme-switch]"));
  const status = document.getElementById("live-status");

  function announce(message) {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(() => {
      status.textContent = message;
    }, 20);
  }

  function applyTheme(mode) {
    if (mode === "light" || mode === "dark") {
      root.setAttribute("data-theme", mode);
    } else {
      root.removeAttribute("data-theme");
      mode = "system";
    }
    switchers.forEach((sw) => {
      sw.querySelectorAll(".theme-btn").forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          String(btn.getAttribute("data-theme-value") === mode)
        );
      });
    });
    return mode;
  }

  // Restore saved preference before revealing the JS-only theme switchers.
  let initialMode = "system";
  try {
    const saved = localStorage.getItem("jsonlens-theme");
    if (saved === "light" || saved === "dark") {
      initialMode = saved;
    }
  } catch {
    // Storage may be unavailable in strict privacy modes.
  }
  applyTheme(initialMode);

  switchers.forEach((sw) => {
    sw.hidden = false;
    sw.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-theme-value") || "system";
        const applied = applyTheme(next);
        try {
          if (applied === "system") {
            localStorage.removeItem("jsonlens-theme");
          } else {
            localStorage.setItem("jsonlens-theme", applied);
          }
        } catch {
          // Ignore storage errors.
        }
        announce(`Theme set to ${applied}.`);
      });
    });
  });

  // Enable copy buttons progressively.
  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    btn.hidden = false;
    const labelSpan = btn.querySelector("span");
    const originalLabel = labelSpan ? labelSpan.textContent : "Copy";

    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.className = "sr-only";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
        }
        btn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = "Copied";
        announce("Copied to clipboard.");
        window.setTimeout(() => {
          btn.classList.remove("is-copied");
          if (labelSpan) labelSpan.textContent = originalLabel;
        }, 1600);
      } catch {
        if (labelSpan) labelSpan.textContent = "Failed";
        announce("Could not copy automatically.");
        window.setTimeout(() => {
          if (labelSpan) labelSpan.textContent = originalLabel;
        }, 1600);
      }
    });
  });

  // Accurate scroll-spy + instant click feedback for primary navigation.
  const navLinks = Array.from(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );
  if (navLinks.length) {
    const sections = navLinks
      .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
      .filter((item) => item.el);

    let activeId = "";
    let lockUntil = 0;

    function setActive(id) {
      if (id === activeId) return;
      activeId = id;
      navLinks.forEach((a) => {
        if (a.getAttribute("href") === id) {
          a.setAttribute("aria-current", "true");
        } else {
          a.removeAttribute("aria-current");
        }
      });
    }

    function updateFromScroll() {
      if (Date.now() < lockUntil) return;
      const offset = 110;
      let current = sections[0] ? `#${sections[0].el.id}` : "";
      for (const item of sections) {
        if (item.el.getBoundingClientRect().top <= offset) {
          current = `#${item.el.id}`;
        }
      }
      if (window.scrollY < 160) {
        current = "";
      }
      setActive(current);
    }

    navLinks.forEach((a) => {
      a.addEventListener("click", () => {
        const href = a.getAttribute("href") || "";
        setActive(href);
        lockUntil = Date.now() + 800;
      });
    });

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          updateFromScroll();
          ticking = false;
        });
      },
      { passive: true }
    );

    window.addEventListener("hashchange", () => {
      if (location.hash && navLinks.some((a) => a.getAttribute("href") === location.hash)) {
        setActive(location.hash);
      }
    });

    if (location.hash && navLinks.some((a) => a.getAttribute("href") === location.hash)) {
      setActive(location.hash);
    } else {
      updateFromScroll();
    }
  }

  // Close mobile menu after navigating via an anchor link, clicking outside, or pressing Escape.
  const mobileMenu = document.querySelector(".mobile-menu");
  if (mobileMenu) {
    const mobileToggle = mobileMenu.querySelector(".mobile-menu-toggle");
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.open = false;
      });
    });
    document.addEventListener("click", (event) => {
      if (mobileMenu.open && !mobileMenu.contains(event.target)) {
        mobileMenu.open = false;
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.open) {
        mobileMenu.open = false;
        if (mobileToggle) mobileToggle.focus();
      }
    });
  }

  // Progressive skeleton placeholder + fade-in for lazy-loaded screenshots.
  document
    .querySelectorAll(".tour-media picture img, .workflow-media picture img")
    .forEach((img) => {
      const pic = img.closest("picture");
      if (!pic || img.complete) return;

      pic.classList.add("is-loading");
      const reveal = () => {
        pic.classList.remove("is-loading");
      };
      img.addEventListener("load", reveal, { once: true });
      img.addEventListener("error", reveal, { once: true });
    });
})();
