(() => {
  const storageKey = "theme";
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const controls = [...document.querySelectorAll("[data-theme-switcher]")];
  const storedTheme = localStorage.getItem(storageKey);
  let followsSystem = storedTheme !== "dark" && storedTheme !== "light";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.dataset.theme = theme;
    root.classList.toggle("dark", isDark);

    controls.forEach(control => {
      if (control instanceof HTMLInputElement && control.type === "checkbox") {
        control.checked = isDark;
      }

      control.querySelectorAll("[data-theme-switcher-label]").forEach(label => {
        label.textContent = isDark ? "Ljust läge" : "Mörkt läge";
      });
      control.querySelectorAll("[data-theme-switcher-icon]").forEach(icon => {
        icon.textContent = isDark ? "☀️" : "🌙";
      });
      if (control instanceof HTMLButtonElement) {
        control.setAttribute("aria-pressed", String(isDark));
      }
    });

    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
  }

  function toggleTheme() {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    followsSystem = false;
    localStorage.setItem(storageKey, theme);
    applyTheme(theme);
  }

  controls.forEach(control => {
    if (control instanceof HTMLInputElement && control.type === "checkbox") {
      control.addEventListener("change", toggleTheme);
    } else {
      control.addEventListener("click", toggleTheme);
    }
  });

  applyTheme(storedTheme === "dark" || storedTheme === "light"
    ? storedTheme
    : systemTheme.matches ? "dark" : "light");

  const syncWithSystem = event => {
    if (followsSystem) {
      applyTheme(event.matches ? "dark" : "light");
    }
  };

  if (systemTheme.addEventListener) {
    systemTheme.addEventListener("change", syncWithSystem);
  } else {
    systemTheme.addListener(syncWithSystem);
  }
})();
