(() => {
  "use strict";
  const items = globalThis.VALEN_CATALOG.items;
  const byId = new Map(items.map(item => [item.id, item]));
  const favoritesKey = "our-valenversary-product-lab-shortlist-v1";
  let saved = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    if (Array.isArray(raw)) saved = new Set(raw.filter(id => byId.has(id)));
  } catch { /* Review works even with storage disabled. */ }
  const state = {type: "all", collection: "all", tone: "all", review: "picks", onlySaved: false};
  const catalog = document.getElementById("catalog");
  const collectionFilter = document.getElementById("collection-filter");
  const toneFilter = document.getElementById("tone");
  const reviewFilter = document.getElementById("review-filter");
  const statusOf = item => item.ownerReview?.status || "unreviewed";
  const rank = {approved:0,"art-review":1,"style-review":1,keep:2,priority:3,explore:4,unreviewed:5,defer:6};
  const reviewLabels = {approved:"Approved design","art-review":"Artwork for review","style-review":"Choose a style",keep:"Keep concept",priority:"Priority",explore:"Placeholder",defer:"Lower priority",unreviewed:"Placeholder"};
  const shortlist = document.getElementById("shortlist");
  const exportButton = document.getElementById("export");
  const openCards = new Set();
  const previewStyles = new Map();
  const variantKey = "our-valenversary-product-lab-preview-style-v1";
  try {
    const raw = JSON.parse(localStorage.getItem(variantKey) || "{}");
    for (const item of items) if (item.variants?.some(v => v.id === raw[item.id])) previewStyles.set(item.id, raw[item.id]);
  } catch {}
  const selectedVariant = item => item.variants?.find(v => v.id === previewStyles.get(item.id)) || item.variants?.[0];
  const labels = {shirts:"Matching shirts",cards:"Greeting card",gifts:"Personalized gift"};
  const el = (tag, cls, value) => {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (value !== undefined) element.textContent = value;
    return element;
  };
  for (const collection of new Set(items.map(item => item.collection))) {
    const option = el("option", "", collection);
    option.value = collection;
    collectionFilter.append(option);
  }
  collectionFilter.value = state.collection;
  function remember() {
    try { localStorage.setItem(favoritesKey, JSON.stringify([...saved])); } catch {}
    document.getElementById("saved-count").textContent = String(saved.size);
    shortlist.setAttribute("aria-pressed", String(state.onlySaved));
    exportButton.disabled = !saved.size;
  }
  function makeArt(item) {
    const art = el("div", "art " + item.style);
    const visual = selectedVariant(item)?.mockup || item.mockup;
    if (visual && !(item.type === "cards" && openCards.has(item.id))) {
      const picture = el("img", "concept-photo");
      picture.src = "./" + visual;
      picture.alt = "";
      picture.loading = "lazy";
      art.classList.add("has-mockup");
      if (item.mockupLayout === "wide-pair") art.classList.add("wide-pair");
      art.append(picture);
    } else if (item.type === "shirts") {
      const pair = el("div", "shirt-pair");
      for (const text of [item.front, item.partner]) {
        const shirt = el("div", "shirt");
        shirt.append(el("div", "shirt-copy", text));
        pair.append(shirt);
      }
      art.append(pair);
    } else if (item.type === "cards") {
      const open = openCards.has(item.id);
      const card = el("div", "greeting" + (open ? " is-open" : ""));
      if (open) card.append(el("div", "inside-copy", item.inside));
      else card.append(el("span", "card-motif", "♡"), el("div", "card-front", item.front), el("span", "card-motif", "—"));
      art.append(card);
    } else {
      const gift = el("div", "gifting " + item.shape);
      gift.append(el("strong", "", item.front), el("small", "", item.inside));
      art.append(gift);
    }
    art.setAttribute("aria-hidden", "true");
    return art;
  }
  function renderCard(item) {
    const article = el("article", "concept");
    article.dataset.id = item.id;
    const art = makeArt(item);
    article.append(art);
    const body = el("div", "body");
    body.append(el("p", "kind", item.collection + " · " + labels[item.type] + (item.mockup ? " · Illustrated concept" : "") + (item.revisionReview === "pending" ? " · Approved original; revision for review" : reviewLabels[statusOf(item)] ? " · " + reviewLabels[statusOf(item)] : "")));
    const nameRow = el("div", "name-row");
    nameRow.append(el("h3", "", item.name));
    const heart = el("button", "favorite", saved.has(item.id) ? "♥" : "♡");
    heart.type = "button";
    heart.setAttribute("aria-label", "Shortlist " + item.name);
    heart.setAttribute("aria-pressed", String(saved.has(item.id)));
    heart.addEventListener("click", () => {
      if (saved.has(item.id)) saved.delete(item.id); else saved.add(item.id);
      heart.textContent = saved.has(item.id) ? "♥" : "♡";
      heart.setAttribute("aria-pressed", String(saved.has(item.id)));
      remember();
      if (state.onlySaved && !saved.has(item.id)) { render(); shortlist.focus(); }
    });
    nameRow.append(heart); body.append(nameRow);
    const copy = el("p", "copy");
    const actualCopy = () => item.type === "shirts" ? "Shirt A: " + item.front.replaceAll("\n"," ") + "\nShirt B: " + item.partner.replaceAll("\n"," ") :
      item.type === "cards" ? (openCards.has(item.id) ? "Inside: " + item.inside : "Front: " + item.front.replaceAll("\n"," ")) : item.front.replaceAll("\n"," ") + " · " + item.inside;
    copy.textContent = actualCopy();
    body.append(copy);
    if (item.variants?.length) {
      const choice = el("div","variant-controls");
      const label = el("p","description","Compare artwork:");
      const group = el("div","variant-buttons");
      group.setAttribute("role","group");
      group.setAttribute("aria-label","Choose a preview style for " + item.name);
      const description = el("p","description",selectedVariant(item).description);
      const full = el("a","text-link","View full-size preview ↗");
      full.href = "./" + selectedVariant(item).mockup;
      full.target = "_blank";
      full.rel = "noopener";
      for (const variant of item.variants) {
        const button = el("button","variant-button",variant.name);
        button.type = "button";
        button.setAttribute("aria-pressed",String(selectedVariant(item).id === variant.id));
        button.addEventListener("click",() => {
          previewStyles.set(item.id,variant.id);
          try { localStorage.setItem(variantKey,JSON.stringify(Object.fromEntries(previewStyles))); } catch {}
          group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed",String(b === button)));
          description.textContent = variant.description;
          full.href = "./" + variant.mockup;
          if (openCards.has(item.id)) {
            openCards.delete(item.id);
            copy.textContent = actualCopy();
            const toggle = article.querySelector("[data-card-toggle]");
            if (toggle) {
              toggle.textContent = "Open card →";
              toggle.setAttribute("aria-expanded","false");
              toggle.setAttribute("aria-label","Open " + item.name);
            }
          }
          article.firstElementChild.replaceWith(makeArt(item));
        });
        group.append(button);
      }
      choice.append(label,group,description,full);
      body.append(choice);
    }
    if (item.type === "cards") {
      const toggle = el("button", "text-link", openCards.has(item.id) ? "Show front ←" : "Open card →");
      toggle.type = "button";
      toggle.dataset.cardToggle = "true";
      toggle.setAttribute("aria-label", (openCards.has(item.id) ? "Show front of " : "Open ") + item.name);
      toggle.setAttribute("aria-expanded", String(openCards.has(item.id)));
      toggle.addEventListener("click", () => {
        if (openCards.has(item.id)) openCards.delete(item.id); else openCards.add(item.id);
        const updated = makeArt(item);
        article.firstElementChild.replaceWith(updated);
        copy.textContent = actualCopy();
        toggle.textContent = openCards.has(item.id) ? "Show front ←" : "Open card →";
        toggle.setAttribute("aria-label", (openCards.has(item.id) ? "Show front of " : "Open ") + item.name);
        toggle.setAttribute("aria-expanded", String(openCards.has(item.id)));
      });
      body.append(toggle);
    }
    const detail = el("details","design-note");
    detail.append(el("summary","","Artwork direction"), el("p","description",item.artDirection), el("p", "description", item.format));
    if (item.ownerReview?.note) detail.append(el("p","description","Owner feedback: " + item.ownerReview.note));
    body.append(detail);
    article.append(body);
    return article;
  }
  function render() {
    const result = items.filter(item =>
      (!state.onlySaved || saved.has(item.id)) &&
      (state.type === "all" || item.type === state.type) &&
      (state.collection === "all" || item.collection === state.collection) &&
      (state.tone === "all" || item.tone === state.tone) &&
      (state.review === "all" || (state.review === "picks" ? ["approved","art-review","style-review","keep","priority","explore"].includes(statusOf(item)) : state.review === statusOf(item))));
    const ranked = result.sort((a,b) => rank[statusOf(a)] - rank[statusOf(b)] || Number(Boolean(b.mockup)) - Number(Boolean(a.mockup)) || Number(b.collection === "Valenversary Originals") - Number(a.collection === "Valenversary Originals"));
    document.getElementById("result-count").textContent = ranked.length + (ranked.length === 1 ? " concept" : " concepts") + (state.onlySaved ? " shortlisted" : "");
    catalog.replaceChildren(...ranked.map(renderCard));
    if (!ranked.length) catalog.append(el("p","empty","No concepts match your filters. Try another collection or tone."));
    document.querySelectorAll("[data-type]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.type === state.type)));
    collectionFilter.value = state.collection;
    toneFilter.value = state.tone;
    reviewFilter.value = state.review;
    remember();
  }
  document.querySelectorAll("[data-type]").forEach(button => button.addEventListener("click", () => { state.type = button.dataset.type; render(); }));
  collectionFilter.addEventListener("change", () => { state.collection = collectionFilter.value; render(); });
  toneFilter.addEventListener("change", () => { state.tone = toneFilter.value; render(); });
  reviewFilter.addEventListener("change", () => { state.review = reviewFilter.value; render(); });
  shortlist.addEventListener("click", () => {
    state.onlySaved = !state.onlySaved;
    if (state.onlySaved) {state.type = "all"; state.collection = "all"; state.tone = "all"; state.review = "all";}
    render();
    document.getElementById("collection").scrollIntoView({block:"start"});
  });
  document.querySelectorAll("[data-feature]").forEach(button => button.addEventListener("click", () => {
    state.type = button.dataset.feature === "shirt" ? "shirts" : "cards";
    state.collection = "all"; state.tone = "all"; state.review = "picks"; state.onlySaved = false;
    render();
    document.getElementById("collection").scrollIntoView({block:"start"});
  }));
  exportButton.addEventListener("click", () => {
    if (!saved.size) return;
    const blob = new Blob([JSON.stringify({version: 1, brand:"Our Valenversary", selected: items.filter(i => saved.has(i.id)).map(i => ({...i,...(i.variants ? {previewStyle:selectedVariant(i)?.id} : {})}))}, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = el("a");
    link.href = url; link.download = "valenversary-shortlist.json"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  render();
})();