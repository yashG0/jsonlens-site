(() => {
  "use strict";

  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const status = document.getElementById("live-status");

  // Restore saved theme choice if present.
  try {
    const saved = localStorage.getItem("jsonlens-theme");
    if (saved === "light" || saved === "dark") {
      root.setAttribute("data-theme", saved);
    }
  } catch {
    // Storage may be unavailable in strict privacy modes.
  }

  function currentTheme() {
    const explicit = root.getAttribute("data-theme");
    if (explicit === "light" || explicit === "dark") {
      return explicit;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function announce(message) {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(() => {
      status.textContent = message;
    }, 20);
  }

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("jsonlens-theme", next);
      } catch {
        // Ignore storage errors.
      }
      toggle.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} theme`);
      announce(`Switched to ${next} theme.`);
    });
  }

  // Enable copy buttons progressively.
  const copyButtons = document.querySelectorAll(".copy-btn[data-copy]");
  copyButtons.forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      const original = btn.textContent;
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
        btn.textContent = "Copied";
        announce("Copied to clipboard.");
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        btn.textContent = "Failed";
        announce("Could not copy automatically.");
        window.setTimeout(() => {
          btn.textContent = original;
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
