/* BigSale prototype behaviour — no backend, no payments. */

const PRODUCTS = [
  {
    id: "vacuum",
    brand: "BOSCH",
    name: "Dulkių siurblys Serie 4",
    category: "technika",
    categoryLabel: "Technika",
    price: 6900,
    oldPrice: 12900,
    condition: "Labai gera",
    conditionClass: "condition-good",
    reason: "Naudota · patikrinta",
    stock: 1,
    image: "assets/vacuum.svg",
    checks: ["Įjungtas ir veikia", "Siurbimo galia patikrinta", "Komplektacija pilna"],
    included: "Siurblys, žarna, 2 antgaliai, instrukcija",
    defects: "Nedideli kosmetiniai įbrėžimai ant korpuso",
    priceHistory: [12900, 10900, 8900, 6900],
    pathLabels: ["09-20", "10-15", "11-10", "12-05"],
    delivery: "gruodžio 11 d."
  },
  {
    id: "pan",
    brand: "TEFAL",
    name: "Keptuvė 24 cm su dangčiu",
    category: "virtuve",
    categoryLabel: "Virtuvė",
    price: 1200,
    oldPrice: 3500,
    condition: "Kaip nauja",
    conditionClass: "condition-like",
    reason: "Pažeista pakuotė",
    stock: 3,
    image: "assets/pan.svg",
    checks: ["Nenaudota", "Danga nepažeista", "Dangtis pridedamas"],
    included: "Keptuvė, dangtis, originali dėžė",
    defects: "Įplėštas pakuotės kampas",
    priceHistory: [3500, 2900, 1900, 1200],
    pathLabels: ["09-20", "10-15", "11-10", "12-05"],
    delivery: "gruodžio 11 d."
  },
  {
    id: "jacket",
    brand: "REGATTA",
    name: "Striukė su membrana, L dydis",
    category: "drabuziai",
    categoryLabel: "Drabužiai",
    price: 2500,
    oldPrice: 4900,
    condition: "Gera",
    conditionClass: "condition-good",
    reason: "Naudota",
    stock: 1,
    image: "assets/jacket.svg",
    checks: ["Užtrauktukai veikia", "Siūlės tvirtos", "Išmatavimai patikrinti"],
    included: "Striukė",
    defects: "Nedidelis įbrėžimas prie rankogalio",
    priceHistory: [4900, 3900, 2900, 2500],
    pathLabels: ["09-20", "10-15", "11-10", "12-05"],
    delivery: "gruodžio 12 d."
  },
  {
    id: "headphones",
    brand: "JBL",
    name: "Belaidės ausinės Tune 510BT",
    category: "technika",
    categoryLabel: "Technika",
    price: 1900,
    oldPrice: 3900,
    condition: "Kaip nauja",
    conditionClass: "condition-like",
    reason: "Sandėlio likutis",
    stock: 5,
    image: "assets/headphones.svg",
    checks: ["Įjungtos", "Bluetooth veikia", "Komplektacija pilna"],
    included: "Ausinės, kabelis, dėžutė",
    defects: "Nėra",
    priceHistory: [3900, 2900, 1900],
    pathLabels: ["10-15", "11-10", "12-05"],
    delivery: "gruodžio 11 d."
  },
  {
    id: "suitcase",
    brand: "SAMSONITE",
    name: "Lagaminas 55 cm, juodas",
    category: "aksesuarai",
    categoryLabel: "Aksesuarai",
    price: 3500,
    oldPrice: 8900,
    condition: "Labai gera",
    conditionClass: "condition-good",
    reason: "Naudota",
    stock: 1,
    image: "assets/suitcase.svg",
    checks: ["Ratai veikia", "Rankena tvirta", "Užtrauktukai veikia"],
    included: "Lagaminas",
    defects: "Kosmetiniai įbrėžimai",
    priceHistory: [8900, 6900, 4900, 3500],
    pathLabels: ["09-20", "10-15", "11-10", "12-05"],
    delivery: "gruodžio 12 d."
  },
  {
    id: "lamp",
    brand: "NORDLUX",
    name: "Stalinė lempa, šilta šviesa",
    category: "namai",
    categoryLabel: "Namai",
    price: 800,
    oldPrice: 2400,
    condition: "Nauja",
    conditionClass: "condition-new",
    reason: "Sandėlio likutis",
    stock: 12,
    image: "assets/lamp.svg",
    checks: ["Nauja", "Pakuotė sveika", "Komplektacija pilna"],
    included: "Lampa, instrukcija",
    defects: "Nėra",
    priceHistory: [2400, 1600, 800],
    pathLabels: ["10-15", "11-10", "12-05"],
    delivery: "gruodžio 11 d."
  },
  {
    id: "sneaker",
    brand: "NIKE",
    name: "Bėgimo bateliai, 42 dydis",
    category: "avalynes",
    categoryLabel: "Avalynė",
    price: 2200,
    oldPrice: 6000,
    condition: "Gera",
    conditionClass: "condition-good",
    reason: "Naudota",
    stock: 1,
    image: "assets/sneaker.svg",
    checks: ["Padas tvirtas", "Siūlės tvirtos", "Išvalyti"],
    included: "Batai",
    defects: "Nedidelis susidėvėjimas pade",
    priceHistory: [6000, 4200, 2900, 2200],
    pathLabels: ["09-20", "10-15", "11-10", "12-05"],
    delivery: "gruodžio 12 d."
  },
  {
    id: "kettle",
    brand: "PHILIPS",
    name: "Elektrinis virdulys 1,7 l",
    category: "virtuve",
    categoryLabel: "Virtuvė",
    price: 900,
    oldPrice: 2500,
    condition: "Kaip nauja",
    conditionClass: "condition-like",
    reason: "Pažeista pakuotė",
    stock: 2,
    image: "assets/kettle.svg",
    checks: ["Nenaudotas", "Veikia", "Pakuotė pažeista"],
    included: "Virdulys, pagrindas",
    defects: "Pakuotės įdubimas",
    priceHistory: [2500, 1800, 900],
    pathLabels: ["10-15", "11-10", "12-05"],
    delivery: "gruodžio 11 d."
  },
  {
    id: "drill",
    brand: "MAKITA",
    name: "Akumuliatorinis grąžtas",
    category: "technika",
    categoryLabel: "Technika",
    price: 2800,
    oldPrice: 7000,
    condition: "Patenkinama",
    conditionClass: "condition-fair",
    reason: "Funkcinis defektas",
    stock: 1,
    image: "assets/drill.svg",
    checks: ["Įjungtas", "Sukasi", "Trūksta vieno grąžto"],
    included: "Grąžtas, baterija, kroviklis, 2 grąžtai",
    defects: "Trūksta vieno grąžto, įbrėžimai",
    priceHistory: [7000, 5000, 3500, 2800],
    pathLabels: ["09-20", "10-15", "11-10", "12-05"],
    delivery: "gruodžio 12 d."
  },
  {
    id: "toy",
    brand: "BIGJIGS",
    name: "Medinis konstravimo rinkinys",
    category: "namai",
    categoryLabel: "Namai",
    price: 600,
    oldPrice: 1800,
    condition: "Kaip nauja",
    conditionClass: "condition-like",
    reason: "Grąžinta prekė",
    stock: 1,
    image: "assets/toy.svg",
    checks: ["Visos detalės", "Nenaudota", "Pakuotė atidaryta"],
    included: "24 detalės, dėžutė",
    defects: "Atidaryta pakuotė",
    priceHistory: [1800, 1200, 600],
    pathLabels: ["10-15", "11-10", "12-05"],
    delivery: "gruodžio 11 d."
  }
];

const CATEGORIES = [
  { id: "virtuve", label: "Virtuvė", image: "assets/pan.svg" },
  { id: "namai", label: "Namai", image: "assets/lamp.svg" },
  { id: "technika", label: "Technika", image: "assets/vacuum.svg" },
  { id: "drabuziai", label: "Drabužiai", image: "assets/jacket.svg" },
  { id: "avalynes", label: "Avalynė", image: "assets/sneaker.svg" },
  { id: "aksesuarai", label: "Aksesuarai", image: "assets/suitcase.svg" }
];

const FREE_SHIPPING = 3000;
const SHIPPING = 249;
const BUNDLE_MIN = 3;

const state = {
  cart: [],
  wishlist: new Set(),
  category: "visos",
  condition: "visos",
  budget: null,
  maxPrice: null,
  search: "",
  sort: "featured"
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

const money = (cents) =>
  new Intl.NumberFormat("lt-LT", { style: "currency", currency: "EUR" }).format(cents / 100);

const productById = (id) => PRODUCTS.find((p) => p.id === id);

const discountOf = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

const cartCount = () => state.cart.reduce((n, i) => n + i.qty, 0);

function filteredProducts() {
  let list = [...PRODUCTS];

  if (state.category !== "visos") {
    list = list.filter((p) => p.category === state.category);
  }
  if (state.condition !== "visos") {
    list = list.filter((p) => p.condition === state.condition);
  }
  if (state.budget != null) {
    if (state.budget === "new") {
      list = list.filter((p) => p.condition === "Nauja" || p.condition === "Kaip nauja");
    } else if (state.budget === "used") {
      list = list.filter((p) => p.condition !== "Nauja" && p.condition !== "Kaip nauja");
    } else {
      list = list.filter((p) => p.price <= Number(state.budget) * 100);
    }
  }
  if (state.maxPrice != null) {
    list = list.filter((p) => p.price <= Number(state.maxPrice) * 100);
  }
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter((p) =>
      `${p.brand} ${p.name} ${p.categoryLabel} ${p.condition} ${p.reason}`.toLowerCase().includes(q)
    );
  }

  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (state.sort === "discount") list.sort((a, b) => discountOf(b) - discountOf(a));

  return list;
}

/* ---------- product grid ---------- */

function cardHTML(p) {
  const wished = state.wishlist.has(p.id);
  return `
    <article class="product-card" data-id="${p.id}">
      <button class="card-hit" data-open-product="${p.id}" aria-label="Atidaryti ${p.brand} ${p.name}"></button>
      <div class="product-media">
        <img src="${p.image}" alt="${p.brand} ${p.name}" loading="lazy">
        <span class="condition ${p.conditionClass}">${p.condition}</span>
        <button class="fav ${wished ? "is-active" : ""}" data-wish="${p.id}" aria-label="${wished ? "Pašalinti iš norų" : "Įdėti į norus"}" aria-pressed="${wished}">
          ${icon("heart")}
        </button>
        <span class="stock-pill">${p.stock === 1 ? "1 vnt." : `${p.stock} vnt.`}</span>
      </div>
      <div class="product-info">
        <span class="product-brand">${p.brand}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          ${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span><span class="save">−${discountOf(p)} %</span>` : ""}
        </div>
        <span class="product-meta">${p.reason}</span>
      </div>
    </article>`;
}

function renderGrid() {
  const list = filteredProducts();
  const grid = $("#productGrid");
  grid.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<div class="empty-state"><h3>Nieko neradome</h3><p>Pabandyk kitą kategoriją arba išvalyk filtrus.</p><button class="btn btn-primary" data-clear="all" style="margin-top:16px">Išvalyti filtrus</button></div>`;
  renderFilterChips();
}

function renderFilterChips() {
  const chips = [];
  if (state.category !== "visos") {
    chips.push({ type: "category", label: CATEGORIES.find((c) => c.id === state.category)?.label || state.category });
  }
  if (state.condition !== "visos") chips.push({ type: "condition", label: state.condition });
  if (state.budget != null) {
    const labels = { 5: "Iki 5 €", 10: "Iki 10 €", 20: "Iki 20 €", 50: "Iki 50 €", new: "Tik naujos", used: "Naudotos" };
    chips.push({ type: "budget", label: labels[state.budget] || "" });
  }
  if (state.maxPrice != null) chips.push({ type: "price", label: `Iki ${state.maxPrice} €` });
  if (state.search.trim()) chips.push({ type: "search", label: `„${state.search.trim()}“` });

  const wrap = $("#filterChips");
  wrap.innerHTML = chips
    .map(
      (c) => `<span class="filter-chip">${c.label}<button data-clear="${c.type}" aria-label="Pašalinti filtrą">${icon("close")}</button></span>`
    )
    .join("");
}

/* ---------- categories, budget, drops ---------- */

function renderCategories() {
  const counts = {};
  PRODUCTS.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1));
  $("#categoryGrid").innerHTML = CATEGORIES.map(
    (c) => `
      <button class="category-card" data-cat="${c.id}">
        <img src="${c.image}" alt="" loading="lazy">
        <span>${c.label}<em>${counts[c.id] || 0}</em></span>
      </button>`
  ).join("");
}

function renderDrops() {
  const drops = PRODUCTS.filter((p) => p.oldPrice)
    .sort((a, b) => discountOf(b) - discountOf(a))
    .slice(0, 6);

  $("#dropsTrack").innerHTML = drops
    .map(
      (p) => `
      <button class="drop-card" data-open-product="${p.id}" aria-label="Atidaryti ${p.name}">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div>
          <span class="drop-label">${icon("arrow", "icon")} Kaina krito</span>
          <strong>${money(p.price)}</strong>
          <s>${money(p.oldPrice)}</s>
          <small>${p.brand} · ${p.condition}</small>
        </div>
      </button>`
    )
    .join("");
}

/* ---------- cart ---------- */

function cartTotals() {
  const subtotal = state.cart.reduce((sum, i) => {
    const p = productById(i.id);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
  const count = cartCount();
  const bundle = count >= BUNDLE_MIN ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING;
  return { subtotal, bundle, shipping, total: subtotal - bundle + shipping, count };
}

function renderCart() {
  const body = $("#cartBody");
  const foot = $("#cartFoot");

  if (!state.cart.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <h3>Krepšelis tuščias</h3>
        <p>Pradėk nuo naujausių radinių – kol jie dar yra.</p>
        <a class="btn btn-primary" href="#feed" data-close>Naršyti radinius</a>
      </div>`;
    foot.innerHTML = "";
    return;
  }

  body.innerHTML = state.cart
    .map((item) => {
      const p = productById(item.id);
      if (!p) return "";
      return `
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}">
          <div>
            <div class="cart-brand">${p.brand}</div>
            <h4>${p.name}</h4>
            <div class="cart-cond">${p.condition} · ${p.reason}</div>
            <div class="cart-price">${money(p.price * item.qty)}</div>
          </div>
          <div class="cart-side">
            <div class="qty">
              <button data-cart="dec" data-id="${p.id}" aria-label="Mažinti kiekį">${icon("minus")}</button>
              <span>${item.qty}</span>
              <button data-cart="inc" data-id="${p.id}" aria-label="Didinti kiekį">${icon("plus")}</button>
            </div>
            <button class="cart-remove" data-cart="remove" data-id="${p.id}">Pašalinti</button>
          </div>
        </div>`;
    })
    .join("");

  const t = cartTotals();
  const remaining = Math.max(0, FREE_SHIPPING - t.subtotal);
  const progress = Math.min(100, Math.round((t.subtotal / FREE_SHIPPING) * 100));
  const bundleLeft = Math.max(0, BUNDLE_MIN - t.count);

  foot.innerHTML = `
    <div class="ship-progress">
      <p><span>${remaining > 0 ? `Iki nemokamo pristatymo liko ${money(remaining)}` : "Nemokamas pristatymas ✓"}</span><span>${progress}%</span></p>
      <div class="bar"><span style="width:${progress}%"></span></div>
    </div>
    <div class="cart-totals">
      <div><span>Prekių suma</span><strong>${money(t.subtotal)}</strong></div>
      ${t.bundle ? `<div><span>Kiekio nuolaida (10 %)</span><strong>−${money(t.bundle)}</strong></div>` : ""}
      <div><span>Pristatymas</span><strong>${t.shipping ? money(t.shipping) : "Nemokamas"}</strong></div>
      <div class="grand"><span>Iš viso</span><strong>${money(t.total)}</strong></div>
    </div>
    <button class="btn btn-primary" id="checkoutBtn">Apmokėti · demo</button>
    <p class="cart-note">${bundleLeft > 0 ? `Pridėk dar ${bundleLeft} prek${bundleLeft === 1 ? "ę" : "es"} – gausi 10 % nuolaidą.` : "Kiekio nuolaida pritaikyta."} Prototipe mokėjimai neveikia.</p>
  `;
}

function addToCart(id, qty = 1) {
  const item = state.cart.find((i) => i.id === id);
  if (item) item.qty += qty;
  else state.cart.push({ id, qty });
  updateCounts();
  renderCart();
  toast("Įdėta į krepšelį");
}

function changeQty(id, delta) {
  const item = state.cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
  updateCounts();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((i) => i.id !== id);
  updateCounts();
  renderCart();
}

/* ---------- wishlist ---------- */

function toggleWishlist(id) {
  if (state.wishlist.has(id)) state.wishlist.delete(id);
  else state.wishlist.add(id);

  const wished = state.wishlist.has(id);
  updateCounts();
  $$(`[data-wish="${id}"]`).forEach((btn) => {
    btn.classList.toggle("is-active", wished);
    btn.setAttribute("aria-pressed", String(wished));
    btn.setAttribute("aria-label", wished ? "Pašalinti iš norų" : "Įdėti į norus");
  });
  renderWishlist();
  toast(wished ? "Išsaugota noruose" : "Pašalinta iš norų");
}

function renderWishlist() {
  const body = $("#wishlistBody");
  const items = [...state.wishlist].map(productById).filter(Boolean);

  if (!items.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <h3>Norų dar nėra</h3>
        <p>Paspausk širdį prie prekės – ir ji atsiras čia.</p>
        <a class="btn btn-primary" href="#feed" data-close>Naršyti radinius</a>
      </div>`;
    return;
  }

  body.innerHTML = items
    .map(
      (p) => `
      <div class="wish-item">
        <img src="${p.image}" alt="${p.name}">
        <div>
          <div class="cart-brand">${p.brand}</div>
          <h4>${p.name}</h4>
          <div class="price">${money(p.price)}</div>
        </div>
        <button class="btn btn-primary" data-add="${p.id}">Į krepšelį</button>
      </div>`
    )
    .join("");
}

/* ---------- product modal ---------- */

function pathBars(p) {
  const max = Math.max(...p.priceHistory);
  const min = Math.min(...p.priceHistory);
  return p.priceHistory
    .map((price, i) => {
      const height = 18 + ((price - min) / (max - min || 1)) * 72;
      const isLow = price === min;
      const isNow = i === p.priceHistory.length - 1;
      return `<div class="path-bar ${isLow ? "is-low" : ""} ${isNow ? "is-now" : ""}">
        <i style="height:${height}%"></i><b>${p.pathLabels[i] || ""}</b>
      </div>`;
    })
    .join("");
}

function openProduct(id) {
  const p = productById(id);
  if (!p) return;

  const wished = state.wishlist.has(p.id);
  $("#modalContent").innerHTML = `
    <div class="modal-media"><img src="${p.image}" alt="${p.brand} ${p.name}"></div>
    <div class="modal-body">
      <span class="modal-brand">${p.brand} · ${p.categoryLabel}</span>
      <h2>${p.name}</h2>
      <div class="modal-price-row">
        <span class="price">${money(p.price)}</span>
        ${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span><span class="save">−${discountOf(p)} %</span>` : ""}
      </div>
      <div class="passport">
        <h3>Būklės pasas</h3>
        <dl>
          <dt>Būklė</dt><dd>${p.condition}</dd>
          <dt>Kodėl pigiau</dt><dd>${p.reason}</dd>
          <dt>Defektai</dt><dd>${p.defects}</dd>
          <dt>Komplektacija</dt><dd>${p.included}</dd>
        </dl>
        <div class="checks">${p.checks.map((c) => `<span>${icon("check")}${c}</span>`).join("")}</div>
      </div>
      <div class="price-path">
        <div class="price-path-head"><span>Kainos kelias</span><span>ne laikmatis</span></div>
        <div class="path-bars">${pathBars(p)}</div>
      </div>
      <div class="delivery-line">${icon("arrow")} Pristatymas į paštomatą · <strong>${p.delivery}</strong> · ${money(249)}</div>
      <div class="modal-actions">
        <button class="btn btn-primary" data-add="${p.id}">Į krepšelį · ${money(p.price)}</button>
        <button class="modal-wish ${wished ? "is-active" : ""}" data-wish="${p.id}" aria-label="Norų sąrašas" aria-pressed="${wished}">${icon("heart")}</button>
      </div>
      <p class="cart-note">14 d. grąžinimas · Sąžiningai aprašyta būklė · Vietinis pardavėjas</p>
    </div>`;

  closeAll();
  clearTimeout(scrimTimer);
  activePanel = "product";
  document.body.classList.add("is-locked");
  $("#scrim").hidden = false;
  requestAnimationFrame(() => $("#scrim").classList.add("is-open"));
  const modal = $("#productModal");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  $(".modal-close", modal)?.focus();
}

/* ---------- filter sheet ---------- */

function renderFilterOptions() {
  const cats = [{ id: "visos", label: "Visos" }, ...CATEGORIES];
  $("#filterCategories").innerHTML = cats
    .map(
      (c) => `<button class="${state.category === c.id ? "is-active" : ""}" data-filter-cat="${c.id}">${c.label}</button>`
    )
    .join("");

  const conditions = ["visos", ...new Set(PRODUCTS.map((p) => p.condition))];
  $("#filterConditions").innerHTML = conditions
    .map(
      (c) => `<button class="${state.condition === c ? "is-active" : ""}" data-filter-cond="${c}">${c === "visos" ? "Visos" : c}</button>`
    )
    .join("");

  const prices = [
    { value: null, label: "Visos" },
    { value: 5, label: "Iki 5 €" },
    { value: 10, label: "Iki 10 €" },
    { value: 20, label: "Iki 20 €" },
    { value: 50, label: "Iki 50 €" }
  ];
  $("#filterPrices").innerHTML = prices
    .map(
      (p) => `<button class="${state.maxPrice === p.value ? "is-active" : ""}" data-filter-price="${p.value ?? ""}">${p.label}</button>`
    )
    .join("");
}

function resetFilters() {
  state.category = "visos";
  state.condition = "visos";
  state.budget = null;
  state.maxPrice = null;
  state.search = "";
  const input = $("#searchInput");
  if (input) input.value = "";
  renderFilterOptions();
  renderGrid();
}
/* ---------- search ---------- */

function renderSearchResults() {
  const q = state.search.trim().toLowerCase();
  const suggest = $("#searchSuggest");
  const results = $("#searchResults");

  suggest.hidden = q.length > 0;

  if (!q) {
    results.innerHTML = "";
    return;
  }

  const found = PRODUCTS.filter((p) =>
    `${p.brand} ${p.name} ${p.categoryLabel} ${p.condition} ${p.reason}`.toLowerCase().includes(q)
  ).slice(0, 8);

  results.innerHTML = found.length
    ? found
        .map(
          (p) => `
          <button class="search-result" data-open-product="${p.id}">
            <img src="${p.image}" alt="${p.name}">
            <div><h4>${p.name}</h4><div class="price">${money(p.price)}</div></div>
          </button>`
        )
        .join("")
    : `<div class="search-empty">Nieko neradome. Pabandyk „siurblys“, „keptuvė“ arba „striukė“.</div>`;
}

/* ---------- panels ---------- */

let activePanel = null;
let scrimTimer = null;

function openPanel(name) {
  if (name === "account") {
    toast("Paskyra bus vėliau. Prototipe neveikia.");
    return;
  }
  closeAll();
  activePanel = name;
  document.body.classList.add("is-locked");
  const scrim = $("#scrim");
  clearTimeout(scrimTimer);
  scrim.hidden = false;
  requestAnimationFrame(() => scrim.classList.add("is-open"));

  if (name === "cart") {
    const el = $("#cartDrawer");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    renderCart();
  }
  if (name === "wishlist") {
    const el = $("#wishlistDrawer");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    renderWishlist();
  }
  if (name === "search") {
    const el = $("#searchPanel");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    setTimeout(() => $("#searchInput").focus(), 220);
  }
  if (name === "filter") {
    renderFilterOptions();
    const el = $("#filterSheet");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
  }
}

function closeAll() {
  activePanel = null;
  document.body.classList.remove("is-locked");
  ["#cartDrawer", "#wishlistDrawer", "#searchPanel", "#filterSheet", "#productModal"].forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
  });
  const scrim = $("#scrim");
  scrim.classList.remove("is-open");
  clearTimeout(scrimTimer);
  scrimTimer = setTimeout(() => {
    scrim.hidden = true;
  }, 260);
}

/* ---------- toast ---------- */

let toastTimer = null;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2200);
}

/* ---------- counts ---------- */

function updateCounts() {
  const c = cartCount();
  const w = state.wishlist.size;
  $$("[data-cart-count]").forEach((el) => {
    el.textContent = c;
    el.dataset.empty = c === 0;
  });
  $$("[data-wish-count]").forEach((el) => {
    el.textContent = w;
    el.dataset.empty = w === 0;
  });
}

/* ---------- events ---------- */

document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-open]");
  if (open) {
    e.preventDefault();
    openPanel(open.dataset.open);
    return;
  }

  const close = e.target.closest("[data-close]");
  if (close) {
    e.preventDefault();
    closeAll();
    return;
  }

  const product = e.target.closest("[data-open-product]");
  if (product) {
    e.preventDefault();
    openProduct(product.dataset.openProduct);
    return;
  }

  const wish = e.target.closest("[data-wish]");
  if (wish) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(wish.dataset.wish);
    return;
  }

  const add = e.target.closest("[data-add]");
  if (add) {
    e.preventDefault();
    addToCart(add.dataset.add);
    return;
  }

  const cat = e.target.closest("[data-cat]");
  if (cat) {
    state.category = cat.dataset.cat;
    renderGrid();
    $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const budget = e.target.closest("[data-budget]");
  if (budget) {
    const v = budget.dataset.budget;
    state.budget = state.budget === v ? null : v;
    $$("[data-budget]").forEach((b) => b.classList.toggle("is-active", state.budget === b.dataset.budget));
    renderGrid();
    $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const clear = e.target.closest("[data-clear]");
  if (clear) {
    const type = clear.dataset.clear;
    if (type === "all") resetFilters();
    if (type === "category") state.category = "visos";
    if (type === "condition") state.condition = "visos";
    if (type === "budget") state.budget = null;
    if (type === "price") state.maxPrice = null;
    if (type === "search") {
      state.search = "";
      $("#searchInput").value = "";
    }
    if (type !== "all") renderGrid();
    return;
  }

  const cartAction = e.target.closest("[data-cart]");
  if (cartAction) {
    const { cart: action, id } = cartAction.dataset;
    if (action === "inc") changeQty(id, 1);
    if (action === "dec") changeQty(id, -1);
    if (action === "remove") removeFromCart(id);
    return;
  }

  const filterCat = e.target.closest("[data-filter-cat]");
  if (filterCat) {
    state.category = filterCat.dataset.filterCat;
    renderFilterOptions();
    renderGrid();
    return;
  }

  const filterCond = e.target.closest("[data-filter-cond]");
  if (filterCond) {
    state.condition = filterCond.dataset.filterCond;
    renderFilterOptions();
    renderGrid();
    return;
  }

  const filterPrice = e.target.closest("[data-filter-price]");
  if (filterPrice) {
    state.maxPrice = filterPrice.dataset.filterPrice === "" ? null : Number(filterPrice.dataset.filterPrice);
    renderFilterOptions();
    renderGrid();
    return;
  }

  if (e.target.id === "checkoutBtn") {
    toast("Prototipe mokėjimai neveikia. Tai vizualinė demonstracija.");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && activePanel) closeAll();
});

$("#scrim").addEventListener("click", closeAll);
$("#productModal").addEventListener("click", (e) => {
  if (e.target.id === "productModal") closeAll();
});

$("#filterBtn").addEventListener("click", () => openPanel("filter"));
$("#applyFilters").addEventListener("click", closeAll);
$("#resetFilters").addEventListener("click", () => {
  resetFilters();
  renderFilterOptions();
});

$("#sortSelect").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderGrid();
});

$("#searchInput").addEventListener("input", (e) => {
  state.search = e.target.value;
  renderSearchResults();
});

$("#searchSuggest").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-q]");
  if (!btn) return;
  const input = $("#searchInput");
  input.value = btn.dataset.q;
  state.search = btn.dataset.q;
  renderSearchResults();
  input.focus();
});

/* ---------- init ---------- */

renderCategories();
renderDrops();
renderGrid();
renderCart();
renderWishlist();
renderFilterOptions();
updateCounts();
