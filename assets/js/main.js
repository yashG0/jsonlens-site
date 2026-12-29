(() => {
  "use strict";

  const root = document.documentElement;
  const switcher = document.getElementById("theme-switch");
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
    if (switcher) {
      switcher.querySelectorAll(".theme-btn").forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          String(btn.getAttribute("data-theme-value") === mode)
        );
      });
    }
    return mode;
  }

  // Restore saved preference before revealing the JS-only switch.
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

  if (switcher) {
    switcher.hidden = false;
    switcher.querySelectorAll(".theme-btn").forEach((btn) => {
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
  }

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

  // Highlight active section link in primary navigation.
  const navLinks = Array.from(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );
  if (navLinks.length && "IntersectionObserver" in window) {
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (!visible.length) return;
        const id = `#${visible[0].target.id}`;
        navLinks.forEach((a) => {
          if (a.getAttribute("href") === id) {
            a.setAttribute("aria-current", "true");
          } else {
            a.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0.1, 0.4] }
    );
    sections.forEach((s) => observer.observe(s));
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
})();
