"use strict";
(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

  function initFilters() {
    const grid = $("#insightsGrid");
    if (!grid) return;
    const cards = $$(".insight-card", grid);
    const search = $("#insightsSearch");
    const buttons = $$(".category-filter");
    const count = $("#resultsCount");
    const empty = $("#insightsEmpty");
    let activeCategory = "all";
    const apply = () => {
      const term = (search?.value || "").trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const categoryMatch = activeCategory === "all" || card.dataset.category === activeCategory;
        const haystack = [card.dataset.title, card.dataset.description, card.dataset.category, card.dataset.tags].join(" ").toLocaleLowerCase();
        const searchMatch = !term || haystack.includes(term);
        const show = categoryMatch && searchMatch;
        card.hidden = !show;
        if (show) visible++;
      });
      if (count) count.textContent = `${visible} ${visible === 1 ? "article" : "articles"}`;
      if (empty) empty.hidden = visible !== 0;
    };
    buttons.forEach(button => button.addEventListener("click", () => {
      activeCategory = button.dataset.category || "all";
      buttons.forEach(item => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      apply();
    }));
    search?.addEventListener("input", apply);
    document.addEventListener("keydown", event => {
      if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) {
        event.preventDefault(); search?.focus();
      }
      if (event.key === "Escape" && document.activeElement === search) { search.value = ""; apply(); search.blur(); }
    });
    apply();
  }

  function initArticleTools() {
    const content = $("#articleContent");
    if (!content) return;
    const headings = $$('h2, h3', content);
    const toc = $("#articleToc");
    if (toc && headings.length) {
      const list = document.createElement("ol");
      headings.forEach((heading, index) => {
        if (!heading.id) heading.id = `article-section-${index + 1}`;
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${heading.id}`;
        link.textContent = heading.textContent.trim();
        item.appendChild(link); list.appendChild(item);
      });
      toc.replaceChildren(list);
    } else if (toc) {
      const box = $("#articleTocBox");
      if (box) box.hidden = true;
    }

    const progress = $("#readingProgress");
    const updateProgress = () => {
      if (!progress) return;
      const start = content.getBoundingClientRect().top + window.scrollY;
      const end = start + content.offsetHeight - window.innerHeight;
      const distance = Math.max(1, end - start);
      const pct = Math.max(0, Math.min(100, ((window.scrollY - start) / distance) * 100));
      progress.style.width = `${pct}%`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();

    const feedback = $("#shareFeedback");
    const announce = message => { if (feedback) feedback.textContent = message; };
    $("#shareArticle")?.addEventListener("click", async () => {
      try {
        if (navigator.share) await navigator.share({ title: document.title, url: location.href });
        else { await navigator.clipboard.writeText(location.href); announce("Article link copied."); }
      } catch (error) { if (error?.name !== "AbortError") announce("Sharing is unavailable in this browser."); }
    });
    $("#copyArticleLink")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); announce("Article link copied."); }
      catch { announce("Copy is unavailable. You can copy the URL from your browser."); }
    });
  }

  initFilters();
  initArticleTools();
})();
