async function initializeTranslations() {
  const translationUrl = document.body.dataset.translations;
  if (!translationUrl) {
    throw new Error("Missing data-translations URL on the page body.");
  }

  const response = await fetch(translationUrl);
  if (!response.ok) {
    throw new Error(`Could not load translations from ${translationUrl}: ${response.status}`);
  }

  const translations = await response.json();
  const applyLanguage = language => {
    const dictionary = translations[language];
    if (!dictionary) {
      throw new Error(`Unsupported language: ${language}`);
    }

    const translate = key => {
      const value = dictionary[key];
      if (value === undefined) {
        throw new Error(`Missing ${language} translation for "${key}"`);
      }
      return value;
    };

    document.documentElement.lang = language;
    document.title = translate("title");

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.content = translate("description");
    }

    const openGraphTitle = document.querySelector('meta[property="og:title"]');
    if (openGraphTitle) {
      openGraphTitle.content = translate("title");
    }

    const openGraphDescription = document.querySelector('meta[property="og:description"]');
    if (openGraphDescription) {
      openGraphDescription.content = translate("description");
    }

    document.querySelectorAll("[data-translation]").forEach(element => {
      element.textContent = translate(element.dataset.translation);
    });
    document.querySelectorAll("[data-translation-aria-label]").forEach(element => {
      element.setAttribute("aria-label", translate(element.dataset.translationAriaLabel));
    });
    document.querySelectorAll("[data-translation-href]").forEach(element => {
      element.href = translate(element.dataset.translationHref);
    });
    document.querySelectorAll("[data-language]").forEach(button => {
      if (button instanceof HTMLAnchorElement) {
        if (button.dataset.language === language) {
          button.setAttribute("aria-current", "page");
        } else {
          button.removeAttribute("aria-current");
        }
      } else {
        button.setAttribute("aria-pressed", String(button.dataset.language === language));
      }
    });
  };

  document.querySelectorAll("[data-language]").forEach(button => {
    button.addEventListener("click", () => applyLanguage(button.dataset.language));
  });

  applyLanguage(document.documentElement.lang);
}

initializeTranslations().catch(error => {
  console.error("Could not initialize page translations.", error);
});
