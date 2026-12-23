/* ==========================================================
   Tropea - main.js
   ========================================================== */

/* ---------- SETTINGS (edit here) ---------- */
const WHATSAPP_NUMBER = "94741193166";   // WhatsApp only number (international format, no +)
const CURRENCY = "Rs";

// Edit product names, prices and descriptions here. Prices are in rupees.
const PRODUCTS = [
  {
    id: "500",
    name: "White Coconut Oil 500ml",
    size: "500 ml",
    price: 990,
    tagline: "Versatile - great for trial and travel!",
    image: "assets/images/bottle-500.png?v=2",
  },
  {
    id: "750",
    name: "White Coconut Oil 750ml",
    size: "750 ml",
    price: 1490,
    tagline: "Our signature bottle - perfect for family use!",
    image: "assets/images/bottle-750.png?v=2",
    featured: true,
  },
  {
    id: "1000",
    name: "White Coconut Oil 1000ml",
    size: "1000 ml",
    price: 1890, // placeholder price - update when final
    tagline: "Best value for big kitchens and regular use.",
    image: "assets/images/bottle-1000.png?v=2",
  },
];

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const money = (n) => `${CURRENCY} ${n.toLocaleString("en-US")}`;

/* ---------- Cart state ---------- */
const STORAGE_KEY = "tropea_cart_v1";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { cart = []; }
// keep only valid products
cart = cart.filter((i) => PRODUCTS.some((p) => p.id === i.id) && i.qty > 0);

const saveCart = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ } };
const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
const cartTotal = () => cart.reduce((sum, i) => sum + getProduct(i.id).price * i.qty, 0);
const cartCount = () => cart.reduce((sum, i) => sum + i.qty, 0);

/* ---------- Render products ---------- */
const productGrid = $("#productGrid");
const qtyState = {}; // quantity selected on each product card

function renderProducts() {
  productGrid.insertAdjacentHTML("beforeend", PRODUCTS.map((p) => {
    qtyState[p.id] = 1;
    return `
    <article class="product-card reveal${p.featured ? " featured" : ""}" data-id="${p.id}">
      ${p.featured ? `<span class="product-badge"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3 7l3.5 3L12 4l5.5 6L21 7l-1 10H4L3 7zm2 12h14v2H5v-2z"/></svg> Best seller</span>` : ""}
      <div class="product-media">
        <span class="product-chip">${p.size}</span>
        <img src="${p.image}" alt="Tropea White Coconut Oil ${p.size} bottle" loading="lazy">
      </div>
      <div class="product-body">
        <h3>White Coconut Oil</h3>
        <p class="product-tag">${p.tagline}</p>
        <div class="product-price"><strong>${money(p.price)}</strong><small>per bottle</small></div>
        <div class="product-actions">
          <div class="qty" aria-label="Quantity">
            <button type="button" data-act="dec" aria-label="Decrease quantity">&minus;</button>
            <span data-qty>1</span>
            <button type="button" data-act="inc" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="btn btn-cart" data-act="add">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6h15l-1.6 9H7.6L6 6zm0 0L5.3 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
            Add to cart
          </button>
        </div>
      </div>
    </article>`;
  }).join(""));
}

productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const card = btn.closest(".product-card");
  const id = card.dataset.id;
  const qtyEl = $("[data-qty]", card);
  const act = btn.dataset.act;
  if (act === "inc") qtyState[id] = Math.min(qtyState[id] + 1, 99);
  if (act === "dec") qtyState[id] = Math.max(qtyState[id] - 1, 1);
  qtyEl.textContent = qtyState[id];
  if (act === "add") {
    addToCart(id, qtyState[id]);
    qtyState[id] = 1;
    qtyEl.textContent = 1;
  }
});

/* ---------- Cart actions ---------- */
function addToCart(id, qty) {
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.qty = Math.min(existing.qty + qty, 99);
  else cart.push({ id, qty });
  saveCart();
  renderCart();
  const countEl = $("#cartCount");
  countEl.classList.remove("bump"); void countEl.offsetWidth; countEl.classList.add("bump");
  showToast(`${getProduct(id).size} added to cart`);
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  item.qty = Math.min(item.qty, 99);
  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const drawer = $("#cartDrawer");
  $("#cartCount").textContent = cartCount();
  drawer.classList.toggle("empty", cart.length === 0);
  $("#cartItems").innerHTML = cart.map((i) => {
    const p = getProduct(i.id);
    return `
    <div class="cart-item" data-id="${i.id}">
      <img src="${p.image}" alt="${p.name}">
      <div>
        <h4>${p.name}</h4>
        <small>${money(p.price)} each</small>
        <div class="qty">
          <button type="button" data-cart="dec" aria-label="Decrease quantity">&minus;</button>
          <span>${i.qty}</span>
          <button type="button" data-cart="inc" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <div class="cart-item-right">
        <strong>${money(p.price * i.qty)}</strong>
        <button type="button" class="remove-btn" data-cart="remove">Remove</button>
      </div>
    </div>`;
  }).join("");
  $("#cartTotal").textContent = money(cartTotal());
}

$("#cartItems").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cart]");
  if (!btn) return;
  const id = btn.closest(".cart-item").dataset.id;
  const act = btn.dataset.cart;
  if (act === "inc") changeQty(id, 1);
  if (act === "dec") changeQty(id, -1);
  if (act === "remove") removeItem(id);
});

/* ---------- Drawer open / close ---------- */
const drawer = $("#cartDrawer");
const overlay = $("#overlay");
function lockScroll() {
  const locked = drawer.classList.contains("open") || mainNav.classList.contains("open");
  document.body.classList.toggle("scroll-lock", locked);
}
function openCart() {
  setMenu(false);
  drawer.classList.add("open"); overlay.classList.add("show");
  drawer.setAttribute("aria-hidden", "false");
  lockScroll();
}
function closeCart() {
  drawer.classList.remove("open"); overlay.classList.remove("show");
  drawer.setAttribute("aria-hidden", "true");
  lockScroll();
}
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#shopFromCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

/* ---------- WhatsApp order ---------- */
$("#orderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#custName").value.trim();
  const phone = $("#custPhone").value.trim();
  const address = $("#custAddress").value.trim();
  const err = $("#formError");

  if (!cart.length) { err.textContent = "Your cart is empty."; return; }
  if (!name || !phone || !address) { err.textContent = "Please fill in your name, phone number and delivery address."; return; }
  if (phone.replace(/\D/g, "").length < 9) { err.textContent = "Please enter a valid phone number."; return; }
  err.textContent = "";

  const lines = cart.map((i, idx) => {
    const p = getProduct(i.id);
    return `${idx + 1}. ${p.name} x ${i.qty} = ${money(p.price * i.qty)}`;
  });
  const message = [
    "Hello Tropea! I would like to place an order:",
    "",
    ...lines,
    "",
    `Total: ${money(cartTotal())} (delivery charges extra)`,
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Address: ${address}`,
  ].join("\n");

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

/* ---------- Toast ---------- */
let toastTimer;
function showToast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Mobile nav ---------- */
const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
function setMenu(open) {
  mainNav.classList.toggle("open", open);
  menuToggle.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  lockScroll();
}
menuToggle.addEventListener("click", () => setMenu(!mainNav.classList.contains("open")));
$$("a", mainNav).forEach((a) => a.addEventListener("click", () => setMenu(false)));

/* ---------- Lightbox ---------- */
const lightbox = $("#lightbox");
const lightboxImg = $("#lightboxImg");
function closeLightbox() { lightbox.classList.remove("show"); lightbox.setAttribute("aria-hidden", "true"); }
$$(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = $("img", item).alt;
    lightbox.classList.add("show");
    lightbox.setAttribute("aria-hidden", "false");
  });
});
lightbox.addEventListener("click", (e) => { if (e.target !== lightboxImg) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeLightbox(); closeCart(); setMenu(false); }
});

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("visible")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}

/* ---------- Header state on scroll ---------- */
const siteHeader = $("#siteHeader");
const onScroll = () => siteHeader.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- Cinematic scroll film ---------- */
function chapterOpacity(progress, from, to) {
  if (progress < from || progress > to) return 0;
  const span = Math.max(to - from, 0.001);
  const fade = Math.min(0.08, span * 0.28);
  if (from > 0 && progress < from + fade) return (progress - from) / fade;
  if (to < 1 && progress > to - fade) return (to - progress) / fade;
  return 1;
}

const FILM_FRAME_COUNT = 361;
const filmUsesPortrait = () => window.innerHeight >= window.innerWidth;
const filmFrameSrc = (index) => {
  const dir = filmUsesPortrait() ? "film-frames-mobile" : "film-frames";
  return `assets/videos/${dir}/frame_${String(index + 1).padStart(4, "0")}.webp`;
};
const filmPosterSrc = () => filmUsesPortrait() ? "assets/videos/film-poster-mobile.jpg" : "assets/videos/film-poster.jpg";
const filmEndSrc = () => filmUsesPortrait() ? "assets/videos/film-end-mobile.jpg" : "assets/videos/film-end.jpg";
const filmVideoSrc = () => filmUsesPortrait() ? "assets/videos/film-mobile.mp4" : "assets/videos/film.mp4";

function initFilm() {
  const track = $("#filmTrack");
  const video = $("#filmVideo");
  const canvas = $("#filmCanvas");
  const stage = $(".film-stage");
  const chapters = $$(".film-chapter");
  const bar = $("#filmBar");
  const hint = $("#filmHint");
  if (!track || !video) return;

  const still = $(".film-still");
  const source = video.querySelector("source");
  let portraitMode = filmUsesPortrait();
  const applyFilmMedia = () => {
    const nextVideo = filmVideoSrc();
    if (source && source.getAttribute("src") !== nextVideo) {
      source.setAttribute("src", nextVideo);
      video.load();
    }
    video.poster = filmPosterSrc();
    if (still) {
      still.src = filmEndSrc();
      still.width = portraitMode ? 704 : 1280;
      still.height = portraitMode ? 1280 : 704;
    }
  };
  applyFilmMedia();

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    chapters.forEach((ch) => ch.classList.toggle("is-on", ch.classList.contains("film-end")));
    return;
  }

  video.pause();
  video.muted = true;
  video.playsInline = true;

  const frames = new Array(FILM_FRAME_COUNT);
  const ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }
  let duration = 0;
  let targetTime = 0;
  let currentFrame = 0;
  let targetFrame = 0;
  let drawnFrame = -1;
  let framesReady = false;
  let useFrames = Boolean(canvas && ctx);

  const filmProgress = () => {
    const total = Math.max(track.offsetHeight - window.innerHeight, 1);
    const y = Math.min(Math.max(-track.getBoundingClientRect().top, 0), total);
    return y / total;
  };

  const nearestFrame = (index) => {
    const i = Math.max(0, Math.min(FILM_FRAME_COUNT - 1, index));
    if (frames[i] && frames[i].complete && frames[i].naturalWidth) return frames[i];
    for (let d = 1; d < FILM_FRAME_COUNT; d += 1) {
      const left = frames[i - d];
      const right = frames[i + d];
      if (left && left.complete && left.naturalWidth) return left;
      if (right && right.complete && right.naturalWidth) return right;
    }
    return null;
  };

  const drawFrame = (index) => {
    if (!useFrames || !ctx) return false;
    const img = nearestFrame(index);
    if (!img) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const posY = 0.5;
    const dx = (w - dw) * 0.5;
    const dy = (h - dh) * posY;
    ctx.drawImage(img, dx, dy, dw, dh);
    drawnFrame = index;
    if (!framesReady) {
      framesReady = true;
      stage.classList.add("frames-ready");
    }
    return true;
  };

  let loadGen = 0;
  const loadFrame = (index, gen) => new Promise((resolve) => {
    if (frames[index]) { resolve(frames[index]); return; }
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(gen === loadGen ? img : null);
    img.onerror = () => resolve(null);
    img.src = filmFrameSrc(index);
    frames[index] = img;
  });

  const preloadFrames = async () => {
    if (!useFrames) return;
    const gen = ++loadGen;
    const first = await loadFrame(0, gen);
    if (gen !== loadGen) return;
    if (!first) {
      useFrames = false;
      return;
    }
    drawFrame(0);
    const queue = [];
    for (let i = 1; i < FILM_FRAME_COUNT; i += 1) queue.push(i);
    const workers = Array.from({ length: 8 }, async () => {
      while (queue.length) {
        const next = queue.shift();
        await loadFrame(next, gen);
      }
    });
    await Promise.all(workers);
  };

  const applySeek = () => {
    if (useFrames || !duration || video.seeking) return;
    if (Math.abs(video.currentTime - targetTime) > 0.03) {
      try { video.currentTime = targetTime; } catch (e) { /* ignore */ }
    }
  };

  const paintChapters = (p) => {
    chapters.forEach((ch) => {
      const opacity = chapterOpacity(p, Number(ch.dataset.from), Number(ch.dataset.to));
      ch.style.opacity = String(opacity);
      ch.style.transform = `translateY(${(1 - opacity) * 16}px)`;
      ch.classList.toggle("is-on", opacity > 0.55);
      ch.style.pointerEvents = opacity > 0.55 ? "auto" : "none";
    });
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (hint) hint.style.opacity = p < 0.06 ? "1" : "0";
    const stageBox = stage.getBoundingClientRect();
    const filmPlaying = stageBox.bottom > window.innerHeight * 0.55 && p < 0.995;
    document.body.classList.toggle("film-playing", filmPlaying);
  };

  const tick = () => {
    const p = filmProgress();
    paintChapters(p);
    if (useFrames) {
      targetFrame = p * (FILM_FRAME_COUNT - 1);
      currentFrame += (targetFrame - currentFrame) * 0.28;
      if (Math.abs(targetFrame - currentFrame) < 0.02) currentFrame = targetFrame;
      const show = Math.round(currentFrame);
      if (show !== drawnFrame || canvas.width !== Math.round((canvas.clientWidth || 1) * Math.min(window.devicePixelRatio || 1, 2))) {
        drawFrame(show);
      }
    } else if (duration) {
      targetTime = Math.min(Math.max(duration * p, 0), Math.max(duration - 0.04, 0));
      applySeek();
    }
    requestAnimationFrame(tick);
  };

  const onMeta = () => {
    duration = video.duration || 0;
  };

  video.addEventListener("loadedmetadata", onMeta);
  video.addEventListener("seeked", applySeek);
  if (video.readyState >= 1) onMeta();
  window.addEventListener("resize", () => {
    drawnFrame = -1;
    const nextPortrait = filmUsesPortrait();
    if (nextPortrait === portraitMode) return;
    portraitMode = nextPortrait;
    applyFilmMedia();
    frames.fill(null);
    framesReady = false;
    stage.classList.remove("frames-ready");
    useFrames = Boolean(canvas && ctx);
    preloadFrames();
  });
  preloadFrames();
  requestAnimationFrame(tick);
}

/* ---------- Init ---------- */
$("#year").textContent = new Date().getFullYear();
onScroll();
renderProducts();
renderCart();
initReveal();
initFilm();
