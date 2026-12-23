/* Webcraft social links — edit these five URLs once and every public page updates. */
window.WEBCRAFT_SOCIAL_LINKS = {
  instagram: "", // https://www.instagram.com/yourhandle/
  facebook: "",  // https://www.facebook.com/yourpage/
  x: "",         // https://x.com/yourhandle
  youtube: "",   // https://www.youtube.com/@yourchannel
  github: ""     // https://github.com/yourusername
};

document.addEventListener("DOMContentLoaded", () => {
  const links = window.WEBCRAFT_SOCIAL_LINKS || {};
  document.querySelectorAll("[data-social]").forEach(link => {
    const key = link.dataset.social;
    link.hidden = false;
    const url = String(links[key] || "").trim();
    if (!url) {
      link.style.display = "none";
      return;
    }
    link.href = url;
    link.hidden = false;
  });
});
