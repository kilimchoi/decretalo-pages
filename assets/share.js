(() => {
  const API_BASE_URL = "https://decretalo-api.onrender.com";
  const CREATION_ID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const translations = {
    es: {
      skip: "Saltar al contenido",
      eyebrow: "CREACIÓN DE LA COMUNIDAD",
      title: "Escucha esta afirmación",
      subtitle: "Un audio de afirmaciones compartido desde Decrétalo.",
      playerLabel: "Reproductor del audio de afirmaciones",
      audioLabel: "Audio de afirmaciones compartido",
      audioKicker: "AFIRMACIONES",
      loading: "Preparando el audio…",
      unavailableTitle: "Este audio ya no está disponible",
      unavailableBody:
        "Es posible que su creador lo haya hecho privado o eliminado.",
      ctaLabel: "App Decrétalo",
      ctaTitle: "Crea tu propio audio de afirmaciones",
      ctaBody:
        "Descarga Decrétalo para crear afirmaciones con tu voz o una voz con IA y compartirlas.",
      ctaButton: "Descargar la app",
      privacy: "Privacidad",
      support: "Soporte",
      pageTitle: "Audio de afirmaciones compartido | Decrétalo",
      pageDescription:
        "Escucha un audio de afirmaciones compartido desde la comunidad de Decrétalo.",
    },
    en: {
      skip: "Skip to content",
      eyebrow: "COMMUNITY CREATION",
      title: "Listen to this affirmation",
      subtitle: "An affirmation audio shared from Decrétalo.",
      playerLabel: "Affirmation audio player",
      audioLabel: "Shared affirmation audio",
      audioKicker: "AFFIRMATIONS",
      loading: "Preparing the audio…",
      unavailableTitle: "This audio is no longer available",
      unavailableBody: "Its creator may have made it private or deleted it.",
      ctaLabel: "Decrétalo app",
      ctaTitle: "Create your own affirmation audio",
      ctaBody:
        "Download Decrétalo to create affirmations with your voice or an AI voice and share them.",
      ctaButton: "Download the app",
      privacy: "Privacy",
      support: "Support",
      pageTitle: "Shared affirmation audio | Decrétalo",
      pageDescription:
        "Listen to an affirmation audio shared from the Decrétalo community.",
    },
  };

  const requestedLanguage = new URLSearchParams(window.location.search).get(
    "lang"
  );
  const language =
    requestedLanguage === "en" || requestedLanguage === "es"
      ? requestedLanguage
      : navigator.language.toLowerCase().startsWith("en")
      ? "en"
      : "es";
  const copy = translations[language];

  document.documentElement.lang = language;
  document.title = copy.pageTitle;
  document
    .querySelector('meta[name="description"]')
    .setAttribute("content", copy.pageDescription);
  document
    .querySelector('meta[property="og:title"]')
    .setAttribute("content", copy.pageTitle);
  document
    .querySelector('meta[property="og:description"]')
    .setAttribute("content", copy.pageDescription);
  document.querySelectorAll("[data-copy]").forEach((node) => {
    const key = node.dataset.copy;
    if (copy[key]) {
      node.textContent = copy[key];
    }
  });
  document.querySelectorAll("[data-copy-aria-label]").forEach((node) => {
    const key = node.dataset.copyAriaLabel;
    if (copy[key]) {
      node.setAttribute("aria-label", copy[key]);
    }
  });

  const downloadLink = document.querySelector("[data-download-link]");
  if (downloadLink && language === "en") {
    downloadLink.href = "../download/";
    document.querySelector("[data-privacy-link]").href = "../en/privacy/";
    document.querySelector("[data-support-link]").href = "../en/support/";
  }

  const audio = document.querySelector("[data-shared-audio]");
  const audioCard = document.querySelector(".audio-card");
  const audioStage = document.querySelector("[data-audio-stage]");
  const loading = document.querySelector("[data-audio-loading]");
  const error = document.querySelector("[data-audio-error]");
  const creationId = new URLSearchParams(window.location.search)
    .get("id")
    ?.trim();

  const showUnavailable = () => {
    audioCard.classList.add("is-unavailable");
    audioStage.classList.add("is-unavailable");
    loading.hidden = true;
    error.hidden = false;
    audio.removeAttribute("src");
    audio.load();
  };

  if (!creationId || !CREATION_ID_PATTERN.test(creationId)) {
    showUnavailable();
    return;
  }

  const mediaUrl = `${API_BASE_URL}/api/community/creations/${encodeURIComponent(
    creationId
  )}/share`;
  audio.addEventListener(
    "loadedmetadata",
    () => {
      loading.hidden = true;
    },
    { once: true }
  );
  audio.addEventListener("error", showUnavailable, { once: true });
  audio.src = mediaUrl;
})();
