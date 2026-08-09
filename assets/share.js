(() => {
  const API_BASE_URL = "https://decretalo-api.onrender.com";
  const CREATION_ID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const translations = {
    es: {
      skip: "Saltar al contenido",
      eyebrow: "CREACIÓN DE LA COMUNIDAD",
      title: "Escucha esta afirmación",
      subtitle: "Una creación subliminal compartida desde Decrétalo.",
      playerLabel: "Reproductor del video subliminal",
      videoLabel: "Video subliminal compartido",
      loading: "Preparando tu video…",
      unavailableTitle: "Este video ya no está disponible",
      unavailableBody:
        "Es posible que su creador lo haya hecho privado o eliminado.",
      ctaLabel: "App Decrétalo",
      ctaTitle: "Crea tu propio subliminal",
      ctaBody:
        "Descarga Decrétalo para grabar tus afirmaciones con tu voz y compartirlas.",
      ctaButton: "Descargar la app",
      privacy: "Privacidad",
      support: "Soporte",
      pageTitle: "Subliminal compartido | Decrétalo",
      pageDescription:
        "Escucha una creación subliminal compartida desde la comunidad de Decrétalo.",
    },
    en: {
      skip: "Skip to content",
      eyebrow: "COMMUNITY CREATION",
      title: "Listen to this affirmation",
      subtitle: "A subliminal creation shared from Decrétalo.",
      playerLabel: "Subliminal video player",
      videoLabel: "Shared subliminal video",
      loading: "Preparing your video…",
      unavailableTitle: "This video is no longer available",
      unavailableBody: "Its creator may have made it private or deleted it.",
      ctaLabel: "Decrétalo app",
      ctaTitle: "Create your own subliminal",
      ctaBody:
        "Download Decrétalo to record affirmations in your own voice and share them.",
      ctaButton: "Download the app",
      privacy: "Privacy",
      support: "Support",
      pageTitle: "Shared subliminal | Decrétalo",
      pageDescription:
        "Listen to a subliminal creation shared from the Decrétalo community.",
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

  const video = document.querySelector("[data-shared-video]");
  const videoCard = document.querySelector(".video-card");
  const videoStage = document.querySelector("[data-video-stage]");
  const loading = document.querySelector("[data-video-loading]");
  const error = document.querySelector("[data-video-error]");
  const creationId = new URLSearchParams(window.location.search)
    .get("id")
    ?.trim();

  const showUnavailable = () => {
    videoCard.classList.add("is-unavailable");
    videoStage.classList.add("is-unavailable");
    loading.hidden = true;
    error.hidden = false;
    video.removeAttribute("src");
    video.load();
  };

  if (!creationId || !CREATION_ID_PATTERN.test(creationId)) {
    showUnavailable();
    return;
  }

  const mediaUrl = `${API_BASE_URL}/api/community/creations/${encodeURIComponent(
    creationId
  )}/share`;
  video.addEventListener(
    "loadedmetadata",
    () => {
      loading.hidden = true;
    },
    { once: true }
  );
  video.addEventListener("error", showUnavailable, { once: true });
  video.src = mediaUrl;
})();
