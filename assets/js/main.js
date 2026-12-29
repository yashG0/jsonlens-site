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

  // Close mobile menu after navigating via an anchor link.
  const mobileMenu = document.querySelector(".mobile-menu");
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.open = false;
      });
    });
  }
})();
