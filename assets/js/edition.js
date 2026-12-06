/* Each chapter mounts one physical page. A chapter's stage replaces its sole article. */
const route = document.querySelector("#journey"),
  nav = document.querySelector("#nav"),
  menu = document.querySelector("#menu-button");
const dialog = document.querySelector("#detail"),
  dialogBody = document.querySelector("#detail-body"),
  previous = document.querySelector("#previous"),
  next = document.querySelector("#next");
const motion = matchMedia("(prefers-reduced-motion: reduce)"),
  aliases = {
    home: "c1",
    work: "c1",
    proof: "c4",
    shipped: "c2/stores-7",
    "pipeline-proof": "c4",
    "record-android-memory": "c5/memory",
    freelance: "c7",
    case: "c5",
    c3: "c2/stores-7",
    "c3/bakery": "c2/stores-7",
    "c3/bakery-ftue": "c2/stores-7",
    "c3/bakery-tools": "c5/multiresolution",
    "c4/bakery-tools": "c5/multiresolution",
    "c4/memory": "c5/memory",
    "c6/handoff": "c6",
    capsule: "c2/stores-7",
    "c3/capsule": "c2/stores-7",
    "c3/capsule-data": "c2/stores-7",
    otter: "c2/stores-7",
    "c3/otter": "c2/stores-7",
    "c3/otter-levels": "c2/stores-7",
    "c3/otter-ops": "c2/stores-7",
    "c5/neon": "c5/ecs",
    "c4/assets": "c4/gad",
    "c4/skills": "c4/other-skills",
  },
  movedLegacyAliases = new Set([
    "c3/bakery-tools",
    "c4/bakery-tools",
    "c4/memory",
    "c6/handoff",
  ]),
  legacyGameDeepLinks = {
    c3: { storeId: "bakery", stageKey: "bakery" },
    "c3/bakery": { storeId: "bakery", stageKey: "bakery" },
    "c3/bakery-ftue": { storeId: "bakery", stageKey: "bakery-ftue" },
    capsule: { storeId: "com.activeadstudio.capsulecatdefense", stageKey: "capsule" },
    "c3/capsule": { storeId: "com.activeadstudio.capsulecatdefense", stageKey: "capsule" },
    "c3/capsule-data": { storeId: "com.activeadstudio.capsulecatdefense", stageKey: "capsule-data" },
    otter: { storeId: "com.activeadstudio.otterdoku", stageKey: "otter" },
    "c3/otter": { storeId: "com.activeadstudio.otterdoku", stageKey: "otter" },
    "c3/otter-levels": { storeId: "com.activeadstudio.otterdoku", stageKey: "otter-levels" },
    "c3/otter-ops": { storeId: "com.activeadstudio.otterdoku", stageKey: "otter-ops" },
  };
const stageSelect = document.createElement("select");
stageSelect.setAttribute("aria-label", "현재 챕터의 화면 선택");
document.querySelector(".journey-controls").insertBefore(stageSelect, previous);
const screens = [],
  panels = [];
chapters.forEach((chapter, ci) => {
  const link = document.createElement("a");
  link.href = "#" + chapter.id;
  link.textContent = chapter.name;
  nav.append(link);
  const section = document.createElement("section"),
    panel = document.createElement("article");
  section.id = chapter.id;
  section.setAttribute("aria-label", chapter.name);
  panel.className = "screen";
  panel.tabIndex = -1;
  section.append(panel);
  route.append(section);
  panels[ci] = panel;
  chapter.stages.forEach((stage, si) =>
    screens.push({
      chapter,
      ci,
      si,
      stage,
      panel,
      hash: si ? chapter.id + "/" + stage.key : chapter.id,
    }),
  );
});
let active = -1,
  activeChapter = -1,
  travelling = false,
  navEpoch = 0,
  activeSheetAnimation = null,
  activeSheetPanel = null,
  stageVisualState = "open",
  pendingOnMount = null,
  galleryTimer,
  nextStore = 0,
  galleryPaused = motion.matches,
  deckTimer,
  deckAutoPaused = motion.matches,
  activeDeck = null,
  launchControl,
  closing = false,
  wheelDirection = 0,
  wheelUsed = false,
  wheelTimer;
const DECK_AUTO_DELAY = 4500;
const playedCoverVideos = new Set();
let lastTrackedScreen;
let preloadTicket = 0;
let nearbyArtwork = [];
// Warm the two neighboring sets of thumbnails without mounting another page.
function preloadNeighbors(index) {
  const ticket = ++preloadTicket;
  function load() {
    if (ticket !== preloadTicket) return;
    const sources = new Set();
    for (const state of [screens[index - 1], screens[index + 1]]) {
      if (!state) continue;
      const template = document.createElement("template");
      template.innerHTML = state.stage.body;
      for (const node of template.content.querySelectorAll("img[src],video[poster]"))
        sources.add(node.getAttribute("poster") || node.getAttribute("src"));
    }
    const previous = new Map(nearbyArtwork.map(image => [image.getAttribute("src"), image]));
    nearbyArtwork = [...sources].map(src => {
      if (previous.has(src)) return previous.get(src);
      const image = new Image();
      image.src = src;
      image.decode().catch(() => {});
      return image;
    });
  }
  if ("requestIdleCallback" in window) requestIdleCallback(load, {timeout: 250});
  else setTimeout(load, 32);
}
function campaignFromHash(hash) {
  if (!hash.startsWith("c7/")) return null;
  const key = hash.slice(3).replace(/^getrich-scenarios$/, "getrich");
  const group = campaignGroups.find(({ key: groupKey, ids }) => groupKey === key || ids.includes(key));
  return group ? { group, id: group.ids.includes(key) ? key : group.ids[0], legacyGroup: group.key === key } : null;
}
function storeGroupFromHash(hash) {
  const match = /^c2\/stores-([1-6])$/.exec(hash);
  return match ? Number(match[1]) - 1 : null;
}
function toolProcessFromHash(hash) {
  const resolved = aliases[hash] || hash;
  if (!resolved.startsWith("c4/")) return null;
  const key = resolved.slice(3);
  return window.studioToolProcessFlow?.some((step) => step.key === key) ? key : null;
}
const lookup = (id) => {
  id = aliases[id] || id;
  if (storeGroupFromHash(id) !== null) id = "c2/roles";
  if (toolProcessFromHash(id) !== null) id = "c4";
  if (campaignFromHash(id)) id = "c7";
  return screens.findIndex(
    (s) => s.hash === id || s.chapter.id + "/" + s.stage.key === id,
  );
};
function markup(s) {
  const heading = s.ci
    ? "<" +
      'header class="screen-heading"><p>' +
      s.chapter.name +
      (s.stage.label === s.chapter.name ? "" : " <span>/</span> " + s.stage.label) +
      "</p><h2>" +
      s.stage.title +
      "</h2></header>"
    : "";
  return (
    '<div class="sheet">' +
    heading +
    (["c4", "c5", "c6", "c7"].includes(s.chapter.id)
      ? '<div class="screen-body" tabindex="0">'
      : '<div class="screen-body">') +
    s.stage.body +
    "</div></div>"
  );
}
function showCampaign(browser, { group, id }) {
  const projects = browser.querySelector("[data-campaign-projects]");
  const preview = browser.querySelector("[data-project-preview]");
  if (browser.dataset.campaign !== group.key) {
    browser.dataset.campaign = group.key;
    for (const button of browser.querySelectorAll("[data-campaign-group]")) {
      button.setAttribute("aria-pressed", String(button.dataset.campaignGroup === group.key));
    }
    projects.innerHTML = campaignProjectButtons(group, id);
  } else {
    for (const button of projects.children) {
      button.setAttribute("aria-pressed", String(button.dataset.projectChoice === id));
    }
  }
  if (preview.dataset.project === id) return;
  preview.innerHTML = campaignProject(id, true);
  preview.dataset.project = id;
}
function openCampaign(panel, selection) {
  const browser = panel.querySelector(".campaign-browser");
  if (!browser) return;
  showCampaign(browser, selection || { group: firstCampaignGroup, id: firstCampaignProject });
}
function stepAdDeck(deck, direction) {
  const cards = [...deck.querySelectorAll(".ad-deck-card")];
  const previous = Number(deck.dataset.adPosition);
  const wrap = (index) => (index + cards.length) % cards.length;
  const index = wrap(previous + direction);
  const frame = (card) => {
    const { left, transform, filter, zIndex } = getComputedStyle(card);
    return { left, transform, filter, zIndex };
  };
  const starts = motion.matches ? null : cards.map(frame);
  cards.forEach((card, i) => {
    card.getAnimations().forEach((animation) => animation.cancel());
    card.dataset.adSlot = String(campaignDeckSlot(wrap(i - index), cards.length));
    card.inert = i !== index;
  });
  deck.querySelectorAll("[data-ad-caption]").forEach((caption, i) => {
    caption.hidden = i !== index;
  });
  deck.dataset.adPosition = String(index);
  deck.querySelector("[data-ad-status]").textContent = `${index + 1} / ${cards.length}`;
  if (!starts) return;
  const ends = cards.map(frame);
  cards.forEach((card, i) => {
    const fromLayer = i === previous ? 6 : i === index ? 5 : starts[i].zIndex;
    const toLayer = i === index ? 6 : i === previous ? 4 : ends[i].zIndex;
    card.animate(
      [
        { ...starts[i], zIndex: fromLayer, offset: 0 },
        { zIndex: fromLayer, offset: 0.42 },
        { zIndex: toLayer, offset: 0.43 },
        { ...ends[i], zIndex: toLayer, offset: 1 },
      ],
      { duration: 640, easing: "cubic-bezier(.36,.04,.2,1)" },
    );
  });
}
function updateDeckAutoButton(deck = activeDeck) {
  const button = deck?.querySelector("[data-deck-auto]");
  if (!button) return;
  button.textContent = deckAutoPaused
    ? "자동 넘김 시작 ▷"
    : "자동 넘김 일시정지 Ⅱ";
  button.setAttribute(
    "aria-label",
    deckAutoPaused ? "타이틀 자동 넘김 시작" : "타이틀 자동 넘김 일시정지",
  );
  button.setAttribute("aria-pressed", String(deckAutoPaused));
}
function scheduleDeck() {
  clearTimeout(deckTimer);
  deckTimer = 0;
  const panel = screens[active]?.panel;
  const deck = activeDeck;
  if (
    !panel ||
    !deck ||
    !deck.isConnected ||
    panel !== deck.closest(".screen") ||
    panel.dataset.key !== "roles" ||
    travelling ||
    panel.dataset.stageState ||
    deckAutoPaused ||
    document.hidden ||
    dialog.open ||
    deck.dataset.hoverPause === "true" ||
    deck.contains(document.activeElement)
  ) {
    return;
  }
  deckTimer = setTimeout(() => {
    deckTimer = 0;
    if (
      !deck.isConnected ||
      screens[active]?.panel !== panel ||
      panel.dataset.key !== "roles" ||
      travelling ||
      panel.dataset.stageState ||
      deckAutoPaused ||
      document.hidden ||
      dialog.open ||
      deck.dataset.hoverPause === "true" ||
      deck.contains(document.activeElement)
    ) {
      return;
    }
    deck.stepDeck?.(1, { auto: true });
  }, DECK_AUTO_DELAY);
}
function setDeckAutoPause(value) {
  deckAutoPaused = value;
  updateDeckAutoButton();
  scheduleDeck();
}
function bindTitleDeck(panel, deck) {
  const front = deck.querySelector(".title-deck-front");
  const meta = deck.querySelector(".title-deck-meta");
  const stack = deck.querySelector(".title-deck-stack");
  const previews = deck.querySelectorAll("[data-deck-preview]");
  const grid = panel.querySelector(".title-grid");
  const choices = panel.querySelectorAll("[data-title-choice]");
  const position = deck.querySelector(".title-deck-position");
  const announcement = deck.querySelector(".deck-announcement");
  const total = developmentStores.length;
  const wrap = index => (index + total) % total;
  const cards = new Map([
    [0, front],
    ...[...previews].map(el => [Number(el.dataset.deckPreview), el]),
  ]);
  let current = -1;
  let swipe;
  let stackHover = false;
  let metaHover = false;
  activeDeck = deck;
  deck.dataset.hoverPause = "false";
  function show(index, direction, { auto = false } = {}) {
    if (current === index) return;
    if (auto && (front.contains(document.activeElement) || meta.contains(document.activeElement) || deck.contains(document.activeElement))) {
      return;
    }
    if (direction == null) {
      if (current < 0) direction = 0;
      else {
        const forward = (index - current + total) % total;
        const backward = (current - index + total) % total;
        direction = forward <= backward ? 1 : -1;
      }
    }
    for (const el of cards.values()) {
      el.getAnimations().forEach(animation => animation.cancel());
    }
    const rest = new Map();
    if (direction && !motion.matches) {
      for (const [slot, el] of cards) {
        const style = getComputedStyle(el);
        rest.set(slot, { transform: style.transform, opacity: style.opacity });
      }
    }
    const game = developmentStores[index];
    current = index;
    front.innerHTML = deckShotCard(game);
    meta.innerHTML = deckMeta(game);
    for (const preview of previews) {
      const neighbor = developmentStores[wrap(index + Number(preview.dataset.deckPreview))];
      preview.firstElementChild.src = neighbor.shots[0];
    }
    choices.forEach((choice, i) => choice.setAttribute("aria-pressed", String(i === index)));
    position.textContent = `${index + 1} / ${total}`;
    announcement.textContent = `${game.name} · ${position.textContent}`;
    if (direction && !motion.matches) {
      const sign = Math.sign(direction);
      const timing = { duration: 340, easing: "cubic-bezier(.22,.72,.24,1)" };
      for (const [slot, el] of cards) {
        const fromSlot = slot + sign;
        const toFrame = rest.get(slot);
        const fromFrame = rest.has(fromSlot)
          ? rest.get(fromSlot)
          : {
              transform: `translate(-50%,-50%) translateX(calc(var(--deck-offset-2) * ${sign} * 1.28)) translateY(18px) scale(.62) rotate(${sign * 13}deg)`,
              opacity: "0",
            };
        el.animate([fromFrame, toFrame], timing);
      }
    }
    scheduleDeck();
  }
  const stepDeck = (direction, options) => show(wrap(current + direction), direction, options);
  deck.stepDeck = stepDeck;
  deck.showGroup = group => show(developmentStores.indexOf(storeGroups[group][0]), 0);
  const syncHover = () => {
    deck.dataset.hoverPause = String(stackHover || metaHover);
    scheduleDeck();
  };
  stack.addEventListener("mouseenter", () => { stackHover = true; syncHover(); });
  stack.addEventListener("mouseleave", () => { stackHover = false; syncHover(); });
  meta.addEventListener("mouseenter", () => { metaHover = true; syncHover(); });
  meta.addEventListener("mouseleave", () => { metaHover = false; syncHover(); });
  deck.addEventListener("focusin", () => scheduleDeck());
  deck.addEventListener("focusout", event => {
    if (event.relatedTarget && deck.contains(event.relatedTarget)) return;
    setTimeout(() => scheduleDeck(), 0);
  });
  grid.addEventListener("click", event => {
    const choice = event.target.closest("[data-title-choice]");
    if (!choice) return;
    show(Number(choice.dataset.titleChoice));
    if (matchMedia("(max-width: 720px)").matches) {
      deck.scrollIntoView({ block: "nearest", behavior: motion.matches ? "instant" : "smooth" });
    }
  });
  deck.addEventListener("click", event => {
    const autoButton = event.target.closest("[data-deck-auto]");
    if (autoButton) {
      setDeckAutoPause(!deckAutoPaused);
      return;
    }
    const step = event.target.closest("[data-deck-step]");
    if (step) stepDeck(Number(step.dataset.deckStep));
  });
  deck.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      if (front.contains(event.target) || meta.contains(event.target)) {
        deck.querySelector("[data-deck-step]").focus();
      }
      stepDeck(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  stack.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("button,a")) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stack.setPointerCapture(event.pointerId);
  });
  stack.addEventListener("pointerup", event => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) stepDeck(Math.sign(-dx));
  });
  stack.addEventListener("pointercancel", () => { swipe = null; });
  stack.addEventListener("lostpointercapture", () => { swipe = null; });
  updateDeckAutoButton(deck);
  deck.showGroup(storeGroupFromHash(location.hash.slice(1)) ?? 0);
}
function bindPanel(panel) {
  const deck = panel.querySelector(".title-deck");
  if (deck) bindTitleDeck(panel, deck);
  const browser = panel.querySelector(".campaign-browser");
  browser?.addEventListener("click", (event) => {
    const step = event.target.closest("[data-ad-step]");
    if (step) {
      stepAdDeck(step.closest(".ad-deck"), Number(step.dataset.adStep));
      return;
    }
    const button = event.target.closest("[data-campaign-group], [data-project-choice]");
    if (!button) return;
    const group = campaignGroups.find(group => group.key === (button.dataset.campaignGroup || browser.dataset.campaign));
    showCampaign(browser, { group, id: button.dataset.projectChoice || group.ids[0] });
    if (location.hash !== "#c7") history.replaceState(null, "", "#c7");
  });
  browser?.addEventListener("keydown", (event) => {
    const deck = event.target.closest(".ad-deck");
    if (!deck || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    if (event.target.closest(".ad-launch")) deck.querySelector("[data-ad-step]").focus();
    stepAdDeck(deck, event.key === "ArrowRight" ? 1 : -1);
  });
  let adTouch;
  browser?.addEventListener("touchstart", (event) => {
    const stack = event.target.closest(".ad-deck-stack");
    const touch = event.touches[0];
    adTouch = stack && event.touches.length === 1 ? { stack, id: touch.identifier, x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  browser?.addEventListener("touchend", (event) => {
    const start = adTouch;
    adTouch = null;
    if (!start) return;
    const touch = [...event.changedTouches].find(touch => touch.identifier === start.id);
    if (!touch || !start.stack.isConnected) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) <= 45 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
    event.preventDefault();
    stepAdDeck(start.stack.closest(".ad-deck"), Math.sign(-dx));
  }, { passive: false });
  browser?.addEventListener("touchcancel", () => { adTouch = null; });
  panel.querySelectorAll(".film-frame").forEach((frame) => {
    const v = frame.querySelector("video"),
      b = frame.querySelector(".film-toggle");
    if (!v || !b) return;
    const label = () => {
      b.setAttribute(
        "aria-label",
        v.getAttribute("aria-label") + (v.paused ? " 재생" : " 일시정지"),
      );
      b.firstElementChild.textContent = v.paused ? "▶" : "Ⅱ";
    };
    v.addEventListener("play", () => {
      const game = v.dataset.game;
      if (game && !playedCoverVideos.has(game)) {
        playedCoverVideos.add(game);
        window.trackPortfolioEvent?.("game_video_start", { game_id: game });
      }
      for (const film of panel.querySelectorAll(".film-frame video")) {
        if (film !== v && !film.paused) film.pause();
      }
      label();
    });
    v.addEventListener("pause", label);
    label();
    b.onclick = () => {
      if (v.paused) v.play().catch(label);
      else v.pause();
    };
  });
  panel.querySelectorAll(".store-gallery").forEach((grid) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rotation";
    b.dataset.rotation = "";
    grid.after(b);
  });
}
let c2RefState = null;
function usesC2HeightReference(chapterId, stageKey) {
  return (
    (chapterId === "c2" && stageKey === "roles") ||
    ["c4", "c5", "c6", "c7"].includes(chapterId)
  );
}
function cleanupC2HeightReference(clearVar = false) {
  if (!c2RefState) return;
  c2RefState.observer.disconnect();
  c2RefState.wrapper.remove();
  if (clearVar) c2RefState.panel.style.removeProperty("--c2-reference-height");
  c2RefState = null;
}
function measureUnzoomedSheetHeight(sheet, entry) {
  const box = entry?.borderBoxSize?.[0];
  if (box && box.blockSize > 0) return box.blockSize;
  const zoom = parseFloat(getComputedStyle(sheet).zoom) || 1;
  return sheet.getBoundingClientRect().height / zoom;
}
function attachC2HeightReference(panel) {
  if (c2RefState?.panel === panel && c2RefState.wrapper.isConnected) {
    c2RefState.sync();
    return;
  }
  cleanupC2HeightReference(false);
  const experienceState = screens.find(
    (s) => s.chapter.id === "c2" && s.stage.key === "experience",
  );
  const section = experienceState?.panel.parentElement;
  if (!experienceState || !section) return;
  const wrapper = document.createElement("div");
  wrapper.className = "c2-height-reference";
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.inert = true;
  const replica = document.createElement("article");
  replica.className = "screen";
  replica.dataset.chapter = "c2";
  replica.dataset.key = "experience";
  replica.setAttribute("aria-hidden", "true");
  replica.inert = true;
  replica.innerHTML = markup(experienceState);
  replica.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  wrapper.append(replica);
  section.append(wrapper);
  const sheet = replica.querySelector(".sheet");
  if (!sheet) {
    wrapper.remove();
    return;
  }
  let lastHeight = "";
  const sync = (entry) => {
    if (
      !wrapper.isConnected ||
      !usesC2HeightReference(panel.dataset.chapter, panel.dataset.key)
    )
      return;
    const height = measureUnzoomedSheetHeight(sheet, entry);
    if (!(height > 0)) return;
    const value = `${height}px`;
    if (value !== lastHeight) {
      lastHeight = value;
      panel.style.setProperty("--c2-reference-height", value);
    }
  };
  sync();
  const observer = new ResizeObserver((entries) => {
    sync(entries[0]);
  });
  observer.observe(sheet);
  document.fonts?.ready.then(() => {
    if (c2RefState?.wrapper === wrapper) sync();
  });
  c2RefState = { panel, wrapper, sheet, observer, sync };
}
function mount(s) {
  const p = panels[s.ci];
  if (activeDeck && activeDeck.closest(".screen") === p) {
    clearTimeout(deckTimer);
    deckTimer = 0;
    activeDeck = null;
  }
  const needsRef = usesC2HeightReference(s.chapter.id, s.stage.key);
  if (!needsRef) cleanupC2HeightReference(c2RefState?.panel === p);
  p.dataset.chapter = s.chapter.id;
  p.dataset.key = s.stage.key;
  p.dataset.hash = s.hash;
  p.setAttribute("aria-label", s.chapter.name + " · " + s.stage.title);
  p.innerHTML = markup(s);
  p.scrollTop = 0;
  bindPanel(p);
  if (needsRef) {
    attachC2HeightReference(p);
  }
  nextStore = 0;
}
function updateGalleryButtons() {
  document.querySelectorAll("[data-rotation]").forEach((b) => {
    b.textContent = galleryPaused
      ? "화면 자동 넘김 시작 ▷"
      : "화면 자동 넘김 일시정지 Ⅱ";
    b.setAttribute("aria-pressed", String(galleryPaused));
  });
}
function changeShot(id) {
  const g =
      studioStores.find((x) => x.id === id) ||
      developmentStores.find((x) => x.id === id),
    img = panels[activeChapter]?.querySelector(
      '[data-store-shot="' + id + '"]',
    );
  if (!g || !img) return;
  const n = (g.shots.indexOf(img.getAttribute("src")) + 1) % g.shots.length;
  for (const sibling of img.closest(".store-frames").querySelectorAll("[data-store-offset]")) {
    const shot = (n + Number(sibling.dataset.storeOffset)) % g.shots.length;
    sibling.src = g.shots[shot];
    sibling.alt = storeShotAlt(g, shot);
  }
  img.src = g.shots[n];
  img.alt = storeShotAlt(g, n);
  const b = panels[activeChapter].querySelector(
    '[data-shot-next="' + id + '"]',
  );
  if (b) b.textContent = n + 1 + " / " + g.shots.length + " ›";
}
function scheduleGallery() {
  clearTimeout(galleryTimer);
  const p = screens[active]?.panel;
  if (
    !p ||
    travelling ||
    p.dataset.stageState ||
    galleryPaused ||
    document.hidden ||
    dialog.open ||
    !p.querySelector(".store-gallery")
  )
    return;
  galleryTimer = setTimeout(() => {
    const shots = p.querySelectorAll("[data-store-shot]");
    changeShot(shots[nextStore % shots.length].dataset.storeShot);
    nextStore++;
    scheduleGallery();
  }, 5000);
}
function setGalleryPause(value) {
  galleryPaused = value;
  updateGalleryButtons();
  scheduleGallery();
}
let careerCountFrame = 0;
function countCareerTotals(panel) {
  cancelAnimationFrame(careerCountFrame);
  const counters = [...panel.querySelectorAll("[data-count]")];
  const start = performance.now();
  function render(now) {
    const progress = motion.matches ? 1 : Math.min(1, (now - start) / 850);
    for (const counter of counters) {
      counter.textContent = Math.floor(Number(counter.dataset.count) * progress);
    }
    if (progress < 1) careerCountFrame = requestAnimationFrame(render);
  }
  render(start);
}
function revealCareerPage(panel) {
  const timeline = panel.querySelector(".timeline");
  if (!timeline || timeline.classList.contains("career-ready")) return;

  let delay = 180;
  const duration = 150;
  for (const item of timeline.children) {
    item.style.setProperty("--delay", delay + "ms");
    item.style.setProperty("--duration", duration + "ms");
    const turnsAtEdge = getComputedStyle(item, "::after").content === '""';
    delay += duration + (turnsAtEdge ? 80 : 0);
  }
  timeline.classList.add("career-ready");
  countCareerTotals(panel);
}
function hasFlag(s) {
  return Boolean(s && s.ci > 0);
}
function flagViewportPoint(s) {
  if (!hasFlag(s)) return null;
  const canvas = document.querySelector("#walkway");
  const rect = canvas?.getBoundingClientRect();
  if (!rect || !rect.width || !rect.height) return null;
  const point = window.studioWalkway?.checkpointPoint?.(
    s.chapter,
    s.si,
    rect.width,
    rect.height,
  );
  if (!point) return null;
  return {
    x: rect.left + point.x,
    y: rect.top + point.y,
  };
}
function canAllowSheetFlightOverflow(panel) {
  if (!panel || !matchMedia("(min-width: 721px)").matches) return false;
  return (
    panel.scrollTop === 0 &&
    panel.scrollLeft === 0 &&
    panel.scrollHeight <= panel.clientHeight + 1 &&
    panel.scrollWidth <= panel.clientWidth + 1
  );
}
function clearSheetFlightOverflow(panel) {
  panel?.classList.remove("is-sheet-flying");
}
function cancelSheetAnimation() {
  const panel = activeSheetPanel;
  activeSheetPanel = null;
  clearSheetFlightOverflow(panel);
  if (!activeSheetAnimation) return;
  const anim = activeSheetAnimation;
  activeSheetAnimation = null;
  try {
    anim.cancel();
  } catch {}
}
function animateSheetGenie(panel, screen, opening) {
  const sheet = panel?.querySelector(".sheet");
  if (
    !sheet ||
    motion.matches ||
    !hasFlag(screen) ||
    typeof sheet.animate !== "function"
  ) {
    if (opening) {
      if (panel) delete panel.dataset.stageState;
      stageVisualState = "open";
    } else if (panel) {
      panel.dataset.stageState = "hidden";
      stageVisualState = "hidden";
    }
    return Promise.resolve({ status: "settled", immediate: true });
  }
  cancelSheetAnimation();
  const flag = flagViewportPoint(screen);
  const box = sheet.getBoundingClientRect();
  if (!flag || !box.width || !box.height) {
    if (opening) {
      delete panel.dataset.stageState;
      stageVisualState = "open";
    } else {
      panel.dataset.stageState = "hidden";
      stageVisualState = "hidden";
    }
    return Promise.resolve({ status: "settled", immediate: true });
  }
  const zoom = parseFloat(getComputedStyle(sheet).zoom) || 1;
  const boxCenterX = box.left + box.width / 2;
  const boxCenterY = box.top + box.height / 2;
  const x = (flag.x - boxCenterX) / zoom;
  const y = (flag.y - boxCenterY) / zoom;
  const keyframes = [
    {
      transform: `translate(${x}px,${y}px) scale(0.06)`,
      opacity: 0,
      offset: 0,
    },
    {
      transform: `translate(${x * 0.78}px,${y * 0.78}px) scale(0.11)`,
      opacity: 0.95,
      offset: 0.18,
    },
    {
      transform: `translate(${x * 0.18}px,${y * 0.18}px) scale(0.23)`,
      opacity: 1,
      offset: 0.48,
    },
    {
      transform: "translate(0px,-5px) scale(0.98)",
      opacity: 1,
      offset: 0.8,
    },
    {
      transform: "translate(0px,-2px) scale(1.008)",
      opacity: 1,
      offset: 0.92,
    },
    {
      transform: "none",
      opacity: 1,
      offset: 1,
    },
  ];
  stageVisualState = opening ? "opening" : "closing";
  panel.dataset.stageState = stageVisualState;
  if (canAllowSheetFlightOverflow(panel)) {
    panel.classList.add("is-sheet-flying");
    activeSheetPanel = panel;
  }
  const timing = {
    duration: opening ? 500 : 330,
    easing: "cubic-bezier(0.37, 0, 0.63, 1)",
    direction: opening ? "normal" : "reverse",
    fill: "both",
  };
  let anim;
  try {
    anim = sheet.animate(keyframes, timing);
  } catch {
    clearSheetFlightOverflow(panel);
    if (activeSheetPanel === panel) activeSheetPanel = null;
    if (opening) {
      delete panel.dataset.stageState;
      stageVisualState = "open";
    } else {
      panel.dataset.stageState = "hidden";
      stageVisualState = "hidden";
    }
    return Promise.resolve({ status: "settled", immediate: true });
  }
  activeSheetAnimation = anim;
  return anim.finished.then(
    () => {
      if (activeSheetAnimation === anim) activeSheetAnimation = null;
      if (activeSheetPanel === panel) activeSheetPanel = null;
      clearSheetFlightOverflow(panel);
      if (opening) {
        delete panel.dataset.stageState;
        stageVisualState = "open";
      } else {
        panel.dataset.stageState = "hidden";
        stageVisualState = "hidden";
      }
      anim.cancel();
      return { status: "settled", immediate: false };
    },
    () => {
      if (activeSheetAnimation === anim) activeSheetAnimation = null;
      if (activeSheetPanel === panel) activeSheetPanel = null;
      clearSheetFlightOverflow(panel);
      return { status: "cancelled", immediate: false };
    },
  );
}
function updateChrome(index) {
  const s = screens[index];
  if (!s) return;
  active = index;
  activeChapter = s.ci;
  [...nav.children].forEach((a, i) => {
    if (i === s.ci) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  previous.disabled = index === 0;
  next.disabled = index === screens.length - 1;
  document.querySelector("#position").textContent =
    `${s.ci + 1} / ${chapters.length} · ${s.chapter.name}`;
  const chapterProgress = (s.si + 1) / s.chapter.stages.length;
  document.querySelector(".rail i").style.width =
    ((s.ci + chapterProgress) / chapters.length) * 100 + "%";
  stageSelect.replaceChildren(
    ...s.chapter.stages.map(
      (x, i) =>
        new Option(
          i + 1 + " / " + s.chapter.stages.length + " · " + x.label,
          String(i),
        ),
    ),
  );
  stageSelect.hidden = s.chapter.stages.length <= 1;
  stageSelect.value = String(s.si);
}
function mountTargetStage(index, { pending = false, fromScreen = null, onMount = null } = {}) {
  const s = screens[index];
  if (!s) return;
  if (fromScreen && fromScreen.panel !== s.panel) {
    fromScreen.panel.classList.remove("is-current");
    fromScreen.panel.querySelector(".career-ready")?.classList.remove("career-ready");
    fromScreen.panel.querySelectorAll("video").forEach((v) => v.pause());
  }
  if (pending && hasFlag(s)) {
    s.panel.dataset.stageState = "pending";
    stageVisualState = "hidden";
  } else {
    delete s.panel.dataset.stageState;
  }
  if (s.panel.dataset.key !== s.stage.key) {
    mount(s);
  } else {
    if (fromScreen && fromScreen.ci !== s.ci) s.panel.scrollTop = 0;
    if (usesC2HeightReference(s.chapter.id, s.stage.key)) {
      attachC2HeightReference(s.panel);
    } else {
      cleanupC2HeightReference(c2RefState?.panel === s.panel);
    }
  }
  if (s.chapter.id === "c7" && !onMount) openCampaign(s.panel, null);
  if (onMount) {
    if (pendingOnMount === onMount) pendingOnMount = null;
    s.panel.inert = false;
    onMount(s.panel, s);
  }
  s.panel.classList.add("is-current");
  panels.forEach((panel, i) => {
    panel.inert = pending && hasFlag(s) ? true : i !== s.ci;
  });
  updateGalleryButtons();
  updateDeckAutoButton();
  preloadNeighbors(index);
}
function finishArrival(s, { restoreFocus = false } = {}) {
  if (!s) return;
  if (lastTrackedScreen !== s.hash) {
    lastTrackedScreen = s.hash;
    window.trackPortfolioEvent?.("chapter_view", {
      chapter_id: s.chapter.id,
      stage_id: s.stage.key,
    });
  }
  panels.forEach((panel, i) => {
    panel.inert = i !== s.ci;
  });
  revealCareerPage(s.panel);
  updateGalleryButtons();
  scheduleGallery();
  updateDeckAutoButton();
  scheduleDeck();
  if (
    restoreFocus &&
    (!document.activeElement ||
      document.activeElement === document.body ||
      document.activeElement.closest?.("[inert]"))
  ) {
    s.panel.focus({ preventScroll: true });
  }
}
function settleCurrentStageImmediate() {
  if (active < 0) return;
  const s = screens[active];
  if (!s) return;
  navEpoch++;
  cancelSheetAnimation();
  travelling = false;
  const hook = pendingOnMount;
  pendingOnMount = null;
  panels.forEach((panel, i) => {
    delete panel.dataset.stageState;
    clearSheetFlightOverflow(panel);
    panel.classList.toggle("is-current", i === s.ci);
    panel.inert = i !== s.ci;
    if (i !== s.ci) {
      panel.querySelector(".career-ready")?.classList.remove("career-ready");
      panel.querySelectorAll("video").forEach((v) => v.pause());
    }
  });
  if (s.panel.dataset.key !== s.stage.key) {
    mount(s);
  }
  if (usesC2HeightReference(s.chapter.id, s.stage.key)) {
    attachC2HeightReference(s.panel);
  } else {
    cleanupC2HeightReference(c2RefState?.panel === s.panel);
  }
  hook?.(s.panel, s);
  stageVisualState = "open";
  railTo(activeChapter, false);
  window.setStudioJourney?.(active, { animate: false });
  c2RefState?.sync();
  finishArrival(s);
}
let railFrame = 0;
let activeRail = null;
function settleActiveRail(status) {
  if (!activeRail) return;
  const pending = activeRail;
  activeRail = null;
  pending.resolve({ status, ci: pending.ci, immediate: false });
}
function railTo(ci, animate, duration = studioJourneyTiming.crossing) {
  cancelAnimationFrame(railFrame);
  railFrame = 0;
  settleActiveRail("cancelled");
  const start = route.scrollLeft;
  const width = route.clientWidth;
  const finish = ci * width;
  const walkway = document.querySelector("#walkway-stage");
  function placeRail(left) {
    route.scrollLeft = left;
    walkway.style.setProperty("--cover-edge", Math.max(0, width - route.scrollLeft) + "px");
  }
  const shouldPan = animate && !motion.matches && Math.abs(start - finish) > 1;
  if (!shouldPan) {
    placeRail(finish);
    return Promise.resolve({ status: "settled", ci, immediate: true });
  }
  return new Promise((resolve) => {
    const job = { ci, resolve };
    activeRail = job;
    const began = performance.now();
    function pan(now) {
      if (activeRail !== job) return;
      const t = Math.min(1, (now - began) / duration);
      placeRail(start + (finish - start) * t * t * (3 - 2 * t));
      if (t < 1) {
        railFrame = requestAnimationFrame(pan);
      } else {
        railFrame = 0;
        settleActiveRail("settled");
      }
    }
    railFrame = requestAnimationFrame(pan);
  });
}
function menuOpen(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
async function go(
  index,
  { push = true, animate = true, user = false, hash = null, onMount = null } = {},
) {
  if (index < 0 || index >= screens.length) {
    return { status: "cancelled", index, panel: null };
  }
  menuOpen(false);
  const s = screens[index];
  const targetHash = hash || s.hash;
  if (push && location.hash !== "#" + targetHash) {
    history.pushState(null, "", "#" + targetHash);
  }
  if (index === active && stageVisualState === "open" && !travelling) {
    onMount?.(s.panel, s);
    return { status: "settled", index, panel: s.panel };
  }

  const epoch = ++navEpoch;
  const fromIndex = active;
  const fromScreen = screens[fromIndex] || null;
  const previousChapter = activeChapter;
  const shouldAnimate =
    animate &&
    !motion.matches &&
    fromIndex >= 0 &&
    fromIndex !== index;

  pendingOnMount = onMount;

  if (!shouldAnimate) {
    cancelSheetAnimation();
    clearTimeout(galleryTimer);
    clearTimeout(deckTimer);
    deckTimer = 0;
    travelling = false;
    updateChrome(index);
    panels.forEach((p) => {
      if (p !== s.panel) {
        p.classList.remove("is-current");
        delete p.dataset.stageState;
        p.querySelector(".career-ready")?.classList.remove("career-ready");
        p.querySelectorAll("video").forEach((v) => v.pause());
      }
    });
    mountTargetStage(index, { pending: false, fromScreen, onMount });
    stageVisualState = "open";
    await Promise.all([
      railTo(s.ci, false),
      window.setStudioJourney?.(index, { animate: false }),
    ]);
    if (epoch !== navEpoch) {
      return { status: "cancelled", index, panel: s.panel };
    }
    finishArrival(s);
    return { status: "settled", index, panel: s.panel };
  }

  travelling = true;
  clearTimeout(galleryTimer);
  clearTimeout(deckTimer);
  deckTimer = 0;

  const focusWasInPanel = Boolean(
    fromScreen?.panel?.contains(document.activeElement),
  );

  updateChrome(index);

  const shouldCollapseOutgoing =
    fromScreen &&
    hasFlag(fromScreen) &&
    (stageVisualState === "open" || stageVisualState === "opening");

  if (shouldCollapseOutgoing) {
    fromScreen.panel.inert = true;
    const exitResult = await animateSheetGenie(fromScreen.panel, fromScreen, false);
    if (epoch !== navEpoch || exitResult.status !== "settled") {
      return { status: "cancelled", index, panel: s.panel };
    }
  } else {
    cancelSheetAnimation();
    if (fromScreen && hasFlag(fromScreen)) {
      fromScreen.panel.dataset.stageState = "hidden";
      stageVisualState = "hidden";
    }
  }

  if (epoch !== navEpoch) {
    return { status: "cancelled", index, panel: s.panel };
  }

  const incomingHasFlag = hasFlag(s);
  mountTargetStage(index, {
    pending: incomingHasFlag,
    fromScreen,
    onMount,
  });

  const chapterChanged = s.ci !== previousChapter;
  const adjacent =
    previousChapter >= 0 && Math.abs(s.ci - previousChapter) === 1;
  const railDuration =
    s.ci === 0 || previousChapter === 0
      ? studioJourneyTiming.leap
      : studioJourneyTiming.crossing;

  const railPromise = railTo(s.ci, !chapterChanged || adjacent, railDuration);
  const catPromise =
    window.setStudioJourney?.(index, { animate: user || animate }) ??
    Promise.resolve({ status: "settled", index, immediate: true });

  const [railResult, catResult] = await Promise.all([railPromise, catPromise]);
  if (
    epoch !== navEpoch ||
    railResult?.status === "cancelled" ||
    catResult?.status === "cancelled"
  ) {
    return { status: "cancelled", index, panel: s.panel };
  }

  panels.forEach((p) => {
    if (p !== s.panel) {
      delete p.dataset.stageState;
    }
  });

  if (incomingHasFlag) {
    revealCareerPage(s.panel);
    const enterResult = await animateSheetGenie(s.panel, s, true);
    if (epoch !== navEpoch || enterResult.status !== "settled") {
      return { status: "cancelled", index, panel: s.panel };
    }
  } else {
    delete s.panel.dataset.stageState;
    stageVisualState = "open";
  }

  travelling = false;
  finishArrival(s, { restoreFocus: focusWasInPanel });
  return { status: "settled", index, panel: s.panel };
}
menu.onclick = () => menuOpen(!nav.classList.contains("open"));
previous.onclick = () => go(active - 1, { user: true });
next.onclick = () => go(active + 1, { user: true });
stageSelect.onchange = () =>
  go(
    screens.findIndex(
      (s) => s.ci === activeChapter && s.si === Number(stageSelect.value),
    ),
    { user: true },
  );
function canScroll(el, dir) {
  return (
    el &&
    (dir > 0
      ? el.scrollTop + el.clientHeight < el.scrollHeight - 2
      : el.scrollTop > 1)
  );
}
function canRead(target, dir) {
  const body = target.closest?.(
    ':is(#c2 .screen[data-key="roles"], #c4 .screen, #c5 .screen, #c6 .screen, #c7 .screen) .screen-body',
  );
  if (canScroll(body, dir)) return true;
  return canScroll(target.closest?.(".screen"), dir);
}
function step(dir, target, event, horizontal = false) {
  if (!dir || dialog.open || travelling) return;
  if (!horizontal && canRead(target, dir)) {
    wheelUsed = true;
    return;
  }
  event?.preventDefault();
  if (!wheelUsed) {
    wheelUsed = true;
    go(active + dir, { user: true });
  }
}
function gestures(surface) {
  if (!surface) return;
  surface.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || dialog.open) return;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const d = horizontal ? e.deltaX : e.deltaY;
      if (!d) return;
      const dir = Math.sign(d);
      if (dir !== wheelDirection) wheelUsed = false;
      wheelDirection = dir;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelDirection = 0;
        wheelUsed = false;
      }, 150);
      step(dir, e.target, e, horizontal);
    },
    { passive: false },
  );
  let start;
  surface.addEventListener("pointerdown", (e) => {
    if (
      (e.pointerType === "mouse" && e.button !== 0) ||
      e.target.closest(
        'a,button,select,input,textarea,video,iframe,.title-deck,.title-grid,.ad-deck,[contenteditable="true"]',
      )
    )
      return;
    start = { id: e.pointerId, x: e.clientX, y: e.clientY };
    surface.setPointerCapture?.(e.pointerId);
  });
  surface.addEventListener("pointerup", (e) => {
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      wheelUsed = false;
      step(Math.sign(-dx), e.target, e, true);
      setTimeout(() => {
        wheelUsed = false;
      }, 0);
    }
  });
  surface.addEventListener("pointercancel", () => {
    start = null;
    wheelUsed = false;
  });
}
gestures(route);
gestures(document.querySelector("#walkway-stage"));
let lampAnimation = null;
function animateLamp(opening) {
  lampAnimation?.cancel();
  if (motion.matches || !launchControl || typeof dialog.animate !== "function")
    return Promise.resolve();
  const box = dialog.getBoundingClientRect(),
    b = launchControl.getBoundingClientRect(),
    x = b.left + b.width / 2 - box.left - box.width / 2,
    y = b.top + b.height / 2 - box.top - box.height / 2,
    origin = `translate(${x}px,${y}px) scale(.045,.04)`,
    neck = "polygon(46% 0,54% 0,64% 40%,100% 100%,0 100%,36% 40%)",
    flat = "polygon(0 0,100% 0,100% 40%,100% 100%,0 100%,0 40%)";
  const a = dialog.animate(
    [
      { transform: origin, clipPath: neck, opacity: 0.25 },
      {
        transform: `translate(${x * 0.34}px,${y * 0.42}px) scale(.6,.74)`,
        clipPath: neck,
        opacity: 1,
        offset: 0.44,
      },
      { transform: "none", clipPath: flat, opacity: 1 },
    ],
    {
      duration: opening ? 340 : 240,
      easing: "cubic-bezier(.22,.7,.28,1)",
      direction: opening ? "normal" : "reverse",
      fill: "both",
    },
  );
  lampAnimation = a;
  return a.finished.catch(() => {}).finally(() => {
    if (lampAnimation === a) lampAnimation = null;
    a.cancel();
  });
}
const detailStack = [];
let detailEpoch = 0;
let resetToolProcessHashOnClose = false;
function dismissDetailImmediate() {
  if (!dialog.open) return;
  detailEpoch++;
  closing = false;
  resetToolProcessHashOnClose = false;
  lampAnimation?.cancel();
  detailStack.length = 0;
  dialog.close();
}
function openToolProcessDetail(panel, key, trigger = null) {
  const detail = window.getStudioToolProcessDetail?.(key);
  if (!detail) return false;
  const ctrl =
    (trigger && panel?.contains(trigger) ? trigger : null) ||
    panel?.querySelector?.('[data-tool-process="' + detail.key + '"]') ||
    null;
  showDetail(ctrl, detail.dialogTitle, detail.body, detail.kind);
  window.trackPortfolioEvent?.("portfolio_case_open", { case_type: "ai_tool", case_id: detail.key });
  return true;
}
function renderSoloGameDetail(store, stages) {
  const sections = stages
    .map(
      (stage) =>
        `<section class="detail-stage" data-detail-stage="${stage.key}">` +
        `<header class="detail-stage-heading"><p>${stage.label}</p><h3>${stage.title}</h3></header>` +
        `<div class="detail-stage-body">${stage.body}</div>` +
        `</section>`,
    )
    .join("");
  const footer = store.url
    ? `<footer class="detail-stage-footer"><a href="${store.url}" target="_blank" rel="noopener">Google Play 스토어 열기 ↗</a></footer>`
    : "";
  return sections + footer;
}
function openSoloGameDetail(ctrl, store, focusStageKey = null) {
  const stages = window.soloGameDetailStages?.[store?.id];
  if (!store || !stages?.length) return false;
  showDetail(ctrl, store.name, renderSoloGameDetail(store, stages), "game-detail");
  window.trackPortfolioEvent?.("portfolio_case_open", {
    case_type: "solo_game",
    case_id: stages[0].key,
    case_stage: focusStageKey || stages[0].key,
  });
  if (focusStageKey && focusStageKey !== stages[0].key) {
    dialogBody
      .querySelector('[data-detail-stage="' + focusStageKey + '"]')
      ?.scrollIntoView({ block: "start" });
  }
  return true;
}
function openLegacyGameDeepLink(panel, deepLink) {
  if (!deepLink || !panel) return;
  const store = developmentStores.find((s) => s.id === deepLink.storeId);
  if (!store) return;
  const trigger = panel.querySelector(
    '[data-store-detail="' + deepLink.storeId + '"]',
  );
  openSoloGameDetail(trigger, store, deepLink.stageKey);
}
function showDetail(ctrl, title, content, kind = "") {
  const nested = dialog.open && Boolean(ctrl?.closest?.("#detail"));
  if (nested) {
    dialogBody.querySelectorAll("video").forEach((v) => v.pause());
    detailStack.push({
      title: document.querySelector("#detail-title").textContent,
      content: dialogBody.innerHTML,
      kind: dialog.dataset.kind || "",
      scrollTop: dialogBody.scrollTop,
    });
  } else {
    detailStack.length = 0;
    launchControl = ctrl;
  }
  detailEpoch++;
  closing = false;
  resetToolProcessHashOnClose = false;
  lampAnimation?.cancel();
  clearTimeout(galleryTimer);
  clearTimeout(deckTimer);
  deckTimer = 0;
  document.querySelector("#detail-title").textContent = title;
  dialog.dataset.kind = kind;
  dialogBody.innerHTML = content;
  if (!dialog.open) {
    dialog.showModal();
    dialogBody.scrollTop = 0;
    animateLamp(true);
  } else {
    dialogBody.scrollTop = 0;
  }
}
async function closeDetail() {
  if (closing || !dialog.open) return;
  if (detailStack.length > 0) {
    const prev = detailStack.pop();
    dialogBody.querySelectorAll("video").forEach((v) => v.pause());
    document.querySelector("#detail-title").textContent = prev.title;
    dialog.dataset.kind = prev.kind;
    dialogBody.innerHTML = prev.content;
    dialogBody.scrollTop = prev.scrollTop;
    return;
  }
  const epoch = ++detailEpoch;
  closing = true;
  resetToolProcessHashOnClose = true;
  await animateLamp(false);
  if (epoch !== detailEpoch || !closing || !dialog.open) return;
  dialog.close();
}
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeDetail();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  const shouldResetToolHash = resetToolProcessHashOnClose;
  resetToolProcessHashOnClose = false;
  detailStack.length = 0;
  dialogBody.replaceChildren();
  launchControl?.focus({ preventScroll: true });
  launchControl = null;
  closing = false;
  if (
    shouldResetToolHash &&
    screens[active]?.chapter.id === "c4" &&
    screens[active]?.stage.key === "radar" &&
    toolProcessFromHash(decodeURIComponent(location.hash.slice(1))) !== null
  ) {
    history.replaceState(null, "", "#c4");
  }
  scheduleGallery();
  scheduleDeck();
});
document.querySelector("#close-dialog").onclick = closeDetail;
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      closeDetail();
  }
});
function tableContent() {
  const h = [
    "시드",
    "강화 조건",
    "전투 기록",
    "전투 시간(초)",
    "관측 내 돌파",
    "돌파 전 구매",
    "구매 비용",
  ];
  return (
    '<p>같은 시드에서 획득 재화로 추가 강화를 허용한 조건과 중단한 조건을 비교했습니다.</p><div class="table-scroll"><table><thead><tr>' +
    h.map((x) => "<th>" + x + "</th>").join("") +
    "</tr></thead><tbody>" +
    capsuleTrials
      .map(
        (r) =>
          "<tr>" +
          [
            r.seed,
            r.policy === "earned" ? "허용" : "중단",
            r.stage8_attempt_records,
            Number(r.stage8_combat_seconds).toFixed(1),
            r.stage8_clear === "True" ? "돌파" : "미돌파",
            r.stage8_preclear_purchases,
            r.stage8_preclear_cost,
          ]
            .map((x) => "<td>" + x + "</td>")
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
document.addEventListener("click", (e) => {
  const c = e.target.closest("button,a");
  if (!c) return;
  if (c.hasAttribute("data-rotation")) return setGalleryPause(!galleryPaused);
  if (c.dataset.shotNext) {
    if (c.closest(".store-gallery")) setGalleryPause(true);
    if (c.closest(".title-deck")) scheduleDeck();
    return changeShot(c.dataset.shotNext);
  }
  if (c.dataset.storeDetail) {
    const g =
      studioStores.find((s) => s.id === c.dataset.storeDetail) ||
      developmentStores.find((s) => s.id === c.dataset.storeDetail);
    if (!g) return;
    if (openSoloGameDetail(c, g)) return;
    window.trackPortfolioEvent?.("portfolio_case_open", { case_type: "team_game", case_id: g.id });
    return showDetail(
      c,
      g.name,
      "<p>" +
        g.role +
        "</p>" +
        list(titleNotes[g.id] || g.role.split(" · ")) +
        '<div class="dialog-shots">' +
        g.shots
          .map(
            (s, i) =>
              '<img src="' +
              s +
              '" alt="' +
              storeShotAlt(g, i) +
              '">',
          )
          .join("") +
        '</div><a href="' +
        g.url +
        '" target="_blank" rel="noopener">Google Play 스토어 열기 ↗</a>',
    );
  }
  if (c.hasAttribute("data-data-table"))
    return showDetail(c, "캡슐냥 디펜스 · 시드별 전투 기록", tableContent());
  if (c.dataset.zoom) {
    const image = new Image();
    image.src = c.dataset.zoom;
    image.alt = c.dataset.title;
    return showDetail(c, image.alt, image.outerHTML, "image");
  }
  if (c.hasAttribute("data-report")) {
    e.preventDefault();
    const frame = document.createElement("iframe");
    frame.src = c.href;
    frame.title = c.textContent;
    window.trackPortfolioEvent?.("portfolio_case_open", { case_type: "research_report", case_id: c.dataset.report });
    return showDetail(c, frame.title, frame.outerHTML, "report");
  }
  if (
    (c.dataset.build || c.dataset.buildUrl) &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey &&
    e.button === 0
  ) {
    e.preventDefault();
    const title = c.dataset.buildTitle || c.textContent.trim();
    const frame = document.createElement("iframe");
    frame.allow = "fullscreen; autoplay";
    frame.allowFullscreen = true;
    frame.title = c.dataset.buildUrl ? title : "플레이어블 광고 빌드";
    frame.src = c.dataset.buildUrl || c.href;
    window.trackPortfolioEvent?.("playable_launch", {
      build_id: c.dataset.build || "popcorn-lab",
      launch_type: c.dataset.buildUrl ? "webgl" : "playable",
    });
    return showDetail(
      c,
      title,
      frame.outerHTML,
      c.dataset.orientation === "landscape"
        ? "build-landscape"
        : "build-portrait",
    );
  }
  if (c.matches('a[href^="#"]') && !e.metaKey && !e.ctrlKey) {
    const hash = decodeURIComponent(c.hash.slice(1));
    const i = lookup(hash);
    if (i >= 0) {
      e.preventDefault();
      dismissDetailImmediate();
      const group = storeGroupFromHash(hash);
      const campaign = campaignFromHash(hash);
      const deepLink = legacyGameDeepLinks[hash] || null;
      const toolProcess = toolProcessFromHash(hash);
      const targetHash = (campaign && !campaign.legacyGroup) || deepLink || toolProcess ? hash : screens[i].hash;
      go(i, {
        user: true,
        hash: targetHash,
        onMount(panel) {
          if (group !== null) {
            panel.querySelector(".title-deck")?.showGroup(group);
          }
          if (screens[i].chapter.id === "c7") openCampaign(panel, campaign);
        },
      }).then((result) => {
        if (result?.status === "settled" && deepLink) {
          openLegacyGameDeepLink(result.panel, deepLink);
        }
        if (result?.status === "settled" && toolProcess) {
          openToolProcessDetail(result.panel, toolProcess, c);
        }
      });
    }
  }
});
function fromHash(initial = false) {
  dismissDetailImmediate();
  const hash = decodeURIComponent(location.hash.slice(1));
  const i = lookup(hash);
  const target = i < 0 ? 0 : i;
  const campaign = campaignFromHash(hash);
  const canonicalHash =
    i >= 0 && (movedLegacyAliases.has(hash) || campaign?.legacyGroup) ? screens[i].hash : null;
  if (canonicalHash && location.hash !== "#" + canonicalHash) {
    history.replaceState(null, "", "#" + canonicalHash);
  }
  const group = storeGroupFromHash(hash);
  const deepLink = legacyGameDeepLinks[hash] || null;
  const toolProcess = toolProcessFromHash(hash);
  go(target, {
    push: false,
    animate: !initial && active >= 0,
    user: !initial && active >= 0,
    hash: canonicalHash || hash || screens[target].hash,
    onMount(panel) {
      if (group !== null) {
        panel.querySelector(".title-deck")?.showGroup(group);
      }
      if (screens[target].chapter.id === "c7") openCampaign(panel, campaign);
    },
  }).then((result) => {
    if (result?.status === "settled" && deepLink) {
      openLegacyGameDeepLink(result.panel, deepLink);
    }
    if (result?.status === "settled" && toolProcess) {
      openToolProcessDetail(result.panel, toolProcess);
    }
  });
}
addEventListener("hashchange", () => fromHash(false));
addEventListener("resize", () => {
  if (!matchMedia("print").matches && active >= 0) {
    settleCurrentStageImmediate();
  }
});
motion.addEventListener("change", () => {
  if (motion.matches && active >= 0) {
    settleCurrentStageImmediate();
  }
});
document.addEventListener("keydown", (e) => {
  if (dialog.open) return;
  if (e.key === "Escape") {
    menuOpen(false);
    return;
  }
  if (
    e.defaultPrevented ||
    e.target.closest('input,select,textarea,video,[contenteditable="true"]') ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey
  )
    return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    go(active + (e.key === "ArrowRight" ? 1 : -1), { user: true });
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden)
    document.querySelectorAll("video").forEach((v) => v.pause());
  scheduleGallery();
  scheduleDeck();
});
async function preparePrint() {
  let print = document.querySelector("#print-journey");
  if (!print) {
    print = document.createElement("main");
    print.id = "print-journey";
    print.setAttribute("aria-label", "인쇄용 게임 제작소 여정");
    const pages = screens.flatMap((s,index) => {
      const includeOverview = s.stage.key === "roles" || s.stage.key === "campaign";
      const stages = includeOverview ? [s.stage, ...s.stage.printStages] : s.stage.printStages || [s.stage];
      if (s.stage.key === "stores-7") {
        return [...stages, ...Object.values(window.soloGameDetailStages).flat(), {
          key: "capsule-trials",
          label: "전투 실험 결과",
          title: "캡슐냥 디펜스 · 시드별 전투 기록",
          body: tableContent(),
        }].map(stage => ({ ...s, stage, index }));
      }
      return stages.map(stage => ({ ...s, stage, index }));
    });
    pages.forEach((s, i) => {
      const a = document.createElement("article");
      a.className = "screen print-screen";
      a.dataset.chapter = s.chapter.id;
      a.dataset.key = s.stage.key;
      a.id = "print-" + i;
      a.dataset.position = String(s.index);
      a.innerHTML = markup(s);
      if (s.stage.key === "entrance") {
        const contents = document.createElement("nav");
        contents.className = "print-contents";
        contents.setAttribute("aria-label", "포트폴리오 목차");
        contents.innerHTML = `<a class="print-brand" href="#print-0"><img src="assets/studio/developer-cat.png" alt="">이정훈의 게임 제작소</a>
          <div>${chapters.map(chapter => `<a href="#print-${pages.findIndex(page => page.chapter.id === chapter.id)}"${chapter.id === "c1" ? ' aria-current="page"' : ""}>${chapter.name}</a>`).join("")}</div>`;
        a.prepend(contents);
      }
      if (s.stage.key === "roles") {
        const first = developmentStores[0];
        a.querySelector(".title-deck-front").innerHTML = deckShotCard(first);
        a.querySelector(".title-deck-meta").innerHTML = deckMeta(first);
        for (const preview of a.querySelectorAll("[data-deck-preview]")) {
          const offset = Number(preview.dataset.deckPreview);
          const game = developmentStores[(developmentStores.length + offset) % developmentStores.length];
          preview.firstElementChild.src = game.shots[0];
        }
        a.querySelector(".title-deck-controls").remove();
      }
      for (const notes of a.querySelectorAll("details.stage-notes")) notes.open = true;
      for (const button of a.querySelectorAll("button[data-zoom]")) {
        const image = button.querySelector("img") || new Image();
        image.src = button.dataset.zoom;
        image.alt ||= button.dataset.title;
        if (button.querySelector("img")) {
          if (button.matches(".radar-thumb")) image.classList.add("print-tool-shot");
          button.replaceWith(image);
        }
        else {
          const figure = document.createElement("figure");
          figure.className = "print-zoom";
          const caption = document.createElement("figcaption");
          caption.textContent = button.dataset.title;
          figure.append(image, caption);
          button.replaceWith(figure);
        }
      }
      for (const button of a.querySelectorAll("[data-title-choice], [data-campaign-group], [data-project-choice]")) {
        const group = campaignGroups.find(group => group.key === button.dataset.campaignGroup);
        const titleIndex = Number(button.dataset.titleChoice);
        const storeGroup = storeGroups.findIndex(group => group.includes(developmentStores[titleIndex]));
        const key = button.hasAttribute("data-title-choice")
          ? "stores-" + (storeGroup < 0 ? 7 : storeGroup + 1)
          : button.dataset.projectChoice || group?.ids[0];
        const target = pages.findIndex(page => page.stage.key === key);
        if (target < 0) continue;
        const link = document.createElement("a");
        link.href = "#print-" + target;
        if (titleIndex === 0 || button.getAttribute("aria-pressed") === "true") link.setAttribute("aria-current", "true");
        link.append(...button.childNodes);
        button.replaceWith(link);
      }
      if (s.stage.key === "tools-overview") {
        a.querySelector(".c4-flow-hint").textContent = "단계 이름에서 상세 페이지로 이동할 수 있습니다.";
      }
      for (const button of a.querySelectorAll("[data-store-detail], [data-data-table]")) {
        const stage = button.dataset.dataTable ? "capsule-trials" : window.soloGameDetailStages?.[button.dataset.storeDetail]?.[0]?.key;
        const target = pages.findIndex(page => page.stage.key === stage);
        if (target < 0) button.remove();
        else {
          const link = document.createElement("a");
          link.href = "#print-" + target;
          link.textContent = button.textContent;
          button.replaceWith(link);
        }
      }
      a.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      a.querySelectorAll('a[href^="#"]').forEach((link) => {
        const hash = link.getAttribute("href").slice(1);
        const webIndex = lookup(hash);
        const stage = legacyGameDeepLinks[hash]?.stageKey || toolProcessFromHash(hash);
        const target = pages.findIndex(page => page.index === webIndex && (!stage || page.stage.key === stage));
        if (target >= 0) link.href = "#print-" + target;
      });
      a.querySelectorAll("video").forEach((v) => {
        const img = new Image();
        img.src = v.poster;
        img.alt = v.getAttribute("aria-label") || "실제 플레이 화면";
        img.className = "print-poster";
        v.replaceWith(img);
      });
      const walk = document.createElement("div");
      walk.className = "print-walkway";
      walk.dataset.position = String(s.index);
      walk.append(document.createElement("canvas"));
      a.append(walk);
      const foot = document.createElement("div");
      foot.className = "print-footer";
      foot.innerHTML =
        "<span>이정훈의 게임 제작소  /  " +
        s.chapter.name +
        "</span><span>" +
        (i + 1) +
        " / " +
        pages.length +
        "</span>";
      a.append(foot);
      print.append(a);
    });
    route.after(print);
  }
  const images = [...print.querySelectorAll("img")];
  images.forEach(img => { img.loading = "eager"; });
  await Promise.all([window.prepareJourneyPrint?.(), ...images.map(img => img.decode())]);
  return print;
}
window.preparePrint = preparePrint;
addEventListener("beforeprint", () => {
  preparePrint();
});
addEventListener("afterprint", () => {
  if (!new URLSearchParams(location.search).has("print"))
    document.querySelector("#print-journey")?.remove();
});
if (new URLSearchParams(location.search).has("print")) preparePrint();
screens.filter((s) => s.si === 0).forEach(mount);
fromHash(true);

// The cover uses the full space between the mast and chapter controls.
const coverPanel = panels[0];
function fitCover() {
  if (!matchMedia("screen and (min-width:721px)").matches) return;
  const sheet = coverPanel.querySelector(".sheet");
  const height = coverPanel.clientHeight;
  if (!height || !sheet) return;
  let low = 0;
  // Only shrink a crowded cover. Its grid fills extra height at the authored type size.
  coverPanel.style.setProperty("--cover-scale", 1);
  if (sheet.getBoundingClientRect().height <= height - 12 + 0.1) return;
  let high = 1;
  for (let i = 0; i < 9; i++) {
    const scale = (low + high) / 2;
    coverPanel.style.setProperty("--cover-scale", scale);
    if (sheet.getBoundingClientRect().height <= height - 12 + 0.1) low = scale;
    else high = scale;
  }
  coverPanel.style.setProperty("--cover-scale", low || high);
}
new ResizeObserver(fitCover).observe(coverPanel);
document.fonts.ready.then(fitCover);
window.addEventListener("load", fitCover, { once:true });

// The first font and poster layout can move the shelf after the initial mount.
const coverIntro = panels[0].querySelector(".studio-intro");
function alignShelf() {
  if (
    active === 0 &&
    !travelling &&
    document.querySelector("#traveller").dataset.pose === "idle"
  ) {
    window.setStudioJourney(0);
  }
}
new ResizeObserver(alignShelf).observe(coverIntro);
window.addEventListener("load", alignShelf, { once:true });
document.fonts.ready.then(alignShelf);
