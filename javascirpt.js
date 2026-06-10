const navbar = document.getElementById("navbar");
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

hamburger.addEventListener("click", () => {
  navMenu.classList.toggle("open");
});

// Close menu when link clicked
navMenu.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => navMenu.classList.remove("open"));
});

// Scroll shrink + active link
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 60);
  highlightNav();
});

function highlightNav() {
  const sections = document.querySelectorAll("section[id]");
  let current = "";
  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
  });
  document.querySelectorAll(".nav-link").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + current);
  });
}

/* ============================================================
   MENU FILTER TABS
   ============================================================ */
const ftabs = document.querySelectorAll(".ftab");
const catCards = document.getElementById("catCards");
const groups = {
  hot: document.getElementById("g-hot"),
  cold: document.getElementById("g-cold"),
  refresh: document.getElementById("g-refresh"),
};

ftabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    ftabs.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const f = btn.dataset.f;
    if (f === "all") {
      catCards.style.display = "grid";
      Object.values(groups).forEach((g) => (g.style.display = ""));
    } else {
      catCards.style.display = "none";
      Object.entries(groups).forEach(([key, g]) => {
        g.style.display = key === f ? "" : "none";
      });
    }
  });
});

/* ============================================================
   ADD ITEM BUTTON  (little spin + brief toast)


/* ============================================================
   TESTIMONIALS CAROUSEL
   ============================================================ */
(function initCarousel() {
  const track = document.getElementById("carTrack");
  const dotsWrap = document.getElementById("carDots");
  const prevBtn = document.getElementById("carPrev");
  const nextBtn = document.getElementById("carNext");

  if (!track) return;

  const cards = Array.from(track.children);
  const total = cards.length;
  let visible = window.innerWidth < 820 ? 1 : 3;
  let current = 0;
  const slides = Math.ceil(total / visible);

  // Build dots
  for (let i = 0; i < slides; i++) {
    const d = document.createElement("div");
    d.className = "cdot" + (i === 0 ? " active" : "");
    d.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(d);
  }

  function getCardWidth() {
    return cards[0].offsetWidth + 12; // 12 = margin total (6 each side)
  }

  function render() {
    track.style.transform = `translateX(-${current * visible * getCardWidth()}px)`;
    document.querySelectorAll(".cdot").forEach((d, i) => {
      d.classList.toggle("active", i === current);
    });
  }

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, slides - 1));
    render();
  }

  prevBtn.addEventListener("click", () =>
    goTo((current - 1 + slides) % slides),
  );
  nextBtn.addEventListener("click", () => goTo((current + 1) % slides));

  // Auto-play
  let timer = setInterval(() => goTo((current + 1) % slides), 4500);
  track
    .closest(".car-wrap")
    .addEventListener("mouseenter", () => clearInterval(timer));
  track.closest(".car-wrap").addEventListener("mouseleave", () => {
    timer = setInterval(() => goTo((current + 1) % slides), 4500);
  });

  // Responsive
  window.addEventListener("resize", () => {
    const newVis = window.innerWidth < 820 ? 1 : 3;
    if (newVis !== visible) {
      visible = newVis;
      current = 0;
      render();
    }
  });

  render();
})();

/* ============================================================
   CONTACT FORM
   ============================================================ */
function submitForm() {
  const email = document.getElementById("femail").value.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid email address.");
    return;
  }
  ["fname", "femail", "fsubject", "fmessage"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const toast = document.getElementById("ftoast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 5000);
}

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  },
  { threshold: 0.08 },
);

document
  .querySelectorAll(".reveal")
  .forEach((el) => revealObserver.observe(el));

/* ============================================================
   INIT
   ============================================================ */
highlightNav();

/* ============================================================
   SHOPPING CART — បន្ថែមនៅខាងក្រោម javascrpt.js
   ជំនួស addItem() function ចាស់
   ============================================================ */

// ── Cart State ──────────────────────────────────────────────
let cart = [];

// ── Inject Cart UI into <body> ───────────────────────────────
document.body.insertAdjacentHTML(
  "beforeend",
  `
  <!-- Cart Icon Button (fixed) -->
  <button id="cartBtn" onclick="toggleCart()" style="
    position:fixed; bottom:28px; right:28px; z-index:9000;
    width:58px; height:58px; border-radius:50%;
    background:var(--gold,#c9a84c); border:none; cursor:pointer;
    display:flex; align-items:center; justify-content:center;
    box-shadow:0 4px 20px rgba(0,0,0,0.5); transition:transform .2s;
  ">
    <svg width="26" height="26" fill="none" stroke="#140800" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
    <span id="cartCount" style="
      position:absolute; top:6px; right:6px;
      background:#e53935; color:#fff; font-size:11px; font-weight:700;
      width:18px; height:18px; border-radius:50%;
      display:none; align-items:center; justify-content:center;
    ">0</span>
  </button>

  <!-- Cart Drawer -->
  <div id="cartOverlay" onclick="toggleCart()" style="
    display:none; position:fixed; inset:0; background:rgba(0,0,0,.6);
    z-index:9001; backdrop-filter:blur(2px);
  "></div>

  <div id="cartDrawer" style="
    position:fixed; right:-420px; top:0; bottom:0; width:380px; max-width:95vw;
    background:#1a1208; z-index:9002; transition:right .32s cubic-bezier(.4,0,.2,1);
    display:flex; flex-direction:column; border-left:1px solid rgba(201,168,76,.2);
  ">
    <!-- Header -->
    <div style="padding:20px 20px 14px; border-bottom:1px solid rgba(201,168,76,.15); display:flex; align-items:center; justify-content:space-between;">
      <span style="font-size:17px; font-weight:600; color:#c9a84c; letter-spacing:.5px;">🛒 កន្ត្រកទំនិញ</span>
      <button onclick="toggleCart()" style="background:none; border:none; color:#888; font-size:22px; cursor:pointer; line-height:1;">✕</button>
    </div>

    <!-- Items -->
    <div id="cartItems" style="flex:1; overflow-y:auto; padding:16px;"></div>

    <!-- Footer -->
    <div id="cartFooter" style="padding:16px 20px; border-top:1px solid rgba(201,168,76,.15); display:none;">
      <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
        <span style="color:#aaa; font-size:14px;">សរុប</span>
        <span id="cartTotal" style="color:#c9a84c; font-size:20px; font-weight:700;">$0.00</span>
      </div>
      <button onclick="proceedCheckout()" style="
        width:100%; padding:14px; border-radius:8px;
        background:var(--gold,#c9a84c); border:none; cursor:pointer;
        color:#140800; font-size:15px; font-weight:700; letter-spacing:.5px;
        transition:opacity .2s;
      ">💳 ទូទាត់ & បង្កើត KHQR</button>
      <button onclick="clearCart()" style="
        width:100%; padding:10px; margin-top:8px; border-radius:8px;
        background:none; border:1px solid rgba(255,255,255,.1); cursor:pointer;
        color:#666; font-size:13px; transition:color .2s;
      ">🗑 លុបទំនិញទាំងអស់</button>
    </div>
  </div>

  <!-- KHQR Modal -->
  <div id="khqrModal" style="
    display:none; position:fixed; inset:0; z-index:9999;
    background:rgba(0,0,0,.75); align-items:center; justify-content:center;
    backdrop-filter:blur(4px);
  ">
    <div style="
      background:#1a1208; border:1px solid rgba(201,168,76,.3);
      border-radius:16px; padding:32px; width:340px; max-width:92vw;
      text-align:center; position:relative;
    ">
      <button onclick="closeKHQR()" style="
        position:absolute; top:14px; right:16px;
        background:none; border:none; color:#666; font-size:20px; cursor:pointer;
      ">✕</button>
      <div style="font-size:15px; color:#c9a84c; font-weight:600; margin-bottom:6px;">💳 KHQR Payment</div>
      <div id="khqrAmount" style="font-size:28px; font-weight:700; color:#fff; margin-bottom:20px;"></div>
      <div id="khqrImg" style="margin:0 auto 16px; width:200px; height:200px; background:#f0f0f0; border-radius:8px; display:flex; align-items:center; justify-content:center;">
        <span style="color:#999; font-size:13px;">⏳ កំពុងបង្កើត...</span>
      </div>
      <div style="font-size:12px; color:#666; margin-bottom:10px;">Scan QR ដើម្បីទូទាត់ · ACLEDA Bank</div>
      <div id="khqrString" style="font-size:9px; color:#444; word-break:break-all; max-height:48px; overflow:hidden;"></div>
      <div style="margin-top:18px; display:flex; gap:10px;">
        <button onclick="closeKHQR()" style="
          flex:1; padding:11px; border-radius:8px; border:1px solid rgba(255,255,255,.1);
          background:none; color:#888; cursor:pointer; font-size:13px;
        ">បិទ</button>
        <button onclick="confirmPaid()" style="
          flex:2; padding:11px; border-radius:8px; border:none;
          background:#c9a84c; color:#140800; font-weight:700; cursor:pointer; font-size:14px;
        ">✅ បានទូទាត់ហើយ</button>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div id="cartToast" style="
    position:fixed; bottom:100px; right:28px; z-index:9100;
    background:#1e1e1e; border:1px solid rgba(201,168,76,.4);
    color:#c9a84c; padding:10px 18px; border-radius:8px;
    font-size:13px; opacity:0; transform:translateY(10px);
    transition:all .3s; pointer-events:none;
  "></div>
`,
);

// ── Toggle Drawer ────────────────────────────────────────────
function toggleCart() {
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");
  const open = drawer.style.right === "0px";
  drawer.style.right = open ? "-420px" : "0px";
  overlay.style.display = open ? "none" : "block";
}

// ── addItem — ជំនួស function ចាស់ ────────────────────────────
function addItem(btn) {
  // Spin animation (រក្សាទុកដូចចាស់)
  btn.style.transform = "rotate(90deg) scale(1.2)";
  btn.style.background = "var(--gold,#c9a84c)";
  btn.style.color = "#140800";
  setTimeout(() => {
    btn.style.transform = "";
    btn.style.background = "";
    btn.style.color = "";
  }, 500);

  // យក data ពី card
  const card = btn.closest(".menu-card, .item-card, [class*='card']");
  if (!card) return;

  const nameEl = card.querySelector("h3, h4, .item-name, [class*='name']");
  const priceEl = card.querySelector(".price, [class*='price']");

  const name = nameEl ? nameEl.innerText.trim() : "Item";
  const priceText = priceEl ? priceEl.innerText.replace(/[^0-9.]/g, "") : "0";
  const price = parseFloat(priceText) || 0;

  // បន្ថែមទៅ cart
  const existing = cart.find((i) => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  updateCartUI();
  showToast(`✅ បានបន្ថែម: ${name}`);
}

// ── Update UI ────────────────────────────────────────────────
function updateCartUI() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  // Badge
  const badge = document.getElementById("cartCount");
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";

  // Total
  document.getElementById("cartTotal").textContent = `$${total.toFixed(2)}`;

  // Footer
  document.getElementById("cartFooter").style.display =
    count > 0 ? "block" : "none";

  // Items list
  const itemsEl = document.getElementById("cartItems");
  if (cart.length === 0) {
    itemsEl.innerHTML = `<div style="text-align:center; color:#555; padding:60px 0; font-size:14px;">🛒 គ្មានទំនិញក្នុងកន្ត្រក</div>`;
    return;
  }

  itemsEl.innerHTML = cart
    .map(
      (item, i) => `
    <div style="
      display:flex; align-items:center; gap:12px;
      padding:12px 0; border-bottom:1px solid rgba(255,255,255,.06);
    ">
      <div style="flex:1;">
        <div style="color:#e0d0b0; font-size:14px; font-weight:500;">${item.name}</div>
        <div style="color:#c9a84c; font-size:13px; margin-top:2px;">$${item.price.toFixed(2)}</div>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <button onclick="changeQty(${i}, -1)" style="
          width:28px; height:28px; border-radius:50%; border:1px solid rgba(255,255,255,.15);
          background:none; color:#aaa; cursor:pointer; font-size:16px; line-height:1;
        ">−</button>
        <span style="color:#fff; font-size:14px; min-width:20px; text-align:center;">${item.qty}</span>
        <button onclick="changeQty(${i}, 1)" style="
          width:28px; height:28px; border-radius:50%; border:1px solid rgba(201,168,76,.4);
          background:none; color:#c9a84c; cursor:pointer; font-size:16px; line-height:1;
        ">+</button>
      </div>
      <div style="color:#e0d0b0; font-size:14px; font-weight:600; min-width:52px; text-align:right;">
        $${(item.price * item.qty).toFixed(2)}
      </div>
      <button onclick="removeItem(${i})" style="
        background:none; border:none; color:#555; cursor:pointer; font-size:16px; padding:0 4px;
      ">✕</button>
    </div>
  `,
    )
    .join("");
}

function changeQty(i, delta) {
  cart[i].qty += delta;
  if (cart[i].qty <= 0) cart.splice(i, 1);
  updateCartUI();
}

function removeItem(i) {
  cart.splice(i, 1);
  updateCartUI();
}

function clearCart() {
  cart = [];
  updateCartUI();
}

// ── Toast ────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById("cartToast");
  t.textContent = msg;
  t.style.opacity = "1";
  t.style.transform = "translateY(0)";
  clearTimeout(t._timer);
  t._timer = setTimeout(() => {
    t.style.opacity = "0";
    t.style.transform = "translateY(10px)";
  }, 2200);
}

// ── Checkout — Generate KHQR ─────────────────────────────────
async function proceedCheckout() {
  if (cart.length === 0) return;

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const items = cart.map((i) => ({ name: i.name, quantity: i.qty }));

  // បង្ហាញ modal
  document.getElementById("khqrModal").style.display = "flex";
  document.getElementById("khqrAmount").textContent =
    `$${total.toFixed(2)} USD`;
  document.getElementById("khqrImg").innerHTML =
    `<span style="color:#999;font-size:13px;">⏳ កំពុងបង្កើត...</span>`;
  document.getElementById("khqrString").textContent = "";

  try {
    // Call backend createPayment
    const res = await fetch("http://localhost:5000/api/payment/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: total.toFixed(2),
        currency: "USD",
        description: items.map((i) => i.name).join(", "),
      }),
    });
    const data = await res.json();

    if (data.success && data.qrImage) {
      document.getElementById("khqrImg").innerHTML =
        `<img src="${data.qrImage}" style="width:200px;height:200px;border-radius:6px;">`;
      document.getElementById("khqrString").textContent = data.qr || "";
    } else {
      throw new Error(data.message || "QR generation failed");
    }
  } catch (err) {
    document.getElementById("khqrImg").innerHTML =
      `<div style="color:#e53935;font-size:12px;padding:20px;">❌ ${err.message}<br><br><small>សូម run backend មុន:<br>node server.js</small></div>`;
  }
}

function closeKHQR() {
  document.getElementById("khqrModal").style.display = "none";
}

async function confirmPaid() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const items = cart.map((i) => ({ name: i.name, quantity: i.qty }));

  try {
    await fetch("http://localhost:5000/api/payment/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: total.toFixed(2),
        currency: "USD",
        customerName: "Customer",
        items,
      }),
    });
  } catch (_) {}

  closeKHQR();
  clearCart();
  toggleCart();
  showToast("🎉 អរគុណ! ការទូទាត់ជោគជ័យ!");
}

// ── Init ─────────────────────────────────────────────────────
updateCartUI();
