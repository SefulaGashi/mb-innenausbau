// Texte und Kategorien zu jedem Projekt (Fotos kommen aus data.js)
const INFO = {
  "trennwand":              { t: "Trennwand im Bürogebäude",       d: "Metallständerwand mit Glasanschluss",          f: "wand",  c: 1 },
  "kassettendecke":         { t: "Kassettendecke",                 d: "Abgehängte Rasterdecke im Großraum",           f: "decke", c: 1 },
  "akustikdecke":           { t: "Akustikdecke",                   d: "Lochplatten für ruhige Räume",                 f: "decke", c: 8 },
  "lichtdecke":             { t: "Lichtdecke – Rahmenkonstruktion", d: "Mehrstufiger Deckenrahmen für LED",           f: "licht", c: 6 },
  "tv-wand":                { t: "TV-Wand mit Kamin",              d: "Nischen, Elektrokamin, versteckte Kabel",      f: "wand",  c: 3 },
  "led-decke":              { t: "LED-Lichtdecke",                 d: "Indirekte Vouten, Spots & Projektor",          f: "licht", c: 5 },
  "fernseher-deko":         { t: "Wohnwand & Dekoration",          d: "Vom Rohbau zur fertigen Medienwand",           f: "wand",  c: 2 },
  "technik-spachtel":       { t: "Spachteltechnik Betonoptik",     d: "Dekorative Wandoberfläche",                    f: "wand",  c: 1 },
  "deckplatte":             { t: "Deckenplatten",                  d: "Ausschnitte für Licht und Technik",            f: "decke", c: 1 },
  "spachtel":               { t: "Spachtelarbeiten",               d: "Großflächig, streichfertig",                   f: "wand",  c: 1 },
  "decke-vorbereiten":      { t: "Decke vorbereiten",              d: "Unterkonstruktion & Dachschräge",              f: "decke", c: 1 },
  "decke-waende-design":    { t: "Holzlamellen-Design",            d: "Holzinsel an der Decke, Paneele an der Wand",  f: "decke", c: 6 },
  "holzdecke":              { t: "Holzdecke mit Raster",           d: "Unterkonstruktion über Holzschalung",          f: "decke", c: 2 },
  "maler":                  { t: "Malerarbeiten",                  d: "Decke und Wände im Großraum",                  f: "wand",  c: 1 },
  "klimadecke":             { t: "Klimadecke vorbereiten",         d: "Profile für Kühl- und Heizdecke",              f: "decke", c: 2 },
  "dachfenster-verkleiden": { t: "Lichtband verkleiden",           d: "Oberlicht im Flur, sauber eingefasst",         f: "boden", c: 3 },
  "trockenestrich":         { t: "Trockenestrich",                 d: "Sofort belegbarer Boden",                      f: "boden", c: 2 },
  "dachfenster-einbauen":   { t: "Dachfenster einbauen",           d: "Einbau und Verkleidung",                       f: "boden", c: 1 },
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Reihenfolge: die schönsten Projekte zuerst
const ORDER = ["trennwand","spachtel","akustikdecke","decke-waende-design","dachfenster-verkleiden","tv-wand"];
const MAX_FOTOS = 6;
const projekte = ORDER.map(s => window.PROJEKTE.find(p => p.slug === s)).filter(p => p && p.photos.length).map(p => {
  const cover = p.photos[Math.min(INFO[p.slug].c, p.photos.length) - 1];
  const rest = p.photos.filter(x => x !== cover);
  const step = Math.max(1, Math.floor(rest.length / (MAX_FOTOS - 1)));
  const pick = [cover, ...rest.filter((_, i) => i % step === 0)].slice(0, MAX_FOTOS);
  return { ...p, photos: pick };
});

// Projekte rendern
const grid = $("#projects");
projekte.forEach((p, i) => {
  const info = INFO[p.slug];
  const cover = p.photos[0];
  const extra = p.photos.filter(x => x !== cover).slice(0, 3);
  const el = document.createElement("article");
  el.className = "project reveal";
  el.dataset.f = info.f;
  el.innerHTML = `
    <img src="img/mini/${cover.file}" alt="${info.t}" loading="lazy">
    <div class="thumbs">${extra.map(x => `<img src="img/mini/${x.file}" alt="">`).join("")}</div>
    <div class="project-info">
      <div><h3>${info.t}</h3><small>${info.d}</small></div>
      <span class="count">${p.photos.length} Fotos</span>
    </div>`;
  el.addEventListener("click", () => openLB(p, p.photos.indexOf(cover)));
  grid.appendChild(el);
});

// Filter
$$("#filters .chip").forEach(b => b.addEventListener("click", () => {
  $$("#filters .chip").forEach(x => x.classList.toggle("active", x === b));
  const f = b.dataset.f;
  $$(".project").forEach(p => p.classList.toggle("hide", f !== "alle" && p.dataset.f !== f));
}));

// Lightbox
const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
let cur = null, idx = 0;
function show() {
  const ph = cur.photos[idx];
  lbImg.src = "img/" + ph.file;
  lbCap.textContent = `${INFO[cur.slug].t} · ${idx + 1} / ${cur.photos.length}`;
  // nächstes Bild vorladen
  const n = cur.photos[(idx + 1) % cur.photos.length];
  new Image().src = "img/" + n.file;
}
function openLB(p, i) { cur = p; idx = i; show(); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
function closeLB() { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
const step = d => { idx = (idx + d + cur.photos.length) % cur.photos.length; show(); };
$("#lbClose").onclick = closeLB;
$("#lbPrev").onclick = e => { e.stopPropagation(); step(-1); };
$("#lbNext").onclick = e => { e.stopPropagation(); step(1); };
lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLB();
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
let tx = 0;
lb.addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
lb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

// Leistungen: Karussell, läuft automatisch (alle 4 s), pausiert bei Maus/Finger
const cxTrack = $("#cxTrack"), cxBar = $("#cxBar"), cxSec = $("#leistungen");
const cxStep = () => { const c = cxTrack.querySelector(".cx-card"); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(cxTrack).columnGap || 0) : 300; };
function cxUpdate() {
  const max = cxTrack.scrollWidth - cxTrack.clientWidth;
  const vis = cxTrack.clientWidth / cxTrack.scrollWidth;
  const k = max > 0 ? cxTrack.scrollLeft / max : 0;
  cxBar.style.width = (vis * 100) + "%";
  cxBar.style.transform = `translateX(${k * (1 / vis - 1) * 100}%)`;
}
function cxNext() {
  const max = cxTrack.scrollWidth - cxTrack.clientWidth;
  if (cxTrack.scrollLeft >= max - 4) cxTrack.scrollTo({ left: 0, behavior: "smooth" });
  else cxTrack.scrollBy({ left: cxStep(), behavior: "smooth" });
}
let cxHold = false, cxVisible = false, cxResume = 0;
const cxReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
setInterval(() => { if (!cxReduce && cxVisible && !cxHold && !document.hidden) cxNext(); }, 4000);
new IntersectionObserver(es => cxVisible = es[0].isIntersecting, { threshold: .4 }).observe(cxSec);
const cxPause = () => { cxHold = true; clearTimeout(cxResume); };
const cxPlay = (ms = 0) => { clearTimeout(cxResume); cxResume = setTimeout(() => cxHold = false, ms); };
cxTrack.addEventListener("mouseenter", cxPause);
cxTrack.addEventListener("mouseleave", () => cxPlay(600));
cxTrack.addEventListener("touchstart", cxPause, { passive: true });
cxTrack.addEventListener("touchend", () => cxPlay(5000), { passive: true });
cxTrack.addEventListener("scroll", () => requestAnimationFrame(cxUpdate), { passive: true });
addEventListener("resize", cxUpdate);
// Mit der Maus ziehen (nur Computer)
let cxDown = false, cxX = 0, cxStart = 0, cxMoved = false;
cxTrack.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse") return;
  cxDown = true; cxMoved = false; cxX = e.clientX; cxStart = cxTrack.scrollLeft;
});
addEventListener("pointermove", e => {
  if (!cxDown) return;
  const dx = e.clientX - cxX;
  if (Math.abs(dx) > 4 && !cxMoved) { cxMoved = true; cxTrack.classList.add("drag"); }
  if (cxMoved) cxTrack.scrollLeft = cxStart - dx;
});
addEventListener("pointerup", () => {
  if (!cxDown) return;
  cxDown = false;
  if (cxMoved) {
    cxTrack.classList.remove("drag");
    const s = cxStep();
    cxTrack.scrollTo({ left: Math.round(cxTrack.scrollLeft / s) * s, behavior: "smooth" });
  }
});
cxUpdate();

// Videos: spielen, sobald sie sichtbar sind; Klick = Pause/Weiter
const vio = new IntersectionObserver(es => es.forEach(e => {
  const card = e.target, v = card.querySelector("video");
  if (e.isIntersecting && !card.dataset.stopped) v.play().catch(() => {});
  else v.pause();
}), { threshold: .5 });
$$(".vcard").forEach(card => {
  const v = card.querySelector("video");
  v.addEventListener("play", () => card.classList.add("playing"));
  v.addEventListener("pause", () => card.classList.remove("playing"));
  card.addEventListener("click", () => {
    if (v.paused) { delete card.dataset.stopped; v.play(); } else { card.dataset.stopped = 1; v.pause(); }
  });
  vio.observe(card);
});

// Vorher / Nachher
const cmp = $("#compare"), before = $("#compareBefore"), handle = $("#compareHandle");
let pos = 50, touched = false;
function setPos(p) {
  pos = Math.max(0, Math.min(100, p));
  before.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
  handle.style.left = pos + "%";
  cmp.setAttribute("aria-valuenow", Math.round(pos));
}
const fromX = x => { const r = cmp.getBoundingClientRect(); return (x - r.left) / r.width * 100; };
let drag = false;
cmp.addEventListener("pointerdown", e => { drag = touched = true; setPos(fromX(e.clientX)); });
window.addEventListener("pointermove", e => drag && setPos(fromX(e.clientX)));
window.addEventListener("pointerup", () => drag = false);
cmp.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") { touched = true; setPos(pos - 5); }
  if (e.key === "ArrowRight") { touched = true; setPos(pos + 5); }
});
// Kleine Vorführung, sobald der Regler sichtbar wird
new IntersectionObserver((es, obs) => {
  if (!es[0].isIntersecting || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  obs.disconnect();
  const keys = [[0, 50], [900, 85], [1900, 15], [2900, 50]], t0 = performance.now();
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  (function anim(t) {
    if (touched) return;
    const dt = t - t0;
    for (let i = 1; i < keys.length; i++) {
      if (dt <= keys[i][0]) {
        const [a, pa] = keys[i - 1], [b, pb] = keys[i];
        setPos(pa + (pb - pa) * ease((dt - a) / (b - a)));
        return requestAnimationFrame(anim);
      }
    }
    setPos(50);
  })(t0);
}, { threshold: .6 }).observe(cmp);

// Lichtfarbe wählen
const vn = $("#vergleich"), after = $("#compareAfter");
$$("#swatches .sw").forEach(b => b.addEventListener("click", () => {
  $$("#swatches .sw").forEach(x => x.classList.toggle("active", x === b));
  const h = b.dataset.hue;
  after.style.filter = h === "warm" ? "hue-rotate(-120deg) saturate(.55) brightness(1.05)" : `hue-rotate(${h}deg)`;
  vn.style.setProperty("--led", b.dataset.c);
}));

// Navigation
const nav = $("#nav"), links = $("#navLinks"), burger = $("#burger");
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
burger.onclick = () => { links.classList.toggle("open"); nav.classList.toggle("menu-open"); };
$$("#navLinks a").forEach(a => a.onclick = () => { links.classList.remove("open"); nav.classList.remove("menu-open"); });

// Einblenden beim Scrollen + Zähler
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  io.unobserve(e.target);
}), { threshold: .12 });
$$(".reveal").forEach(el => io.observe(el));

$$("[data-count]").forEach(el => {
  const end = +el.dataset.count, t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
  setTimeout(() => requestAnimationFrame(tick), 400);
});

// Kontaktformular -> E-Mail
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const body = `Name: ${d.name}\nKontakt: ${d.kontakt}\nLeistung: ${d.leistung}\n\n${d.nachricht}`;
  location.href = `mailto:mb.innenausbau@icloud.com?subject=${encodeURIComponent("Anfrage: " + d.leistung)}&body=${encodeURIComponent(body)}`;
});

$("#year").textContent = new Date().getFullYear();

// Projekte & Videos: horizontale Reihen – Maus ziehen + automatisch weiter (alle 5 s)
function makeRow(row, ms) {
  if (!row) return;
  const step = () => { const c = row.firstElementChild; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 0) : 300; };
  let hold = false, vis = false, down = false, moved = false, x0 = 0, s0 = 0, t = 0;
  new IntersectionObserver(es => vis = es[0].isIntersecting, { threshold: .4 }).observe(row);
  setInterval(() => {
    if (!vis || hold || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const max = row.scrollWidth - row.clientWidth;
    if (max <= 4) return;
    if (row.scrollLeft >= max - 4) row.scrollTo({ left: 0, behavior: "smooth" });
    else row.scrollBy({ left: step(), behavior: "smooth" });
  }, ms);
  const pause = () => { hold = true; clearTimeout(t); };
  const play = d => { clearTimeout(t); t = setTimeout(() => hold = false, d); };
  row.addEventListener("mouseenter", pause);
  row.addEventListener("mouseleave", () => play(800));
  row.addEventListener("touchstart", pause, { passive: true });
  row.addEventListener("touchend", () => play(6000), { passive: true });
  row.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; s0 = row.scrollLeft; });
  addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 5 && !moved) { moved = true; row.classList.add("drag"); }
    if (moved) row.scrollLeft = s0 - dx;
  });
  addEventListener("pointerup", () => {
    if (!down) return; down = false;
    if (moved) { row.classList.remove("drag"); const s = step(); row.scrollTo({ left: Math.round(row.scrollLeft / s) * s, behavior: "smooth" }); }
  });
  // nach dem Ziehen keinen Klick auslösen (sonst öffnet sich die Galerie / pausiert das Video)
  row.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
}
makeRow($("#videos"), 6000);
makeRow($("#projects"), 5000);
