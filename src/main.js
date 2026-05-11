const root = document.documentElement;
const header = document.querySelector("[data-header]");
const menu = document.querySelector("[data-menu]");
const navToggle = document.querySelector(".nav-toggle");
const themeToggle = document.querySelector("[data-theme-toggle]");
const yearTarget = document.querySelector("[data-year]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const diaryStorageKey = "pacificImpactZoneDiaryNotes";

const storedTheme = localStorage.getItem("theme");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
root.dataset.theme = storedTheme || systemTheme;
yearTarget.textContent = new Date().getFullYear();

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
}

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("theme", theme);
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  drawAllProjectArt();
}

updateHeader();
setTheme(root.dataset.theme);

window.addEventListener("scroll", updateHeader, { passive: true });

navToggle.addEventListener("click", () => {
  setMenu(!menu.classList.contains("is-open"));
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
  }
});

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav-menu a")];

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
      });
    });
  },
  { rootMargin: "-34% 0px -56% 0px", threshold: 0.01 },
);

sections.forEach((section) => sectionObserver.observe(section));

const heroCanvas = document.querySelector("[data-hero-canvas]");
const hero = heroCanvas.closest(".hero");
const heroContext = heroCanvas.getContext("2d");
const pointer = { x: 0.72, y: 0.45, active: false };
let heroWidth = 0;
let heroHeight = 0;
let heroDpr = 1;
let rafId = null;

const nodes = Array.from({ length: 46 }, (_, index) => ({
  x: (Math.sin(index * 39.2) + 1) / 2,
  y: (Math.cos(index * 26.7) + 1) / 2,
  speed: 0.12 + (index % 7) * 0.018,
  size: 2.4 + (index % 5) * 0.55,
  phase: index * 0.55,
}));

function resizeHeroCanvas() {
  const bounds = heroCanvas.getBoundingClientRect();
  heroDpr = Math.min(window.devicePixelRatio || 1, 2);
  heroWidth = Math.max(1, Math.floor(bounds.width));
  heroHeight = Math.max(1, Math.floor(bounds.height));
  heroCanvas.width = Math.floor(heroWidth * heroDpr);
  heroCanvas.height = Math.floor(heroHeight * heroDpr);
  heroContext.setTransform(heroDpr, 0, 0, heroDpr, 0, 0);
}

function heroPalette() {
  return {
    bg: root.dataset.theme === "dark" ? "#111111" : "#151515",
    lines: "rgba(114, 234, 223, 0.17)",
    teal: "#43d7c7",
    coral: "#ff806d",
    gold: "#f4c84f",
    sky: "#75aef2",
  };
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
  ctx.closePath();
}

function drawHeroScene(time = 0) {
  const palette = heroPalette();
  heroContext.clearRect(0, 0, heroWidth, heroHeight);
  heroContext.fillStyle = palette.bg;
  heroContext.fillRect(0, 0, heroWidth, heroHeight);

  const gridGap = Math.max(44, heroWidth / 14);
  heroContext.strokeStyle = "rgba(255, 250, 244, 0.055)";
  heroContext.lineWidth = 1;

  for (let x = 0; x < heroWidth + gridGap; x += gridGap) {
    heroContext.beginPath();
    heroContext.moveTo(x, 0);
    heroContext.lineTo(x - heroHeight * 0.2, heroHeight);
    heroContext.stroke();
  }

  for (let y = 0; y < heroHeight + gridGap; y += gridGap) {
    heroContext.beginPath();
    heroContext.moveTo(0, y);
    heroContext.lineTo(heroWidth, y + heroWidth * 0.08);
    heroContext.stroke();
  }

  const timeScale = time * 0.00018;
  const positions = nodes.map((node) => {
    const driftX = Math.sin(timeScale * node.speed * 12 + node.phase) * 0.035;
    const driftY = Math.cos(timeScale * node.speed * 10 + node.phase) * 0.03;
    const attraction = pointer.active ? 0.05 : 0.018;
    return {
      x: (node.x + driftX + pointer.x * attraction) * heroWidth,
      y: (node.y + driftY + pointer.y * attraction) * heroHeight,
      size: node.size,
    };
  });

  heroContext.lineWidth = 1;
  positions.forEach((from, index) => {
    positions.slice(index + 1).forEach((to) => {
      const distance = Math.hypot(from.x - to.x, from.y - to.y);
      if (distance > 165) return;
      heroContext.strokeStyle = palette.lines;
      heroContext.globalAlpha = Math.max(0.08, 1 - distance / 165);
      heroContext.beginPath();
      heroContext.moveTo(from.x, from.y);
      heroContext.lineTo(to.x, to.y);
      heroContext.stroke();
    });
  });
  heroContext.globalAlpha = 1;

  const cardWidth = Math.min(400, heroWidth * 0.34);
  const cardHeight = Math.min(250, heroHeight * 0.34);
  const cardX = heroWidth - cardWidth - Math.max(24, heroWidth * 0.08);
  const cardY = heroHeight * 0.28 + Math.sin(time * 0.0006) * 10;

  heroContext.save();
  heroContext.shadowColor = "rgba(0, 0, 0, 0.32)";
  heroContext.shadowBlur = 34;
  drawRoundedRect(heroContext, cardX, cardY, cardWidth, cardHeight, 8);
  heroContext.fillStyle = "rgba(255, 250, 244, 0.12)";
  heroContext.fill();
  heroContext.strokeStyle = "rgba(255, 250, 244, 0.2)";
  heroContext.stroke();
  heroContext.restore();

  const colors = [palette.teal, palette.coral, palette.gold, palette.sky];
  colors.forEach((color, index) => {
    const rowY = cardY + 42 + index * 40;
    heroContext.fillStyle = color;
    drawRoundedRect(heroContext, cardX + 30, rowY, 52 + index * 16, 10, 5);
    heroContext.fill();
    heroContext.fillStyle = "rgba(255, 250, 244, 0.42)";
    drawRoundedRect(heroContext, cardX + 108 + index * 8, rowY, cardWidth - 164 - index * 18, 10, 5);
    heroContext.fill();
  });

  positions.forEach((point, index) => {
    heroContext.fillStyle = colors[index % colors.length];
    heroContext.globalAlpha = 0.5 + (index % 3) * 0.16;
    heroContext.beginPath();
    heroContext.arc(point.x, point.y, point.size, 0, Math.PI * 2);
    heroContext.fill();
  });
  heroContext.globalAlpha = 1;

  if (!prefersReducedMotion.matches) {
    rafId = requestAnimationFrame(drawHeroScene);
  }
}

function startHeroScene() {
  resizeHeroCanvas();
  cancelAnimationFrame(rafId);
  drawHeroScene();
}

hero.addEventListener("pointermove", (event) => {
  const bounds = heroCanvas.getBoundingClientRect();
  pointer.x = (event.clientX - bounds.left) / bounds.width;
  pointer.y = (event.clientY - bounds.top) / bounds.height;
  pointer.active = true;
});

hero.addEventListener("pointerleave", () => {
  pointer.active = false;
});

window.addEventListener("resize", () => {
  startHeroScene();
  drawAllProjectArt();
});

startHeroScene();

function drawProjectArt(canvas) {
  const context = canvas.getContext("2d");
  const bounds = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.floor(bounds.width));
  const height = Math.max(1, Math.floor(bounds.height));
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);

  const mode = canvas.dataset.projectArt;
  const dark = root.dataset.theme === "dark";
  const base = dark ? "#191919" : "#f7f8f4";
  const ink = dark ? "#fbf6ee" : "#17211f";
  const muted = dark ? "rgba(251, 246, 238, 0.18)" : "rgba(23, 33, 31, 0.12)";
  const colors = {
    signal: ["#43d7c7", "#f4c84f", "#ff806d"],
    northstar: ["#2e7dd1", "#ea5a47", "#e0a900"],
    atelier: ["#0f9f8f", "#17211f", "#ea5a47"],
    field: ["#e0a900", "#0f9f8f", "#2e7dd1"],
  }[mode];

  context.fillStyle = base;
  context.fillRect(0, 0, width, height);

  for (let i = 0; i < 10; i += 1) {
    context.strokeStyle = muted;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, (height / 9) * i);
    context.lineTo(width, (height / 9) * i + ((i % 2) * 16 - 8));
    context.stroke();
  }

  if (mode === "signal") {
    colors.forEach((color, index) => {
      context.fillStyle = color;
      const barWidth = width * (0.18 + index * 0.14);
      drawRoundedRect(context, width * 0.14, height * (0.28 + index * 0.16), barWidth, height * 0.08, 8);
      context.fill();
    });
    context.strokeStyle = ink;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(width * 0.16, height * 0.72);
    context.bezierCurveTo(width * 0.35, height * 0.48, width * 0.55, height * 0.82, width * 0.84, height * 0.38);
    context.stroke();
  }

  if (mode === "northstar") {
    context.translate(width / 2, height / 2);
    colors.forEach((color, index) => {
      context.rotate((Math.PI * 2) / 9);
      context.strokeStyle = color;
      context.lineWidth = 10 - index * 2;
      context.beginPath();
      context.moveTo(0, -height * (0.12 + index * 0.08));
      context.lineTo(0, -height * (0.34 + index * 0.07));
      context.stroke();
    });
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (mode === "atelier") {
    colors.forEach((color, index) => {
      context.fillStyle = color;
      drawRoundedRect(
        context,
        width * (0.16 + index * 0.18),
        height * (0.18 + index * 0.1),
        width * 0.32,
        height * 0.36,
        8,
      );
      context.fill();
    });
    context.fillStyle = dark ? "#111111" : "#ffffff";
    drawRoundedRect(context, width * 0.28, height * 0.58, width * 0.46, height * 0.14, 8);
    context.fill();
  }

  if (mode === "field") {
    colors.forEach((color, index) => {
      context.strokeStyle = color;
      context.lineWidth = 5;
      context.beginPath();
      context.arc(width * (0.3 + index * 0.2), height * 0.44, height * (0.12 + index * 0.04), 0, Math.PI * 1.6);
      context.stroke();
    });
    context.fillStyle = ink;
    for (let i = 0; i < 5; i += 1) {
      drawRoundedRect(context, width * 0.18, height * (0.68 + i * 0.045), width * (0.64 - i * 0.06), 6, 3);
      context.fill();
    }
  }
}

function drawAllProjectArt() {
  document.querySelectorAll("[data-project-art]").forEach(drawProjectArt);
}

drawAllProjectArt();

const diaryForm = document.querySelector("[data-diary-form]");
const diaryStatus = document.querySelector("[data-diary-status]");
const diaryEntries = document.querySelector("[data-diary-entries]");
const exportNotesButton = document.querySelector("[data-export-notes]");
const clearNotesButton = document.querySelector("[data-clear-notes]");

function readDiaryNotes() {
  try {
    return JSON.parse(localStorage.getItem(diaryStorageKey)) || [];
  } catch {
    return [];
  }
}

function writeDiaryNotes(notes) {
  localStorage.setItem(diaryStorageKey, JSON.stringify(notes));
}

function formatDate(isoDate) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

function createNoteId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderDiaryNotes() {
  const notes = readDiaryNotes();
  diaryEntries.innerHTML = "";

  if (notes.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No notes yet. Add the first reflection when something clicks.";
    diaryEntries.append(emptyState);
    return;
  }

  notes.forEach((note) => {
    const entry = document.createElement("article");
    entry.className = "diary-entry";

    const meta = document.createElement("div");
    meta.className = "diary-entry-meta";

    const category = document.createElement("span");
    category.textContent = note.category;

    const date = document.createElement("time");
    date.dateTime = note.createdAt;
    date.textContent = formatDate(note.createdAt);

    meta.append(category, date);

    const title = document.createElement("h3");
    title.textContent = note.title;

    const body = document.createElement("p");
    body.textContent = note.note;

    const deleteButton = document.createElement("button");
    deleteButton.className = "entry-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      const remainingNotes = readDiaryNotes().filter((savedNote) => savedNote.id !== note.id);
      writeDiaryNotes(remainingNotes);
      diaryStatus.textContent = "Note deleted.";
      renderDiaryNotes();
    });

    entry.append(meta, title, body, deleteButton);
    diaryEntries.append(entry);
  });
}

diaryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  diaryStatus.textContent = "";

  if (!diaryForm.checkValidity()) {
    diaryForm.reportValidity();
    diaryStatus.textContent = "Please add a title, category, and note.";
    return;
  }

  const formData = new FormData(diaryForm);
  const notes = readDiaryNotes();
  const nextNote = {
    id: createNoteId(),
    title: String(formData.get("title")).trim(),
    category: String(formData.get("category")).trim(),
    note: String(formData.get("note")).trim(),
    createdAt: new Date().toISOString(),
  };

  if (!nextNote.title || !nextNote.note) {
    diaryStatus.textContent = "Please add a title and note.";
    return;
  }

  writeDiaryNotes([nextNote, ...notes]);
  diaryForm.reset();
  diaryStatus.textContent = "Saved to this browser.";
  renderDiaryNotes();
});

exportNotesButton.addEventListener("click", () => {
  const notes = readDiaryNotes();
  const blob = new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pacific-impact-zone-diary.json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  diaryStatus.textContent = "Notes exported as JSON.";
});

clearNotesButton.addEventListener("click", () => {
  if (!confirm("Clear all diary notes saved in this browser?")) return;
  writeDiaryNotes([]);
  diaryStatus.textContent = "All notes cleared.";
  renderDiaryNotes();
});

renderDiaryNotes();
