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

/* ---------- Init ---------- */
$("#year").textContent = new Date().getFullYear();
onScroll();
renderProducts();
renderCart();
initReveal();
